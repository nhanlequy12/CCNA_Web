import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Flag,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  isNewV2Objective,
  type BlueprintObjective,
  type DomainId,
} from '@/data/blueprint';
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
  loadProgress,
  savePlacementResult,
  saveRoadmapPrefs,
  todayIso,
  type PlacementResult,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

const PLACEMENT_QUOTA: ReadonlyArray<{ domainId: DomainId; count: number; shortLabel: string }> = [
  { domainId: 'stage-0', count: 4, shortLabel: 'GĐ 0 · Nền tảng' },
  { domainId: 'domain-1', count: 4, shortLabel: 'Domain 1 · Hạ tầng (25%)' },
  { domainId: 'domain-2', count: 3, shortLabel: 'Domain 2 · Switching (25%)' },
  { domainId: 'domain-3', count: 3, shortLabel: 'Domain 3 · Routing (20%)' },
  { domainId: 'domain-4', count: 3, shortLabel: 'Domain 4 · Dịch vụ & Bảo mật (20%)' },
  { domainId: 'domain-5', count: 3, shortLabel: 'Domain 5 · AI & NetOps (10%)' },
];

const LEVEL_LABELS: Record<PlacementResult['recommendedLevel'], string> = {
  beginner: 'Mới bắt đầu từ số 0 (GĐ 0 + Domain 1–5)',
  intermediate: 'Đã có nền tảng mạng cơ bản (Tập trung Domain 1–5)',
  review: 'Ôn thi cấp tốc / nâng cấp v2.0 (Trọng tâm Mới v2.0 & Domain yếu)',
};

const V2_PRIORITY_SLUGS = [
  '5-1-vai-tro-agentic-ai-trong-netops',
  '5-2-thiet-ke-prompt-generative-ai-netops',
  '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
  '5-5-tu-dong-hoa-mang-voi-ansible',
  '4-7-bao-mat-layer-2-switch',
  '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
];

function pickBalancedFromPool(
  pool: QuizQuestion[],
  needed: number,
  variant: number,
  alreadyPickedIds: Set<string>
): QuizQuestion[] {
  if (needed <= 0 || pool.length === 0) return [];

  const byObj = new Map<string, QuizQuestion[]>();
  for (const q of pool) {
    if (alreadyPickedIds.has(q.id)) continue;
    const list = byObj.get(q.objectiveCode) ?? [];
    list.push(q);
    byObj.set(q.objectiveCode, list);
  }

  const objCodes = Array.from(byObj.keys()).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );
  if (objCodes.length === 0) return [];

  // Deterministic rotation so variant 0 is always the canonical balanced set,
  // while variant >= 1 gives a fresh balanced set on retake.
  const startObjOffset = variant % objCodes.length;
  const rotatedCodes = [
    ...objCodes.slice(startObjOffset),
    ...objCodes.slice(0, startObjOffset),
  ];

  const picked: QuizQuestion[] = [];
  let round = 0;

  while (picked.length < needed) {
    let addedInRound = false;
    for (const code of rotatedCodes) {
      if (picked.length >= needed) break;
      const group = byObj.get(code)!;
      const idx = (round + variant) % group.length;
      if (round < group.length) {
        const candidate = group[idx];
        if (!alreadyPickedIds.has(candidate.id)) {
          alreadyPickedIds.add(candidate.id);
          picked.push(candidate);
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return picked;
}

/**
 * Deterministic & balanced 20-question diagnostic sampler:
 * Stage 0: 4, D1: 4, D2: 3, D3: 3, D4: 3, D5: 3.
 * Prefers single-choice questions for a crisp 10-minute diagnostic, falling back to multi-select cleanly.
 */
function buildPlacementQuestions(variant = 0): QuizQuestion[] {
  const result: QuizQuestion[] = [];
  const usedIds = new Set<string>();

  for (const { domainId, count } of PLACEMENT_QUOTA) {
    const domainPool = ALL_QUIZZES.filter((q) => q.domainId === domainId);
    const singleChoicePool = domainPool.filter((q) => !isMultiSelectQuiz(q));
    const multiSelectPool = domainPool.filter((q) => isMultiSelectQuiz(q));

    const fromSingle = pickBalancedFromPool(singleChoicePool, count, variant, usedIds);
    result.push(...fromSingle);

    if (fromSingle.length < count) {
      const remainder = count - fromSingle.length;
      const fromMulti = pickBalancedFromPool(multiSelectPool, remainder, variant, usedIds);
      result.push(...fromMulti);
    }
  }

  return result;
}

function getObjectiveBySlug(slug: string): BlueprintObjective | undefined {
  return BLUEPRINT_OBJECTIVES.find((o) => o.lessonSlug === slug);
}

function getFirstLessonSlugForDomain(domainId: DomainId): string {
  const found = BLUEPRINT_OBJECTIVES.find((o) => o.domainId === domainId && o.lessonSlug);
  return found?.lessonSlug ?? '0-1-he-nhi-phan-thap-luc-phan';
}

function getDomainDisplay(domainId: string): { code: string; short: string; titleVi: string } {
  const d = DOMAINS.find((item) => item.id === domainId);
  if (!d) return { code: domainId, short: domainId, titleVi: domainId };
  const short =
    d.id === 'stage-0'
      ? 'GĐ 0'
      : `Domain ${d.code[0]} (${d.weight}%)`;
  return { code: d.code, short, titleVi: d.titleVi };
}

function evaluatePlacement(
  questions: QuizQuestion[],
  answers: Record<string, QuizOptionId | QuizOptionId[]>
): PlacementResult {
  const byDomain: Record<string, { correct: number; total: number }> = {};
  for (const { domainId } of PLACEMENT_QUOTA) {
    byDomain[domainId] = { correct: 0, total: 0 };
  }

  let totalCorrect = 0;
  for (const q of questions) {
    if (!byDomain[q.domainId]) byDomain[q.domainId] = { correct: 0, total: 0 };
    byDomain[q.domainId].total += 1;
    if (isQuizAnswerCorrect(q, answers[q.id])) {
      totalCorrect += 1;
      byDomain[q.domainId].correct += 1;
    }
  }

  const scorePercent =
    questions.length === 0 ? 0 : Math.round((totalCorrect / questions.length) * 100);

  const stage0Stats = byDomain['stage-0'] ?? { correct: 0, total: 0 };
  const stage0Pct =
    stage0Stats.total === 0 ? 0 : Math.round((stage0Stats.correct / stage0Stats.total) * 100);

  const officialDomainIds: DomainId[] = [
    'domain-1',
    'domain-2',
    'domain-3',
    'domain-4',
    'domain-5',
  ];

  // Collect weak domains: Stage 0 < 75%, Official Domains 1–5 < 70%
  const weakDomains: string[] = [];
  if (stage0Pct < 75) {
    weakDomains.push('stage-0');
  }
  const weakOfficialDomains: DomainId[] = [];
  for (const dId of officialDomainIds) {
    const st = byDomain[dId];
    if (st && st.total > 0) {
      const pct = Math.round((st.correct / st.total) * 100);
      if (pct < 70) {
        weakDomains.push(dId);
        weakOfficialDomains.push(dId);
      }
    }
  }

  let recommendedLevel: PlacementResult['recommendedLevel'];
  let recommendedStartSlug: string;

  if (stage0Pct < 75) {
    recommendedLevel = 'beginner';
    recommendedStartSlug = '0-1-he-nhi-phan-thap-luc-phan';
  } else if (scorePercent < 70) {
    recommendedLevel = 'intermediate';
    const firstWeakDomain = weakOfficialDomains[0] ?? 'domain-1';
    recommendedStartSlug = getFirstLessonSlugForDomain(firstWeakDomain);
  } else {
    recommendedLevel = 'review';
    if (weakOfficialDomains.length > 0) {
      recommendedStartSlug = getFirstLessonSlugForDomain(weakOfficialDomains[0]);
    } else {
      recommendedStartSlug = V2_PRIORITY_SLUGS[0];
    }
  }

  return {
    date: todayIso(),
    scorePercent,
    recommendedStartSlug,
    recommendedLevel,
    weakDomains,
    byDomain,
  };
}

function buildRecommendationCopy(result: PlacementResult): {
  headline: string;
  body: string;
  bullets: string[];
} {
  const stage0 = result.byDomain['stage-0'] ?? { correct: 0, total: 4 };
  const stage0Pct =
    stage0.total > 0 ? Math.round((stage0.correct / stage0.total) * 100) : 0;
  const startObj = getObjectiveBySlug(result.recommendedStartSlug);
  const startName = startObj ? `${startObj.code} — ${startObj.lessonTitle}` : result.recommendedStartSlug;

  if (result.recommendedLevel === 'beginner') {
    return {
      headline: 'Khuyến nghị: Bắt đầu từ số 0 (Giai đoạn 0 → Domain 1–5)',
      body: `Điểm Giai đoạn 0 của bạn đạt ${stage0Pct}% (${stage0.correct}/${stage0.total} câu, dưới ngưỡng 75%). Để tránh hổng nền khi sang IPv4 Subnetting, Switching và OSPF, bạn nên học tuần tự từ bài ${startName}.`,
      bullets: [
        'Học trọn 6 bài Giai đoạn 0 (0.1 → 0.6) để vững nhị phân, OSI, MAC/ARP, Default Gateway và Cisco CLI.',
        'Luyện thêm công cụ Subnetting Trainer trước khi vào Domain 1.3.',
        'Áp dụng chế độ "Mới bắt đầu từ số 0" trên /roadmap để tự động phân bổ đủ 35 bài.',
      ],
    };
  }

  if (result.recommendedLevel === 'intermediate') {
    const weakList = result.weakDomains
      .filter((d) => d !== 'stage-0')
      .map((d) => getDomainDisplay(d).short)
      .join(', ');
    return {
      headline: 'Khuyến nghị: Đã có nền tảng mạng cơ bản (Đi thẳng vào Domain 1–5)',
      body: `Bạn đã vượt chuẩn Giai đoạn 0 (${stage0Pct}% >= 75%) nhưng tổng điểm hiện tại đạt ${result.scorePercent}% (< 70%). Bạn có thể rút gọn GĐ 0 thành 1 buổi rà soát nhanh và bắt đầu ngay tại ${startName}.`,
      bullets: [
        weakList
          ? `Ưu tiên củng cố sớm các học phần còn hổng: ${weakList}.`
          : 'Đi tuần tự từ Domain 1 đến Domain 5, kết hợp làm Lab Packet Tracer cho mỗi chủ đề.',
        'Làm đủ Domain Mini-Test cuối mỗi chương để nâng tỷ lệ chính xác lên trên 80%.',
        'Áp dụng chế độ "Đã có nền tảng mạng cơ bản" trên /roadmap để tiết kiệm 1–2 tuần đầu.',
      ],
    };
  }

  const weakList = result.weakDomains
    .filter((d) => d !== 'stage-0')
    .map((d) => getDomainDisplay(d).short)
    .join(', ');

  return {
    headline: 'Khuyến nghị: Ôn thi cấp tốc & Trọng tâm CCNA v2.0',
    body: `Bạn đạt ${result.scorePercent}% tổng thể và vững Giai đoạn 0 (${stage0Pct}%). Hãy chuyển sang chế độ Ôn thi cấp tốc, tập trung thẳng vào nhóm mục tiêu Mới ở CCNA v2.0 (5.1–5.5, 4.7, 2.4)${weakList ? ` và vá nhanh ${weakList}` : ''}, bắt đầu từ bài ${startName}.`,
    bullets: [
      'Học kỹ nhóm chủ đề mới & mở rộng của CCNA 200-301 v2.0: Agentic AI & Prompt NetOps (5.1–5.2), IaC & Ansible (5.3, 5.5), L2 Security/RA Guard (4.7) và Troubleshoot L2/L3 + PCAP (2.4).',
      weakList
        ? `Dành 1–2 buổi vá dứt điểm các Domain yếu đã phát hiện: ${weakList}.`
        : 'Làm ngay bộ Full Mock Exam 120 phút để kiểm chứng ngưỡng ổn định >= 85%.',
      'Kết hợp Cheat Sheet và Flashcard SM-2 trong 1–2 tuần cuối trước ngày thi.',
    ],
  };
}

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function PlacementTest() {
  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro');
  const [variant, setVariant] = useState(0);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildPlacementQuestions(0));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizOptionId | QuizOptionId[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [savedPlacement, setSavedPlacement] = useState<PlacementResult | null>(null);
  const [activeResult, setActiveResult] = useState<PlacementResult | null>(null);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    const p = loadProgress();
    if (p.placementResult) {
      setSavedPlacement(p.placementResult);
    }
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const startDiagnostic = (nextVariant = 0) => {
    const qs = buildPlacementQuestions(nextVariant);
    setVariant(nextVariant);
    setQuestions(qs);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setElapsedSec(0);
    setConfirmSubmit(false);
    setShowReview(false);
    setPhase('running');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAnswered = (q: QuizQuestion): boolean => {
    const val = answers[q.id];
    if (!val) return false;
    return Array.isArray(val) ? val.length > 0 : true;
  };

  const answeredCount = useMemo(
    () => questions.filter((q) => isAnswered(q)).length,
    [questions, answers]
  );

  const handleSelectOption = (q: QuizQuestion, optId: QuizOptionId) => {
    if (isMultiSelectQuiz(q)) {
      const maxSelections = q.correctIds?.length ?? 2;
      setAnswers((prev) => {
        const current = Array.isArray(prev[q.id]) ? (prev[q.id] as QuizOptionId[]) : [];
        if (current.includes(optId)) {
          return { ...prev, [q.id]: current.filter((x) => x !== optId) };
        }
        if (current.length >= maxSelections) {
          return { ...prev, [q.id]: [...current.slice(1), optId] };
        }
        return { ...prev, [q.id]: [...current, optId] };
      });
    } else {
      setAnswers((prev) => ({ ...prev, [q.id]: optId }));
    }
    setConfirmSubmit(false);
  };

  const finalizePlacement = () => {
    const res = evaluatePlacement(questions, answers);
    savePlacementResult(res);
    setSavedPlacement(res);
    setActiveResult(res);
    setConfirmSubmit(false);
    setPhase('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitClick = () => {
    if (answeredCount < questions.length && !confirmSubmit) {
      setConfirmSubmit(true);
      return;
    }
    finalizePlacement();
  };

  const applyResultToRoadmap = (result: PlacementResult) => {
    const current = loadProgress();
    const basePrefs = current.roadmapPrefs ?? {
      weeks: 14,
      hoursPerWeek: 10,
      level: result.recommendedLevel,
    };
    saveRoadmapPrefs({
      ...basePrefs,
      level: result.recommendedLevel,
    });
    window.location.href = withBase('/roadmap');
  };

  // =========================================================
  // PHASE 1: INTRO SCREEN
  // =========================================================
  if (phase === 'intro') {
    const prevStartObj = savedPlacement
      ? getObjectiveBySlug(savedPlacement.recommendedStartSlug)
      : undefined;

    return (
      <div className="space-y-6">
        {/* Previous Result Banner if saved */}
        {savedPlacement && (
          <div className="rbp-shell">
            <div className="rbp-inner p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-ok)]">
                      <Award className="h-3.5 w-3.5" /> KẾT QUẢ LẦN GẦN NHẤT · {savedPlacement.scorePercent}%
                    </span>
                    <span className="font-mono text-xs text-muted">
                      Lưu ngày {savedPlacement.date}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-ink">
                    {LEVEL_LABELS[savedPlacement.recommendedLevel]}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted">
                    {savedPlacement.weakDomains.length > 0 ? (
                      <>
                        Học phần cần ưu tiên:{' '}
                        <strong className="text-ink">
                          {savedPlacement.weakDomains
                            .map((d) => getDomainDisplay(d).short)
                            .join(', ')}
                        </strong>
                        .
                      </>
                    ) : (
                      'Tất cả 6 học phần đều đạt ngưỡng tốt — có thể tập trung mục tiêu Mới v2.0 và thi thử.'
                    )}
                    {prevStartObj && (
                      <>
                        {' '}
                        Điểm xuất phát gợi ý: <strong className="text-ink">{prevStartObj.code}</strong>.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => applyResultToRoadmap(savedPlacement)}
                    className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
                  >
                    Áp dụng vào /roadmap <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {prevStartObj?.lessonSlug && (
                    <a
                      href={withBase(`/lessons/${prevStartObj.lessonSlug}`)}
                      className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
                    >
                      Học bài {prevStartObj.code} →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Diagnostic Overview Card */}
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                <Sparkles className="h-3.5 w-3.5" /> CHẨN ĐOÁN NHANH · 20 CÂU · ~10 PHÚT
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-ink">
                Đo đúng năng lực hiện tại để không học lại cái đã biết
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Bài đánh giá gồm <strong className="text-ink">20 câu hỏi cân bằng</strong> phủ trọn Giai đoạn 0 và cả 5 Domain của CCNA 200-301 v2.0. <strong className="text-ink">Không chấm phạt, không giới hạn ép giờ</strong> — mục đích duy nhất là giúp hệ thống tự chọn đúng trình độ xuất phát và khoanh vùng Domain yếu trên trang{' '}
                <a
                  href={withBase('/roadmap')}
                  className="text-[var(--accent-blue)] underline underline-offset-4"
                >
                  /roadmap
                </a>
                .
              </p>
            </div>

            {/* Rules strip */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[13px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-blue)]">
                  <Target className="h-3.5 w-3.5" /> 20 CÂU PHỦ ĐỦ 6 PHẦN
                </div>
                <p className="text-xs text-muted">
                  Chọn lọc đều từ GĐ 0 đến Domain 5, ưu tiên trắc nghiệm đơn gọn rõ.
                </p>
              </div>
              <div className="rounded-[13px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--status-ok)]">
                  <Clock className="h-3.5 w-3.5" /> ~10 PHÚT · KHÔNG PHẠT
                </div>
                <p className="text-xs text-muted">
                  Không hiện gợi ý trong lúc làm để đo chính xác phản xạ thật; câu nào chưa biết hãy chọn đáp án hợp lý nhất.
                </p>
              </div>
              <div className="rounded-[13px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--status-warn)]">
                  <Compass className="h-3.5 w-3.5" /> TỰ ĐỒNG BỘ LỘ TRÌNH
                </div>
                <p className="text-xs text-muted">
                  Kết quả tự lưu cục bộ và áp dụng 1 chạm vào bộ lập lịch tuần trên /roadmap.
                </p>
              </div>
            </div>

            {/* Domain Distribution Table */}
            <div className="overflow-x-auto rounded-[14px] border border-[var(--hairline)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] text-xs text-muted">
                    <th className="px-4 py-3">Học phần kiểm tra</th>
                    <th className="px-4 py-3 w-28">Số câu</th>
                    <th className="px-4 py-3">Vai trò trong chẩn đoán</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)] text-xs sm:text-sm">
                  {PLACEMENT_QUOTA.map((row) => {
                    const roleNote =
                      row.domainId === 'stage-0'
                        ? 'Quyết định bạn cần học từ số 0 (dưới 75%) hay đi thẳng vào Domain 1.'
                        : row.domainId === 'domain-5'
                          ? 'Kiểm tra độ quen thuộc với phần mới v2.0 (AI, Ansible, SNMP, Syslog).'
                          : 'Khoanh vùng điểm yếu từng Domain chính thức để ưu tiên trên lộ trình.';
                    return (
                      <tr key={row.domainId} className="hover:bg-[var(--control-soft)] transition-colors">
                        <td className="px-4 py-2.5 font-medium text-ink">{row.shortLabel}</td>
                        <td className="px-4 py-2.5 font-mono font-semibold text-[var(--accent-blue)] tabular-nums">
                          {row.count} câu
                        </td>
                        <td className="px-4 py-2.5 text-xs text-muted">{roleNote}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => startDiagnostic(savedPlacement ? variant + 1 : 0)}
                className="rbp-btn-primary h-11 rounded-[12px] px-5 text-sm"
              >
                <Play className="h-4 w-4" />
                {savedPlacement ? 'Làm lại bài Đánh giá đầu vào (20 câu)' : 'Bắt đầu Đánh giá đầu vào (20 câu)'}
              </button>
              <a
                href={withBase('/roadmap')}
                className="rbp-btn-secondary h-11 rounded-[12px] px-4 text-sm"
              >
                Quay lại Lộ trình /roadmap
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // PHASE 2: RUNNING SCREEN
  // =========================================================
  if (phase === 'running' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const domain = DOMAINS.find((d) => d.id === q.domainId);
    const multi = isMultiSelectQuiz(q);
    const currentAnswer = answers[q.id];
    const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);
    const unansweredCount = questions.length - answeredCount;

    return (
      <div className="space-y-5">
        {/* Top Progress & Submit Strip */}
        <div className="rbp-shell">
          <div className="rbp-inner px-5 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs sm:text-sm tabular-nums">
                <span className="font-semibold text-ink">
                  Câu {currentIdx + 1}/{questions.length}
                </span>
                <span className="text-muted">
                  · Đã chọn <strong className="text-ink">{answeredCount}/{questions.length}</strong>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5 text-[11px] text-muted">
                  <Clock className="h-3 w-3 text-[var(--accent-blue)]" />
                  {formatElapsed(elapsedSec)} (gợi ý ~10:00)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSubmitClick}
                  className="rbp-btn-primary h-8 rounded-[9px] px-3.5 text-xs"
                >
                  Nộp bài đánh giá
                </button>
              </div>
            </div>

            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--control-bg)]"
              role="progressbar"
              aria-label="Tiến độ bài đánh giá đầu vào"
              aria-valuenow={currentIdx + 1}
              aria-valuemin={1}
              aria-valuemax={questions.length}
            >
              <div
                className="h-full rounded-full bg-[var(--accent-blue)] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {confirmSubmit && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[11px] border border-amber-500/40 bg-[var(--status-warn-soft)] px-3.5 py-2.5 text-xs">
                <span className="text-ink font-medium">
                  Bạn còn <strong>{unansweredCount}</strong> câu chưa chọn đáp án. Câu bỏ trống sẽ tính 0 điểm — bạn vẫn muốn nộp ngay chứ?
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const firstMissing = questions.findIndex((item) => !isAnswered(item));
                      if (firstMissing >= 0) setCurrentIdx(firstMissing);
                      setConfirmSubmit(false);
                    }}
                    className="rbp-btn-secondary h-7 rounded-[8px] px-2.5 text-xs"
                  >
                    Tới câu bỏ trống
                  </button>
                  <button
                    type="button"
                    onClick={finalizePlacement}
                    className="rbp-btn-primary h-7 rounded-[8px] px-3 text-xs"
                  >
                    Xác nhận nộp bài
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Clean Question Card (NO hints during test) */}
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {domain && (
                  <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--accent-blue)]">
                    {domain.id === 'stage-0' ? 'GĐ 0 · Nền tảng' : `${domain.code} · ${domain.weight}%`}
                  </span>
                )}
                <span className="rounded-[7px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-xs text-muted">
                  Mục tiêu {q.objectiveCode}
                </span>
                {isNewV2Objective(q.objectiveCode) && (
                  <span className="rounded-[7px] border border-blue-500/30 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                    Mới v2.0
                  </span>
                )}
                {multi && (
                  <span className="rounded-[7px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-warn)]">
                    Chọn đúng {q.correctIds?.length} đáp án
                  </span>
                )}
              </div>

              <button
                type="button"
                aria-pressed={Boolean(flagged[q.id])}
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[9px] border px-3 text-xs font-medium cursor-pointer transition-colors ${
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

            <div className="space-y-2.5" role={multi ? 'group' : 'radiogroup'} aria-label={`Đáp án câu ${currentIdx + 1}`}>
              {q.options.map((opt) => {
                const selected = multi
                  ? Array.isArray(currentAnswer) && currentAnswer.includes(opt.id)
                  : currentAnswer === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role={multi ? 'checkbox' : 'radio'}
                    aria-checked={selected}
                    onClick={() => handleSelectOption(q, opt.id)}
                    className={`w-full rounded-[12px] border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-500/55 bg-[var(--accent-blue-soft)] text-ink font-medium'
                        : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink hover:border-[var(--hairline-strong)]'
                    }`}
                  >
                    <span className="mr-2 font-mono font-semibold text-[var(--accent-blue)]">
                      {opt.id}.
                    </span>
                    {opt.text}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs disabled:opacity-40"
              >
                ← Câu trước
              </button>
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                >
                  Câu tiếp →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitClick}
                  className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                >
                  Nộp bài &amp; Xem kết quả →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Free Question Navigator Pills */}
        <div className="rbp-shell">
          <div className="rbp-inner p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
              <span>Chuyển nhanh giữa 20 câu</span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--status-ok-soft)] border border-emerald-500/40" /> Đã chọn
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--status-warn-soft)] border border-amber-500/40" /> Gắn cờ
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--shell-bg)] border border-[var(--hairline)]" /> Chưa chọn
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {questions.map((item, idx) => {
                const isCurrent = idx === currentIdx;
                const answered = isAnswered(item);
                const isFlagged = Boolean(flagged[item.id]);
                const stateLabel = isFlagged
                  ? 'Đã gắn cờ'
                  : answered
                    ? 'Đã trả lời'
                    : 'Chưa trả lời';
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Câu ${idx + 1} — ${stateLabel}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 w-8 rounded-[8px] border font-mono text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                      isCurrent
                        ? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]'
                        : isFlagged
                          ? 'border-amber-500/45 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                          : answered
                            ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                            : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted hover:text-ink'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // PHASE 3: RESULTS SCREEN
  // =========================================================
  const result = activeResult ?? savedPlacement;
  if (!result) return null;

  const totalCorrect = Object.values(result.byDomain).reduce((sum, d) => sum + d.correct, 0);
  const totalQuestions = Object.values(result.byDomain).reduce((sum, d) => sum + d.total, 0);
  const recCopy = buildRecommendationCopy(result);
  const startObj = getObjectiveBySlug(result.recommendedStartSlug);

  return (
    <div className="space-y-6">
      {/* Overall Score & Per-Domain Bars */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-ok)]">
                <CheckCircle2 className="h-3.5 w-3.5" /> ĐÃ LƯU KẾT QUẢ ĐÁNH GIÁ ĐẦU VÀO ({result.date})
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink">
                Điểm tổng quan:{' '}
                <span
                  className={`tabular-nums ${
                    result.scorePercent >= 75
                      ? 'text-[var(--status-ok)]'
                      : result.scorePercent >= 50
                        ? 'text-[var(--status-warn)]'
                        : 'text-[var(--status-err)]'
                  }`}
                >
                  {result.scorePercent}%
                </span>{' '}
                <span className="font-mono text-base font-normal text-muted tabular-nums">
                  ({totalCorrect}/{totalQuestions} câu đúng · {formatElapsed(elapsedSec)})
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => startDiagnostic(variant + 1)}
              className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Làm lại bộ câu mới
            </button>
          </div>

          {/* Per-domain score bars (GĐ 0 + Domain 1–5) */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Phân tích chi tiết Giai đoạn 0 &amp; 5 Domain
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PLACEMENT_QUOTA.map(({ domainId, shortLabel }) => {
                const stats = result.byDomain[domainId] ?? { correct: 0, total: 0 };
                const dPct =
                  stats.total === 0 ? 0 : Math.round((stats.correct / stats.total) * 100);
                const threshold = domainId === 'stage-0' ? 75 : 70;
                const isWeak = dPct < threshold;
                const barColor =
                  dPct >= threshold
                    ? 'var(--status-ok)'
                    : dPct >= 50
                      ? 'var(--status-warn)'
                      : 'var(--status-err)';

                return (
                  <div
                    key={domainId}
                    className={`rounded-[14px] border p-4 space-y-2.5 ${
                      isWeak
                        ? 'border-amber-500/40 bg-[var(--status-warn-soft)]/45'
                        : 'border-[var(--hairline)] bg-[var(--shell-bg)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-ink truncate">{shortLabel}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-muted tabular-nums">
                          Đúng {stats.correct}/{stats.total} câu
                        </div>
                      </div>
                      <span
                        className="font-mono text-base font-semibold tabular-nums shrink-0"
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
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-muted">Ngưỡng đạt: {threshold}%</span>
                      <span
                        className={`font-medium ${
                          isWeak ? 'text-[var(--status-warn)]' : 'text-[var(--status-ok)]'
                        }`}
                      >
                        {isWeak ? 'Cần củng cố' : 'Vững'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actionable Vietnamese Recommendation Card */}
          <div className="rounded-[18px] border border-blue-500/35 bg-[var(--accent-blue-soft)] p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-blue)]">
                <Compass className="h-4 w-4" /> LỘ TRÌNH KHUYẾN NGHỊ DÀNH RIÊNG CHO BẠN
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-ink">{recCopy.headline}</h3>
              <p className="text-sm text-ink/85 leading-relaxed">{recCopy.body}</p>
            </div>

            <ul className="space-y-1.5 text-xs sm:text-sm text-ink/85">
              {recCopy.bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)] shrink-0" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => applyResultToRoadmap(result)}
                className="rbp-btn-primary h-11 rounded-[12px] px-5 text-sm"
              >
                Áp dụng vào Lộ trình /roadmap
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={withBase(`/lessons/${result.recommendedStartSlug}`)}
                className="rbp-btn-secondary h-11 rounded-[12px] px-4 text-sm"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent-blue)]" />
                Bắt đầu ngay bài {startObj ? `${startObj.code} (${startObj.lessonTitle})` : result.recommendedStartSlug}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Detailed Review of all 20 questions */}
      <div className="rbp-shell">
        <div className="rbp-inner overflow-hidden">
          <button
            type="button"
            onClick={() => setShowReview((v) => !v)}
            aria-expanded={showReview}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--control-soft)] transition-colors cursor-pointer"
          >
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-ink">
                Xem giải thích chi tiết 20 câu đánh giá vừa làm
              </div>
              <div className="text-xs text-muted">
                Đối chiếu đáp án đúng/sai và bấm mở thẳng bài học gốc cho từng câu sai.
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-1 font-mono text-xs text-ink shrink-0">
              {showReview ? (
                <>
                  Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Mở xem <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </span>
          </button>

          {showReview && (
            <div className="border-t border-[var(--hairline)] divide-y divide-[var(--hairline)]">
              {questions.map((q, idx) => {
                const chosen = answers[q.id];
                const ok = isQuizAnswerCorrect(q, chosen);
                const expectedIds = getExpectedQuizIds(q);
                const chosenLabel = Array.isArray(chosen)
                  ? chosen.length > 0
                    ? chosen.join(', ')
                    : 'Trống'
                  : chosen ?? 'Trống';

                return (
                  <div key={q.id} className="p-5 space-y-3">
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
                          <XCircle className="h-3.5 w-3.5" /> Sai ({chosenLabel})
                        </span>
                      )}
                    </div>

                    {q.codeSnippet && <CiscoCliBlock code={q.codeSnippet} isOutput />}

                    <div className="space-y-1.5 text-xs">
                      {q.options.map((opt) => {
                        const isRightOpt = expectedIds.includes(opt.id);
                        const isChosenOpt = Array.isArray(chosen)
                          ? chosen.includes(opt.id)
                          : chosen === opt.id;
                        return (
                          <div
                            key={opt.id}
                            className={`rounded-[10px] border px-3.5 py-2.5 ${
                              isRightOpt
                                ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-ink'
                                : isChosenOpt
                                  ? 'border-rose-500/35 bg-[var(--status-err-soft)] text-ink'
                                  : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                            }`}
                          >
                            <strong className="font-mono">{opt.id}.</strong> {opt.text}
                            <div className="mt-1 opacity-90">{opt.explanation}</div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {!ok ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--status-warn)]">
                          <AlertTriangle className="h-3 w-3" /> Đáp án đúng: {expectedIds.join(', ')}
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
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
