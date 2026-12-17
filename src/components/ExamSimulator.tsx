import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Flag,
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  History,
  Zap,
} from 'lucide-react';
import { DOMAINS, type DomainId } from '@/data/blueprint';
import { ALL_QUIZZES, type QuizQuestion } from '@/data/exercises';
import CiscoCliBlock from './CiscoCliBlock';
import {
  loadProgress,
  saveProgress,
  todayIso,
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

const FULL_EXAM_QUOTA: Record<Exclude<DomainId, 'stage-0'>, number> = {
  'domain-1': 15, // 25% of 60
  'domain-2': 15, // 25% of 60
  'domain-3': 12, // 20% of 60
  'domain-4': 12, // 20% of 60
  'domain-5': 6,  // 10% of 60
};

const MINI_EXAM_QUOTA: Record<DomainId, number> = {
  'stage-0': 2,
  'domain-1': 5,
  'domain-2': 5,
  'domain-3': 3,
  'domain-4': 3,
  'domain-5': 2,
};

export default function ExamSimulator() {
  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro');
  const [examMode, setExamMode] = useState<'full' | 'mini'>('full');
  const [examLabel, setExamLabel] = useState('Full Exam 120 phút (5 Domain)');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(120 * 60);
  const [history, setHistory] = useState<StudyProgressState['examHistory']>([]);

  const answersRef = useRef(answers);
  const questionsRef = useRef(questions);
  const modeRef = useRef(examMode);
  const hasFinishedRef = useRef(false);
  answersRef.current = answers;
  questionsRef.current = questions;
  modeRef.current = examMode;

  useEffect(() => {
    setHistory(loadProgress().examHistory ?? []);
  }, [phase]);

  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of DOMAINS) {
      counts[d.id] = ALL_QUIZZES.filter((q) => q.domainId === d.id).length;
    }
    return counts;
  }, []);

  const officialDomainsReady = useMemo(() => {
    return (Object.keys(FULL_EXAM_QUOTA) as (keyof typeof FULL_EXAM_QUOTA)[]).every(
      (d) => (domainCounts[d] ?? 0) >= FULL_EXAM_QUOTA[d]
    );
  }, [domainCounts]);

  const finishExam = () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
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
      const isRight = ans[q.id] === q.correctId;
      if (isRight) {
        correct += 1;
        byDomain[q.domainId].correct += 1;
      }
      if (ans[q.id]) {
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

    saveProgress({
      ...state,
      quizAttempts: nextQuizAttempts,
      examHistory: nextHistory,
    });
    setHistory(nextHistory);
    setPhase('result');
  };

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

  const startWeightedFullExam = () => {
    hasFinishedRef.current = false;
    const picked: QuizQuestion[] = [];
    (Object.entries(FULL_EXAM_QUOTA) as [Exclude<DomainId, 'stage-0'>, number][]).forEach(
      ([domainId, quota]) => {
        const pool = shuffle(ALL_QUIZZES.filter((q) => q.domainId === domainId));
        picked.push(...pool.slice(0, quota));
      }
    );
    const finalList = shuffle(picked);
    setExamMode('full');
    setExamLabel(`Full Exam 120 phút · ${finalList.length} câu (25/25/20/20/10%)`);
    setQuestions(finalList);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setSecondsLeft(120 * 60);
    setPhase('running');
  };

  const startMiniExam = () => {
    hasFinishedRef.current = false;
    const picked: QuizQuestion[] = [];
    (Object.entries(MINI_EXAM_QUOTA) as [DomainId, number][]).forEach(([domainId, quota]) => {
      const pool = shuffle(ALL_QUIZZES.filter((q) => q.domainId === domainId));
      picked.push(...pool.slice(0, quota));
    });
    const finalList = shuffle(picked);
    setExamMode('mini');
    setExamLabel(`Mini-Exam 30 phút · ${finalList.length} câu tổng hợp`);
    setQuestions(finalList);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setSecondsLeft(30 * 60);
    setPhase('running');
  };

  const startSingleDomainExam = (domainId: DomainId) => {
    hasFinishedRef.current = false;
    const domain = DOMAINS.find((d) => d.id === domainId)!;
    const pool = shuffle(ALL_QUIZZES.filter((q) => q.domainId === domainId));
    if (pool.length === 0) return;
    setExamMode('mini');
    setExamLabel(`Luyện chuyên sâu ${domain.code} (${pool.length} câu)`);
    setQuestions(pool);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setSecondsLeft(Math.max(15, Math.ceil(pool.length * 1.5)) * 60);
    setPhase('running');
  };

  const formatClock = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = Math.floor(totalSec % 60);
    return h > 0
      ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'intro') {
    const totalFullQuestions = Object.values(FULL_EXAM_QUOTA).reduce((a, b) => a + b, 0);
    return (
      <div className="space-y-6">
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-ok)]">
                  <Award className="h-3.5 w-3.5" /> ĐÃ MỞ ĐỦ 5/5 DOMAIN CHÍNH THỨC ({ALL_QUIZZES.length} CÂU GỐC)
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-ink">
                  Cấu trúc đề thi thử CCNA 200-301 v2.0 (120 phút)
                </h2>
                <p className="text-sm text-muted">
                  Mô phỏng phòng thi chuẩn Cisco: bấm giờ đếm ngược 120 phút, rút câu hỏi ngẫu nhiên theo <strong>đúng tỷ lệ 5 Domain (25% / 25% / 20% / 20% / 10%)</strong>, gắn cờ câu hỏi xem lại và chấm điểm chi tiết từng Domain. 100% biên soạn mới, không dùng đề dump.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-[14px] border border-[var(--hairline)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] text-xs text-muted">
                    <th className="px-4 py-3">Domain chính thức (200-301 v2.0)</th>
                    <th className="px-4 py-3 w-24">Tỷ trọng</th>
                    <th className="px-4 py-3 w-36">Trong đề Full 60 câu</th>
                    <th className="px-4 py-3 w-40">Ngân hàng hiện có</th>
                    <th className="px-4 py-3 w-32 text-right">Luyện riêng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {DOMAINS.map((d) => {
                    const count = domainCounts[d.id] ?? 0;
                    const quota =
                      d.id === 'stage-0' ? 0 : FULL_EXAM_QUOTA[d.id as keyof typeof FULL_EXAM_QUOTA];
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
                          {quota > 0 ? `${quota} câu (${d.weight}%)` : 'Nền tảng (Mini)'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          <span className="text-[var(--status-ok)] font-medium">{count} câu sẵn sàng</span>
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

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={startWeightedFullExam}
                disabled={!officialDomainsReady}
                className="rbp-btn-primary h-11 rounded-[12px] px-5 text-sm disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                Thi thử chuẩn 120 phút ({totalFullQuestions} câu · 5 Domain)
              </button>
              <button
                type="button"
                onClick={startMiniExam}
                disabled={ALL_QUIZZES.length === 0}
                className="rbp-btn-secondary h-11 rounded-[12px] px-5 text-sm disabled:opacity-50"
              >
                <Zap className="h-4 w-4 text-[var(--accent-blue)]" />
                Mini-Exam nhanh 30 phút (20 câu)
              </button>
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
                        {h.mode === 'full' ? 'Full 120p (5 Domain)' : 'Mini / Chuyên đề'}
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

  if (phase === 'running' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const domain = DOMAINS.find((d) => d.id === q.domainId);
    const answeredCount = Object.keys(answers).length;
    return (
      <div className="space-y-5">
        <div className="rbp-shell">
          <div className="rbp-inner flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <div className="flex flex-wrap items-center gap-3 text-sm font-mono tabular-nums">
              <span className="font-semibold text-ink">
                Câu {currentIdx + 1}/{questions.length}
              </span>
              <span className="text-muted">· Đã chọn {answeredCount}/{questions.length}</span>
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
                onClick={finishExam}
                className="rbp-btn-primary h-8 rounded-[9px] px-3.5 text-xs"
              >
                Nộp bài
              </button>
            </div>
          </div>
        </div>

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

            <div className="space-y-2">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                    className={`w-full rounded-[12px] border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-500/50 bg-[var(--accent-blue-soft)] text-ink font-medium'
                        : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink hover:border-[var(--hairline-strong)]'
                    }`}
                  >
                    <span className="mr-2 font-mono font-semibold text-[var(--accent-blue)]">{opt.id}.</span>
                    {opt.text}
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

        <div className="rbp-shell">
          <div className="rbp-inner p-4 flex flex-wrap gap-1.5">
            {questions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = Boolean(answers[item.id]);
              const isFlagged = Boolean(flagged[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-[8px] border font-mono text-xs font-medium tabular-nums cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]'
                      : isFlagged
                        ? 'border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                        : isAnswered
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
    );
  }

  // RESULT PHASE — Overall + Per-Domain Score Breakdown + Detailed Review
  const correctCount = questions.filter((q) => answers[q.id] === q.correctId).length;
  const pct = questions.length === 0 ? 0 : Math.round((correctCount / questions.length) * 100);

  const domainBreakdown = DOMAINS.map((domain) => {
    const qsInDomain = questions.filter((q) => q.domainId === domain.id);
    const right = qsInDomain.filter((q) => answers[q.id] === q.correctId).length;
    const total = qsInDomain.length;
    const dPct = total === 0 ? 0 : Math.round((right / total) * 100);
    return { domain, right, total, dPct };
  }).filter((row) => row.total > 0);

  return (
    <div className="space-y-6">
      {/* Overall Score & Per-Domain Breakdown */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-5">
            <div>
              <div className="font-mono text-xs text-muted">{examLabel}</div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink">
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
              <p className="mt-1 text-sm text-muted">
                {pct >= 82
                  ? 'Đạt ngưỡng an toàn (>= 82%)! Tiếp tục giữ vững phong độ và xem lại các câu sai nhỏ bên dưới.'
                  : 'Mục tiêu khuyến nghị trước kỳ thi thật: đạt ổn định từ 82–85% trở lên ở TẤT CẢ các Domain.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="rbp-btn-primary h-10 rounded-[10px] px-4 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Chọn đề lượt mới
            </button>
          </div>

          {/* Per-Domain Breakdown Grid */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Bảng chấm điểm chi tiết theo từng Domain
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {domainBreakdown.map(({ domain, right, total, dPct }) => {
                const barColor =
                  dPct >= 80
                    ? 'var(--status-ok)'
                    : dPct >= 60
                      ? 'var(--status-warn)'
                      : 'var(--status-err)';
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

      {/* Detailed Question-by-Question Review */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          const ok = chosen === q.correctId;
          return (
            <div key={q.id} className="rbp-shell">
              <div className="rbp-inner p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-ink">
                    <span className="mr-2 font-mono text-xs text-[var(--accent-blue)]">
                      #{idx + 1} [{q.objectiveCode}]
                    </span>
                    {q.question}
                  </p>
                  {ok ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[var(--status-ok-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-ok)]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Đúng
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[var(--status-err-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-err)]">
                      <XCircle className="h-3.5 w-3.5" /> Sai ({chosen ?? 'Trống'})
                    </span>
                  )}
                </div>
                {q.codeSnippet && <CiscoCliBlock code={q.codeSnippet} isOutput />}
                <div className="space-y-1.5 text-xs">
                  {q.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`rounded-[10px] border px-3.5 py-2.5 ${
                        opt.id === q.correctId
                          ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-ink'
                          : opt.id === chosen
                            ? 'border-rose-500/35 bg-[var(--status-err-soft)] text-ink'
                            : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                      }`}
                    >
                      <strong className="font-mono">{opt.id}.</strong> {opt.text}
                      <div className="mt-1 opacity-90">{opt.explanation}</div>
                    </div>
                  ))}
                </div>
                <div className="pt-1 text-right">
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
