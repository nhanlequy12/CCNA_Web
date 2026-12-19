import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  History,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from 'lucide-react';
import { DOMAINS, getObjectiveByCode, type DomainId } from '@/data/blueprint';
import {
  ALL_QUIZZES,
  getExpectedQuizIds,
  isMultiSelectQuiz,
  isQuizAnswerCorrect,
  type QuizOptionId,
  type QuizQuestion,
} from '@/data/exercises';
import CiscoCliBlock from './CiscoCliBlock';
import {
  getPendingWrongQuestionIds,
  loadProgress,
  saveProgress,
  todayIso,
  type ExamMode,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

type OfficialDomainId = Exclude<DomainId, 'stage-0'>;

const OFFICIAL_DOMAIN_IDS: OfficialDomainId[] = [
  'domain-1',
  'domain-2',
  'domain-3',
  'domain-4',
  'domain-5',
];

const FULL_EXAM_QUOTA: Record<OfficialDomainId, number> = {
  'domain-1': 25, // 25% of 100
  'domain-2': 25, // 25% of 100
  'domain-3': 20, // 20% of 100
  'domain-4': 20, // 20% of 100
  'domain-5': 10, // 10% of 100
};

const MEDIUM_EXAM_QUOTA: Record<OfficialDomainId, number> = {
  'domain-1': 15, // 25% of 60
  'domain-2': 15, // 25% of 60
  'domain-3': 12, // 20% of 60
  'domain-4': 12, // 20% of 60
  'domain-5': 6,  // 10% of 60
};

const SPRINT_EXAM_QUOTA: Record<OfficialDomainId, number> = {
  'domain-1': 8, // exact sum = 30
  'domain-2': 7,
  'domain-3': 6,
  'domain-4': 6,
  'domain-5': 3,
};

const MINI_EXAM_QUOTA: Record<DomainId, number> = {
  'stage-0': 2, // exact sum = 20
  'domain-1': 5,
  'domain-2': 5,
  'domain-3': 3,
  'domain-4': 3,
  'domain-5': 2,
};

type PresetId = 'full' | 'medium' | 'sprint' | 'mini';

interface ExamPreset {
  id: PresetId;
  storageMode: ExamMode;
  title: string;
  subtitle: string;
  durationMinutes: number;
  requiredTotal: number;
  quota: Partial<Record<DomainId, number>>;
}

const EXAM_PRESETS: ExamPreset[] = [
  {
    id: 'full',
    storageMode: 'full',
    title: 'Full Exam Chuẩn v2.0',
    subtitle: '100 câu · 120 phút · 25/25/20/20/10%',
    durationMinutes: 120,
    requiredTotal: 100,
    quota: FULL_EXAM_QUOTA,
  },
  {
    id: 'medium',
    storageMode: 'medium',
    title: 'Medium Exam',
    subtitle: '60 câu · 75 phút · 25/25/20/20/10%',
    durationMinutes: 75,
    requiredTotal: 60,
    quota: MEDIUM_EXAM_QUOTA,
  },
  {
    id: 'sprint',
    storageMode: 'mini',
    title: 'Quick Sprint',
    subtitle: '30 câu · 45 phút · 5 Domain chính thức',
    durationMinutes: 45,
    requiredTotal: 30,
    quota: SPRINT_EXAM_QUOTA,
  },
  {
    id: 'mini',
    storageMode: 'mini',
    title: 'Mini Exam',
    subtitle: '20 câu · 30 phút · GĐ 0 + 5 Domain',
    durationMinutes: 30,
    requiredTotal: 20,
    quota: MINI_EXAM_QUOTA,
  },
];

function isQuestionComplete(q: QuizQuestion, selected?: QuizOptionId[]): boolean {
  if (!selected || selected.length === 0) return false;
  return selected.length >= getExpectedQuizIds(q).length;
}

function getExamModeHistoryLabel(mode: ExamMode): string {
  switch (mode) {
    case 'full':
      return 'Full Exam 120p (v2.0)';
    case 'medium':
      return 'Medium Exam 75p';
    case 'retry':
      return 'Ôn lại câu sai';
    default:
      return 'Quick / Mini / Chuyên đề';
  }
}

export default function ExamSimulator() {
  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro');
  const [examMode, setExamMode] = useState<ExamMode>('full');
  const [examLabel, setExamLabel] = useState('Full Exam Chuẩn v2.0 (120 phút)');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizOptionId[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(120 * 60);
  const [history, setHistory] = useState<StudyProgressState['examHistory']>([]);
  const [pendingWrongIds, setPendingWrongIds] = useState<string[]>([]);
  const [retryEmptyNotice, setRetryEmptyNotice] = useState(false);

  // Focus Guard & Confirmation Modals
  const [pendingLeaveHref, setPendingLeaveHref] = useState<string | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  const answersRef = useRef(answers);
  const questionsRef = useRef(questions);
  const modeRef = useRef<ExamMode>(examMode);
  const hasFinishedRef = useRef(false);
  const allowUnloadRef = useRef(false);
  const didCheckQueryRef = useRef(false);

  answersRef.current = answers;
  questionsRef.current = questions;
  modeRef.current = examMode;

  const quizById = useMemo(() => {
    const map = new Map<string, QuizQuestion>();
    for (const q of ALL_QUIZZES) map.set(q.id, q);
    return map;
  }, []);

  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of DOMAINS) {
      counts[d.id] = ALL_QUIZZES.filter((q) => q.domainId === d.id).length;
    }
    return counts;
  }, []);

  const officialPoolTotal = useMemo(
    () => OFFICIAL_DOMAIN_IDS.reduce((sum, id) => sum + (domainCounts[id] ?? 0), 0),
    [domainCounts]
  );

  const pendingWrongQuestions = useMemo(
    () =>
      pendingWrongIds
        .map((id) => quizById.get(id))
        .filter((q): q is QuizQuestion => Boolean(q)),
    [pendingWrongIds, quizById]
  );

  const launchSession = (
    list: QuizQuestion[],
    mode: ExamMode,
    label: string,
    durationSeconds: number
  ) => {
    if (list.length === 0) return;
    hasFinishedRef.current = false;
    allowUnloadRef.current = false;
    setExamMode(mode);
    setExamLabel(label);
    setQuestions(list);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setSecondsLeft(durationSeconds);
    setPendingLeaveHref(null);
    setShowSubmitModal(false);
    setReviewFilter('all');
    setRetryEmptyNotice(false);
    setPhase('running');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const startRetryExam = (list: QuizQuestion[], customLabel?: string) => {
    if (list.length === 0) return;
    const shuffled = shuffle(list);
    const mins = Math.max(10, Math.ceil(shuffled.length * 1.5));
    launchSession(
      shuffled,
      'retry',
      customLabel ?? `Ôn lại câu sai chưa sửa (${shuffled.length} câu)`,
      mins * 60
    );
  };

  // Sync persisted history + pending wrong questions, and handle ?mode=retry auto-launch
  useEffect(() => {
    const state = loadProgress();
    setHistory(state.examHistory ?? []);
    const wrongIds = getPendingWrongQuestionIds(state);
    setPendingWrongIds(wrongIds);

    if (!didCheckQueryRef.current && typeof window !== 'undefined') {
      didCheckQueryRef.current = true;
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'retry') {
        const retryList = wrongIds
          .map((id) => quizById.get(id))
          .filter((q): q is QuizQuestion => Boolean(q));
        if (retryList.length > 0) {
          startRetryExam(retryList);
        } else {
          setRetryEmptyNotice(true);
        }
      }
    }
  }, [phase, quizById]);

  const finishExam = () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    allowUnloadRef.current = false;
    setShowSubmitModal(false);
    setPendingLeaveHref(null);

    const qs = questionsRef.current;
    const ans = answersRef.current;
    const byDomain: Record<string, { correct: number; total: number }> = {};
    let correct = 0;

    const state = loadProgress();
    const nowIso = new Date().toISOString();
    const nextQuizAttempts = { ...state.quizAttempts };

    qs.forEach((q) => {
      if (!byDomain[q.domainId]) byDomain[q.domainId] = { correct: 0, total: 0 };
      byDomain[q.domainId].total += 1;
      const selected = ans[q.id];
      const isRight = isQuizAnswerCorrect(q, selected);
      if (isRight) {
        correct += 1;
        byDomain[q.domainId].correct += 1;
      }
      if (selected && selected.length > 0) {
        const prev = nextQuizAttempts[q.id];
        nextQuizAttempts[q.id] = {
          questionId: q.id,
          objectiveCode: q.objectiveCode,
          correctCount: (prev?.correctCount ?? 0) + (isRight ? 1 : 0),
          wrongCount: (prev?.wrongCount ?? 0) + (isRight ? 0 : 1),
          lastCorrect: isRight,
          lastAttemptAt: nowIso,
        };
      }
    });

    const scorePercent = qs.length === 0 ? 0 : Math.round((correct / qs.length) * 100);
    const nextHistory = [
      {
        id: `exam-${Date.now()}`,
        date: todayIso(),
        mode: modeRef.current,
        scorePercent,
        totalQuestions: qs.length,
        correctQuestions: correct,
        byDomain,
      },
      ...state.examHistory,
    ].slice(0, 15);

    const updatedState: StudyProgressState = {
      ...state,
      quizAttempts: nextQuizAttempts,
      examHistory: nextHistory,
    };
    saveProgress(updatedState);
    setHistory(nextHistory);
    setPendingWrongIds(getPendingWrongQuestionIds(updatedState));
    setPhase('result');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Countdown timer
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0) {
      finishExam();
    }
  }, [phase, secondsLeft]);

  // Exam Focus Guard: beforeunload + capture-phase <a> link interception + Escape modal close
  useEffect(() => {
    if (phase !== 'running') return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (allowUnloadRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };

    const handleDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || anchor.target === '_blank' || anchor.hasAttribute('download')) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      setPendingLeaveHref(anchor.href);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingLeaveHref(null);
        setShowSubmitModal(false);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [phase]);

  const computePresetReadiness = (preset: ExamPreset) => {
    const entries = Object.entries(preset.quota) as [DomainId, number][];
    let launchable = 0;
    let poolForPreset = 0;
    for (const [domainId, target] of entries) {
      const available = domainCounts[domainId] ?? 0;
      poolForPreset += available;
      launchable += Math.min(available, target);
    }
    return {
      launchable,
      required: preset.requiredTotal,
      poolForPreset,
      exactReady: launchable === preset.requiredTotal,
    };
  };

  const startPresetExam = (preset: ExamPreset) => {
    const picked: QuizQuestion[] = [];
    const entries = Object.entries(preset.quota) as [DomainId, number][];

    for (const [domainId, quota] of entries) {
      const pool = shuffle(ALL_QUIZZES.filter((q) => q.domainId === domainId));
      // Uses exact quota when pool >= quota; gracefully scales down ONLY if domain pool < quota
      picked.push(...pool.slice(0, Math.min(pool.length, quota)));
    }

    const finalList = shuffle(picked);
    const scaledNote =
      finalList.length < preset.requiredTotal
        ? ` (kho hiện có ${finalList.length}/${preset.requiredTotal})`
        : '';

    launchSession(
      finalList,
      preset.storageMode,
      `${preset.title} · ${finalList.length} câu / ${preset.durationMinutes} phút${scaledNote}`,
      preset.durationMinutes * 60
    );
  };

  const startSingleDomainExam = (domainId: DomainId) => {
    const domain = DOMAINS.find((d) => d.id === domainId);
    if (!domain) return;
    const pool = shuffle(ALL_QUIZZES.filter((q) => q.domainId === domainId));
    if (pool.length === 0) return;
    launchSession(
      pool,
      'mini',
      `Luyện chuyên sâu ${domain.code} (${pool.length} câu)`,
      Math.max(15, Math.ceil(pool.length * 1.5)) * 60
    );
  };

  const handleOptionSelect = (q: QuizQuestion, optId: QuizOptionId) => {
    if (!isMultiSelectQuiz(q)) {
      setAnswers((prev) => ({ ...prev, [q.id]: [optId] }));
      return;
    }

    const requiredCount = getExpectedQuizIds(q).length;
    setAnswers((prev) => {
      const current = prev[q.id] ?? [];
      if (current.includes(optId)) {
        const next = current.filter((id) => id !== optId);
        if (next.length === 0) {
          const copy = { ...prev };
          delete copy[q.id];
          return copy;
        }
        return { ...prev, [q.id]: next };
      }
      if (current.length >= requiredCount) {
        return prev;
      }
      return { ...prev, [q.id]: [...current, optId].sort() };
    });
  };

  const handleRequestSubmit = () => {
    const unansweredCount = questions.filter((q) => !isQuestionComplete(q, answers[q.id])).length;
    const flaggedCount = questions.filter((q) => Boolean(flagged[q.id])).length;
    if (unansweredCount > 0 || flaggedCount > 0) {
      setShowSubmitModal(true);
      return;
    }
    finishExam();
  };

  const handleConfirmLeave = () => {
    if (!pendingLeaveHref) return;
    allowUnloadRef.current = true;
    window.location.href = pendingLeaveHref;
  };

  const formatClock = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = Math.floor(totalSec % 60);
    return h > 0
      ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  /* =========================================================
     PHASE 1: INTRO — 4 Official Presets + Retry Mode + Blueprint Table
     ========================================================= */
  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        {retryEmptyNotice && (
          <div className="rounded-[14px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-4 py-3 text-sm text-ink flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-ok)]" />
            <span>
              Tuyệt vời! Bạn không còn câu sai tồn đọng nào cần ôn lại — hãy chọn một chế độ thi thử bên dưới.
            </span>
          </div>
        )}

        {/* Wrong-Question Retry Banner (launches immediately when pending wrong > 0) */}
        {pendingWrongQuestions.length > 0 && (
          <div className="rbp-shell">
            <div className="rbp-inner p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border-amber-500/35">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-amber-500/35 bg-[var(--status-warn-soft)] text-[var(--status-warn)]">
                  <Target className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-ink">
                    Ôn lại câu sai chưa sửa ({pendingWrongQuestions.length} câu đang tồn đọng)
                  </h2>
                  <p className="text-xs sm:text-sm text-muted">
                    Tập trung xử lý dứt điểm những câu bạn trả lời sai ở các lần trước cho đến khi trả lời đúng.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => startRetryExam(pendingWrongQuestions)}
                className="rbp-btn-primary h-10 rounded-[11px] px-4 text-xs sm:text-sm shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ôn lại {pendingWrongQuestions.length} câu sai ngay
              </button>
            </div>
          </div>
        )}

        {/* Main Exam Configuration Card */}
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-ok)]">
                  <Award className="h-3.5 w-3.5" />
                  5/5 DOMAIN CHÍNH THỨC · KHO {officialPoolTotal}/100 CÂU D1–D5 ({ALL_QUIZZES.length} TỔNG CÂU GỐC)
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-ink">
                  Chọn chế độ thi thử CCNA 200-301 v2.0
                </h2>
                <p className="text-sm text-muted">
                  Mô phỏng phòng thi chuẩn Cisco với <strong>tỷ trọng chính xác 25% / 25% / 20% / 20% / 10%</strong>, hỗ trợ đầy đủ câu hỏi chọn nhiều đáp án (Choose TWO/THREE), bảo vệ chống rời trang và phân tích bài học cần ôn lại dưới 80%.
                </p>
              </div>
            </div>

            {/* 4 Official Exam Presets */}
            <div className="grid gap-3 sm:grid-cols-2">
              {EXAM_PRESETS.map((preset) => {
                const readiness = computePresetReadiness(preset);
                const isPrimary = preset.id === 'full';
                return (
                  <div
                    key={preset.id}
                    className={`rounded-[16px] border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                      isPrimary
                        ? 'border-blue-500/40 bg-[var(--shell-bg)]'
                        : 'border-[var(--hairline)] bg-[var(--shell-bg)]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-semibold tracking-[-0.015em] text-ink">
                            {preset.title}
                          </h3>
                          <p className="font-mono text-xs text-muted mt-0.5">{preset.subtitle}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-[7px] border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                            readiness.exactReady
                              ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                              : 'border-amber-500/35 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                          }`}
                        >
                          Kho {readiness.poolForPreset}/{readiness.required}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-muted tabular-nums">
                        {(Object.entries(preset.quota) as [DomainId, number][]).map(([dId, qCount]) => {
                          const dom = DOMAINS.find((d) => d.id === dId);
                          const shortCode = dId === 'stage-0' ? 'GĐ 0' : `D${dom?.code.split('.')[0]}`;
                          return (
                            <span
                              key={dId}
                              className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5"
                            >
                              {shortCode}: {qCount}
                            </span>
                          );
                        })}
                      </div>

                      {!readiness.exactReady && (
                        <p className="text-[11px] text-[var(--status-warn)]">
                          Ngân hàng hiện tại rút tối đa {readiness.launchable}/{readiness.required} câu theo tỷ lệ phân bổ sẵn có.
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => startPresetExam(preset)}
                      disabled={readiness.launchable === 0}
                      className={`${
                        isPrimary ? 'rbp-btn-primary' : 'rbp-btn-secondary'
                      } h-10 w-full rounded-[11px] px-4 text-xs sm:text-sm disabled:opacity-40`}
                    >
                      {isPrimary ? (
                        <Play className="h-3.5 w-3.5" />
                      ) : preset.id === 'medium' ? (
                        <Layers className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                      ) : (
                        <Zap className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                      )}
                      Bắt đầu ({readiness.launchable} câu · {preset.durationMinutes}p)
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Blueprint Domain Pool Readiness + Single-Domain Drill Table */}
            <div className="overflow-x-auto rounded-[14px] border border-[var(--hairline)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] text-xs text-muted">
                    <th className="px-4 py-3">Domain chính thức (200-301 v2.0)</th>
                    <th className="px-4 py-3 w-20">Tỷ trọng</th>
                    <th className="px-4 py-3 w-36">Full 100 / Med 60</th>
                    <th className="px-4 py-3 w-40">Độ sẵn sàng kho</th>
                    <th className="px-4 py-3 w-28 text-right">Luyện riêng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {DOMAINS.map((d) => {
                    const count = domainCounts[d.id] ?? 0;
                    const fullQuota =
                      d.id === 'stage-0' ? 0 : FULL_EXAM_QUOTA[d.id as OfficialDomainId];
                    const medQuota =
                      d.id === 'stage-0' ? 0 : MEDIUM_EXAM_QUOTA[d.id as OfficialDomainId];
                    const isFullReady = fullQuota === 0 ? count >= 2 : count >= fullQuota;

                    return (
                      <tr key={d.id} className="hover:bg-[var(--control-soft)] transition-colors">
                        <td className="px-4 py-3 font-medium text-ink">
                          <span className="mr-2 font-mono text-xs text-[var(--accent-blue)]">{d.code}</span>
                          {d.titleVi}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-muted">
                          {d.weight > 0 ? `${d.weight}%` : 'GĐ 0'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-ink">
                          {fullQuota > 0 ? `${fullQuota} / ${medQuota} câu` : 'Mini: 2 câu'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          <span
                            className={`font-medium ${
                              isFullReady
                                ? 'text-[var(--status-ok)]'
                                : 'text-[var(--status-warn)]'
                            }`}
                          >
                            {fullQuota > 0
                              ? `${count} / ${fullQuota} câu`
                              : `${count} câu sẵn sàng`}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => startSingleDomainExam(d.id)}
                            disabled={count === 0}
                            className="inline-flex h-7 items-center rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 text-xs font-medium text-ink hover:border-[var(--hairline-strong)] cursor-pointer disabled:opacity-40"
                          >
                            Luyện →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Persisted Exam History */}
        {history.length > 0 && (
          <div className="rbp-shell">
            <div className="rbp-inner p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <History className="h-4 w-4 text-[var(--accent-blue)]" />
                  Lịch sử các lượt thi thử gần đây (lưu cục bộ)
                </h3>
                <span className="font-mono text-xs text-muted">{history.length} lượt</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {history.slice(0, 6).map((h) => (
                  <div
                    key={h.id}
                    className="rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="font-mono text-xs text-ink font-semibold">
                        {getExamModeHistoryLabel(h.mode)}
                      </div>
                      <div className="font-mono text-[11px] text-muted">
                        {h.date} · {h.correctQuestions}/{h.totalQuestions} câu đúng
                      </div>
                    </div>
                    <span
                      className={`font-mono text-lg font-semibold tabular-nums ${
                        h.scorePercent >= 82
                          ? 'text-[var(--status-ok)]'
                          : h.scorePercent >= 65
                            ? 'text-[var(--status-warn)]'
                            : 'text-[var(--status-err)]'
                      }`}
                    >
                      {h.scorePercent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================
     PHASE 2: RUNNING — Multi-Select + Focus Guard + Submit Modal
     ========================================================= */
  if (phase === 'running' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const domain = DOMAINS.find((d) => d.id === q.domainId);
    const isMulti = isMultiSelectQuiz(q);
    const requiredCount = getExpectedQuizIds(q).length;
    const currentSelected = answers[q.id] ?? [];
    const answeredCount = questions.filter((item) => isQuestionComplete(item, answers[item.id])).length;
    const unansweredCount = questions.length - answeredCount;
    const flaggedCount = questions.filter((item) => Boolean(flagged[item.id])).length;

    return (
      <div className="space-y-5">
        {/* Sticky Top Exam Bar */}
        <div className="rbp-shell">
          <div className="rbp-inner flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <div className="flex flex-wrap items-center gap-3 text-sm font-mono tabular-nums">
              <span className="font-semibold text-ink">
                Câu {currentIdx + 1}/{questions.length}
              </span>
              <span className="text-muted">· Hoàn thành {answeredCount}/{questions.length}</span>
              {flaggedCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--status-warn)]">
                  <Flag className="h-3 w-3" /> {flaggedCount}
                </span>
              )}
              <span className="hidden md:inline rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5 text-[11px] text-muted">
                {examLabel}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1 font-mono text-sm font-semibold tabular-nums ${
                  secondsLeft < 300
                    ? 'border-rose-500/40 bg-[var(--status-err-soft)] text-[var(--status-err)]'
                    : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink'
                }`}
              >
                <Clock className="h-4 w-4 text-[var(--accent-blue)]" />
                {formatClock(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={handleRequestSubmit}
                className="rbp-btn-primary h-8 rounded-[9px] px-3.5 text-xs"
              >
                Nộp bài
              </button>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--accent-blue)]">
                  Mục tiêu {q.objectiveCode}
                </span>
                {domain && (
                  <span className="rounded-[7px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-xs text-muted">
                    {domain.code} {domain.weight > 0 ? `(${domain.weight}%)` : '(GĐ 0)'}
                  </span>
                )}
                {isMulti && (
                  <span
                    className={`rounded-[7px] border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                      currentSelected.length === requiredCount
                        ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                        : 'border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                    }`}
                  >
                    Chọn đúng {requiredCount} đáp án ({currentSelected.length}/{requiredCount})
                  </span>
                )}
                {q.isNewV2 && (
                  <span className="inline-flex items-center gap-1 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                    <Sparkles className="h-3 w-3" /> Mới ở v2.0
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[9px] border px-3 text-xs font-medium cursor-pointer ${
                  flagged[q.id]
                    ? 'border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                    : 'border-[var(--hairline)] bg-[var(--control-soft)] text-muted hover:text-ink'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {flagged[q.id] ? 'Đã gắn cờ' : 'Gắn cờ xem lại'}
              </button>
            </div>

            <p className="text-base sm:text-lg font-medium text-ink leading-relaxed">{q.question}</p>
            {q.codeSnippet && <CiscoCliBlock code={q.codeSnippet} isOutput />}

            {isMulti && currentSelected.length >= requiredCount && (
              <p className="text-xs text-muted">
                Đã chọn đủ {requiredCount} đáp án — bấm lại đáp án đang chọn để bỏ chọn nếu muốn thay đổi.
              </p>
            )}

            <div className="space-y-2">
              {q.options.map((opt) => {
                const selected = currentSelected.includes(opt.id);
                const lockedOut = isMulti && !selected && currentSelected.length >= requiredCount;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleOptionSelect(q, opt.id)}
                    className={`w-full rounded-[12px] border px-4 py-3 text-left text-sm transition-colors cursor-pointer flex items-start gap-3 ${
                      selected
                        ? 'border-blue-500/50 bg-[var(--accent-blue-soft)] text-ink font-medium'
                        : lockedOut
                          ? 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted opacity-70'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink hover:border-[var(--hairline-strong)]'
                    }`}
                  >
                    {isMulti ? (
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                          selected
                            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                            : 'border-[var(--hairline-strong)] bg-[var(--bg)]'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)]'
                            : 'border-[var(--hairline-strong)] bg-[var(--bg)]'
                        }`}
                      >
                        {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                    )}
                    <span className="flex-1">
                      <span className="mr-2 font-mono font-semibold text-[var(--accent-blue)]">
                        {opt.id}.
                      </span>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs disabled:opacity-40"
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs disabled:opacity-40"
              >
                Câu tiếp →
              </button>
            </div>
          </div>
        </div>

        {/* Question Palette */}
        <div className="rbp-shell">
          <div className="rbp-inner p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
              <span>Bảng điều hướng câu hỏi</span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--status-ok-soft)] border border-emerald-500/35" />
                  Đủ đáp án
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--status-warn-soft)] border border-amber-500/40" />
                  Gắn cờ / Thiếu ý
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--shell-bg)] border border-[var(--hairline)]" />
                  Chưa chọn
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {questions.map((item, idx) => {
                const isCurrent = idx === currentIdx;
                const sel = answers[item.id] ?? [];
                const isComplete = isQuestionComplete(item, sel);
                const isPartial = sel.length > 0 && !isComplete;
                const isFlagged = Boolean(flagged[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Đi tới câu ${idx + 1}`}
                    className={`h-8 w-8 rounded-[8px] border font-mono text-xs font-medium tabular-nums cursor-pointer ${
                      isCurrent
                        ? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]'
                        : isFlagged || isPartial
                          ? 'border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                          : isComplete
                            ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                            : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Exam Focus Guard Modal — Intercepted Navigation */}
        {pendingLeaveHref && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exam-leave-guard-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          >
            <div className="rbp-shell-lg w-full max-w-md shadow-2xl">
              <div className="rbp-inner-lg p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]">
                    <ShieldAlert className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <h3 id="exam-leave-guard-title" className="text-base font-semibold text-ink">
                      Xác nhận rời phòng thi thử
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      Bạn đang trong phiên thi thử — rời trang sẽ mất bài đang làm. Tiếp tục làm hay thoát?
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPendingLeaveHref(null)}
                    className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                  >
                    Quay lại làm bài
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmLeave}
                    className="inline-flex h-9 items-center justify-center rounded-[10px] border border-rose-500/40 bg-[var(--status-err-soft)] px-4 text-xs font-medium text-[var(--status-err)] hover:opacity-90 cursor-pointer"
                  >
                    Xác nhận rời trang
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal (unanswered or flagged questions) */}
        {showSubmitModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exam-submit-confirm-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          >
            <div className="rbp-shell-lg w-full max-w-md shadow-2xl">
              <div className="rbp-inner-lg p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <div className="space-y-1.5">
                    <h3 id="exam-submit-confirm-title" className="text-base font-semibold text-ink">
                      Kiểm tra lại trước khi nộp bài?
                    </h3>
                    <p className="font-mono text-xs font-semibold text-[var(--status-warn)] tabular-nums">
                      Còn {unansweredCount} câu chưa chọn · {flaggedCount} câu đang đánh dấu
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                      Các câu bỏ trống hoặc chọn chưa đủ số lượng đáp án yêu cầu sẽ bị tính là sai khi chấm điểm.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs"
                  >
                    Quay lại kiểm tra
                  </button>
                  <button
                    type="button"
                    onClick={finishExam}
                    className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                  >
                    Vẫn nộp bài ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================
     PHASE 3: RESULT — Weighted Breakdown + Remediation + Retry Missed + Review
     ========================================================= */
  const correctCount = questions.filter((q) => isQuizAnswerCorrect(q, answers[q.id])).length;
  const missedQuestions = questions.filter((q) => !isQuizAnswerCorrect(q, answers[q.id]));
  const pct = questions.length === 0 ? 0 : Math.round((correctCount / questions.length) * 100);

  const domainBreakdown = DOMAINS.map((domain) => {
    const qsInDomain = questions.filter((q) => q.domainId === domain.id);
    const right = qsInDomain.filter((q) => isQuizAnswerCorrect(q, answers[q.id])).length;
    const total = qsInDomain.length;
    const dPct = total === 0 ? 0 : Math.round((right / total) * 100);
    return { domain, right, total, dPct };
  }).filter((row) => row.total > 0);

  const officialBreakdown = domainBreakdown.filter((r) => r.domain.weight > 0);
  const totalWeightPresent = officialBreakdown.reduce((sum, r) => sum + r.domain.weight, 0);
  const weightedScorePct =
    totalWeightPresent > 0
      ? Math.round(
          officialBreakdown.reduce((sum, r) => sum + (r.right / r.total) * r.domain.weight, 0) /
            (totalWeightPresent / 100)
        )
      : null;

  // Remediation: all objectives in this exam with accuracy < 80%, sorted worst-first
  const objectiveMap = new Map<
    string,
    { code: string; lessonSlug: string; right: number; total: number }
  >();
  for (const q of questions) {
    const existing = objectiveMap.get(q.objectiveCode) ?? {
      code: q.objectiveCode,
      lessonSlug: q.lessonSlug,
      right: 0,
      total: 0,
    };
    existing.total += 1;
    if (isQuizAnswerCorrect(q, answers[q.id])) {
      existing.right += 1;
    }
    objectiveMap.set(q.objectiveCode, existing);
  }

  const weakObjectives = Array.from(objectiveMap.values())
    .map((item) => {
      const objMeta = getObjectiveByCode(item.code);
      const accuracy = Math.round((item.right / item.total) * 100);
      return {
        ...item,
        lessonSlug: objMeta?.lessonSlug ?? item.lessonSlug,
        lessonTitle: objMeta?.lessonTitle ?? `Bài học mục tiêu ${item.code}`,
        accuracy,
        wrong: item.total - item.right,
      };
    })
    .filter((item) => item.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong);

  const filteredReviewQuestions = questions
    .map((q, idx) => ({ q, idx, ok: isQuizAnswerCorrect(q, answers[q.id]) }))
    .filter((entry) => {
      if (reviewFilter === 'wrong') return !entry.ok;
      if (reviewFilter === 'correct') return entry.ok;
      return true;
    });

  return (
    <div className="space-y-6">
      {/* Overall Score & Per-Domain Weighted Breakdown */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-5">
            <div className="space-y-1">
              <div className="font-mono text-xs text-muted">{examLabel}</div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink">
                Kết quả tổng:{' '}
                <span
                  className={
                    pct >= 82
                      ? 'text-[var(--status-ok)]'
                      : pct >= 65
                        ? 'text-[var(--status-warn)]'
                        : 'text-[var(--status-err)]'
                  }
                >
                  {pct}%
                </span>{' '}
                <span className="font-mono text-base font-normal text-muted">
                  ({correctCount}/{questions.length} câu đúng)
                </span>
              </h2>
              {weightedScorePct !== null && officialBreakdown.length >= 2 && (
                <p className="font-mono text-xs text-[var(--accent-blue)] tabular-nums">
                  Điểm quy đổi theo tỷ trọng Blueprint ({totalWeightPresent}% trọng số):{' '}
                  <strong>{weightedScorePct}%</strong>
                </p>
              )}
              <p className="text-sm text-muted pt-0.5">
                {pct >= 82
                  ? 'Đạt ngưỡng an toàn (>= 82%)! Tiếp tục giữ vững phong độ và xem lại các câu sai nhỏ bên dưới.'
                  : 'Mục tiêu khuyến nghị trước kỳ thi thật: đạt ổn định từ 82–85% trở lên ở TẤT CẢ các Domain.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {missedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startRetryExam(
                      missedQuestions,
                      `Ôn lại ${missedQuestions.length} câu vừa làm sai`
                    )
                  }
                  className="rbp-btn-primary h-10 rounded-[10px] px-4 text-xs"
                >
                  <Target className="h-3.5 w-3.5" />
                  Ôn lại {missedQuestions.length} câu vừa làm sai
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase('intro')}
                className="rbp-btn-secondary h-10 rounded-[10px] px-4 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Chọn đề lượt mới
              </button>
            </div>
          </div>

          {/* Per-Domain Breakdown Grid */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Bảng chấm điểm chi tiết theo từng Domain &amp; tỷ trọng
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {domainBreakdown.map(({ domain, right, total, dPct }) => {
                const barColor =
                  dPct >= 80
                    ? 'var(--status-ok)'
                    : dPct >= 60
                      ? 'var(--status-warn)'
                      : 'var(--status-err)';
                const weightedContribution =
                  domain.weight > 0 ? ((right / total) * domain.weight).toFixed(1) : null;
                return (
                  <div
                    key={domain.id}
                    className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-semibold text-[var(--accent-blue)]">
                          {domain.code} {domain.weight > 0 ? `· ${domain.weight}% đề thi` : '· GĐ 0'}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-ink line-clamp-1">
                          {domain.titleVi}
                        </div>
                      </div>
                      <span
                        className="font-mono text-base font-semibold tabular-nums"
                        style={{ color: barColor }}
                      >
                        {dPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--control-bg)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${dPct}%`, backgroundColor: barColor }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
                      <span>
                        Đúng {right}/{total} câu
                        {weightedContribution !== null ? ` · +${weightedContribution}/${domain.weight}%` : ''}
                      </span>
                      <span>{dPct >= 80 ? 'Tốt' : 'Cần ôn thêm'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Remediation Card: "Bài học nên ôn lại ngay" (objectives < 80%, sorted worst-first) */}
      <div className="rbp-shell">
        <div className="rbp-inner p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em] text-ink">
              <BookOpen className="h-4 w-4 text-[var(--status-warn)]" />
              Bài học nên ôn lại ngay
            </h3>
            <span className="font-mono text-xs text-muted">
              {weakObjectives.length > 0
                ? `${weakObjectives.length} mục tiêu đạt < 80% (xếp yếu nhất lên đầu)`
                : 'Tất cả mục tiêu đều đạt ≥ 80%'}
            </span>
          </div>

          {weakObjectives.length === 0 ? (
            <div className="rounded-[12px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-4 py-3 text-sm text-ink flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-ok)]" />
              <span>
                Xuất sắc! Toàn bộ các mục tiêu trong bài thi này đều đạt từ 80% trở lên — không có lỗ hổng kiến thức cần vá gấp.
              </span>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {weakObjectives.map((item) => (
                <a
                  key={item.code}
                  href={withBase(`/lessons/${item.lessonSlug}`)}
                  className="group rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3.5 flex items-center justify-between gap-3 hover:border-[var(--hairline-strong)] transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-[6px] border border-rose-500/35 bg-[var(--status-err-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-err)]">
                        {item.code}
                      </span>
                      <span className="font-mono text-[11px] text-muted tabular-nums">
                        Đúng {item.right}/{item.total} ({item.accuracy}%)
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-ink group-hover:text-[var(--accent-blue)] transition-colors line-clamp-1">
                      {item.lessonTitle}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-medium text-[var(--accent-blue)]">
                    Ôn bài →
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">
          Chi tiết đáp án &amp; giải thích ({filteredReviewQuestions.length}/{questions.length} câu)
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: `Tất cả (${questions.length})` },
            { id: 'wrong' as const, label: `Chỉ câu sai (${missedQuestions.length})` },
            { id: 'correct' as const, label: `Chỉ câu đúng (${correctCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={reviewFilter === tab.id}
              onClick={() => setReviewFilter(tab.id)}
              className={`rounded-[9px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                reviewFilter === tab.id
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'border border-[var(--hairline)] bg-[var(--control-soft)] text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Question-by-Question Review */}
      <div className="space-y-4">
        {filteredReviewQuestions.map(({ q, idx, ok }) => {
          const chosenList = answers[q.id] ?? [];
          const expectedList = getExpectedQuizIds(q);
          const isMulti = isMultiSelectQuiz(q);
          const chosenText = chosenList.length > 0 ? chosenList.join(', ') : 'Trống';
          const expectedText = expectedList.join(', ');

          return (
            <div key={q.id} className="rbp-shell">
              <div className="rbp-inner p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-[var(--accent-blue)]">
                        #{idx + 1} [{q.objectiveCode}]
                      </span>
                      {isMulti && (
                        <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-1.5 py-0.5 font-mono text-[10px] text-muted">
                          Chọn {expectedList.length} đáp án
                        </span>
                      )}
                      {q.isNewV2 && (
                        <span className="inline-flex items-center gap-1 rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
                          <Sparkles className="h-2.5 w-2.5" /> Mới ở v2.0
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-ink leading-relaxed">{q.question}</p>
                  </div>
                  {ok ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[var(--status-ok-soft)] px-2.5 py-1 text-xs font-medium text-[var(--status-ok)]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Đúng ({chosenText})
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[var(--status-err-soft)] px-2.5 py-1 text-xs font-medium text-[var(--status-err)]">
                      <XCircle className="h-3.5 w-3.5" /> Sai (Chọn: {chosenText} · Đáp án: {expectedText})
                    </span>
                  )}
                </div>

                {q.codeSnippet && <CiscoCliBlock code={q.codeSnippet} isOutput />}

                <div className="space-y-1.5 text-xs">
                  {q.options.map((opt) => {
                    const isExpected = expectedList.includes(opt.id);
                    const isChosen = chosenList.includes(opt.id);
                    return (
                      <div
                        key={opt.id}
                        className={`rounded-[10px] border px-3.5 py-2.5 ${
                          isExpected
                            ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-ink'
                            : isChosen
                              ? 'border-rose-500/35 bg-[var(--status-err-soft)] text-ink'
                              : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span>
                            <strong className="font-mono">{opt.id}.</strong> {opt.text}
                          </span>
                          {isExpected && isChosen && (
                            <span className="font-mono text-[10px] font-semibold text-[var(--status-ok)]">
                              ✓ Đáp án đúng · Bạn chọn
                            </span>
                          )}
                          {isExpected && !isChosen && (
                            <span className="font-mono text-[10px] font-semibold text-[var(--status-ok)]">
                              ✓ Đáp án đúng (bạn bỏ sót)
                            </span>
                          )}
                          {!isExpected && isChosen && (
                            <span className="font-mono text-[10px] font-semibold text-[var(--status-err)]">
                              ✗ Bạn chọn nhầm
                            </span>
                          )}
                        </div>
                        <div className="mt-1 opacity-90">{opt.explanation}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {q.sourceNote ? (
                    <span className="font-mono text-[11px] text-muted">
                      Tham chiếu: {q.sourceNote}
                    </span>
                  ) : (
                    <span />
                  )}
                  <a
                    href={withBase(`/lessons/${q.lessonSlug}`)}
                    className="font-mono text-[11px] text-[var(--accent-blue)] hover:underline"
                  >
                    Xem lại bài học {q.objectiveCode} →
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
