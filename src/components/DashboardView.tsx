import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileText,
  FileWarning,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  Target,
  Terminal,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  WEEKLY_ROADMAP,
  type DomainId,
} from '@/data/blueprint';
import type { QuizOptionId, QuizQuestion } from '@/data/exercises';
import {
  createEmptyProgress,
  exportProgressJson,
  getDomainAccuracy,
  getLessonMastery,
  getPendingWrongQuestionIds,
  importProgressJson,
  loadProgress,
  recordQuizResult,
  resetProgress,
  todayIso,
  type StudyProgressState,
} from '@/lib/storage';
import NetworkMeshHero from '@/components/rbp/NetworkMeshHero';
import InterferenceRibbons from '@/components/rbp/InterferenceRibbons';
import SpotlightMosaicCanvas from '@/components/rbp/SpotlightMosaicCanvas';
import SetupBento from '@/components/rbp/SetupBento';
import { withBase } from '@/lib/url';

const DOMAIN_MINI_PREVIEW: Record<
  DomainId,
  { badge: string; lines: string[]; accent: string }
> = {
  'stage-0': {
    badge: '0.1 – 0.6',
    lines: ['11100000₂ = 224₁₀', 'OSI L1–L7 · ARP / MAC', 'R1(config)# hostname R1'],
    accent: '#93C5FD',
  },
  'domain-1': {
    badge: '1.1 – 1.7',
    lines: ['Full-duplex, 1000Mb/s', 'VLSM /25 · IPv6 EUI-64', 'R1(config-if)# ip helper-address'],
    accent: '#3B82F6',
  },
  'domain-2': {
    badge: '2.1 – 2.5',
    lines: ['802.1Q Trunk · SVI', 'LACP channel-group mode active', 'Rapid PVST+ · BPDU Guard'],
    accent: '#38BDF8',
  },
  'domain-3': {
    badge: '3.1 – 3.4',
    lines: ['Longest Prefix · AD 110', 'OSPFv2 & OSPFv3 Area 0', 'HSRP Active / Standby'],
    accent: '#818CF8',
  },
  'domain-4': {
    badge: '4.1 – 4.7',
    lines: ['AAA TACACS+ · SFTP/SCP', 'PAT overload · IPsec VPN', 'ACL · DAI · IPv6 RA Guard'],
    accent: '#F59E0B',
  },
  'domain-5': {
    badge: '5.1 – 5.6',
    lines: ['Agentic AI · Prompt NetOps', 'Ansible cisco.ios playbook', 'SNMPv3 · Syslog Sev 0–7'],
    accent: '#34D399',
  },
};

function isMultiQuiz(q: QuizQuestion): boolean {
  return Array.isArray(q.correctIds) && q.correctIds.length >= 2;
}

function getExpectedIds(q: QuizQuestion): QuizOptionId[] {
  return isMultiQuiz(q) ? [...q.correctIds!].sort() : [q.correctId];
}

function isSelectionCorrect(q: QuizQuestion, selected: QuizOptionId[]): boolean {
  if (selected.length === 0) return false;
  if (isMultiQuiz(q)) {
    const uniq = [...new Set(selected)].sort();
    const expected = getExpectedIds(q);
    return uniq.length === expected.length && uniq.every((v, i) => v === expected[i]);
  }
  return selected[0] === q.correctId;
}

interface DashboardProps {
  quizCount: number;
  troubleshootCount: number;
  flashcardIds: string[];
}

export default function DashboardView({
  quizCount,
  troubleshootCount,
  flashcardIds,
}: DashboardProps) {
  const [progress, setProgress] = useState<StudyProgressState | null>(null);
  const [quizCatalog, setQuizCatalog] = useState<QuizQuestion[] | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [openWeek, setOpenWeek] = useState<number>(1);
  const [showAllWeeks, setShowAllWeeks] = useState(false);
  const [ribbonSpeed, setRibbonSpeed] = useState(0.55);
  const [rackRevealed, setRackRevealed] = useState(true);
  const rackRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Inline Wrong-Answer Retry Stepper state (M23)
  const [retryOpen, setRetryOpen] = useState(false);
  const [retryQueueIds, setRetryQueueIds] = useState<string[]>([]);
  const [retryPos, setRetryPos] = useState(0);
  const [retryPicked, setRetryPicked] = useState<QuizOptionId[]>([]);
  const [retrySubmitted, setRetrySubmitted] = useState(false);

  useEffect(() => {
    const el = rackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.92) {
      setRackRevealed(false);
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setRackRevealed(true);
            obs.disconnect();
          }
        },
        { threshold: 0.12 }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }
  }, []);

  useEffect(() => {
    setProgress(loadProgress());
    const handler = () => setProgress(loadProgress());
    window.addEventListener('ccna-progress-updated', handler);
    return () => window.removeEventListener('ccna-progress-updated', handler);
  }, []);

  // Lazy-load exercises dataset ONLY when user actually has uncorrected wrong quiz attempts
  useEffect(() => {
    if (!progress || quizCatalog) return;
    const pendingWrongIds = getPendingWrongQuestionIds(progress);
    if (pendingWrongIds.length === 0) return;
    let cancelled = false;
    import('@/data/exercises')
      .then((mod) => {
        if (!cancelled) setQuizCatalog(mod.ALL_QUIZZES);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [progress, quizCatalog]);

  const stats = useMemo(() => {
    const p = progress ?? createEmptyProgress();
    const today = todayIso();

    const domainStats = DOMAINS.map((domain) => {
      const objs = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === domain.id);
      const authored = objs.filter((o) => o.lessonSlug !== null);
      const completed = authored.filter((o) => p.completedLessons.includes(o.lessonSlug!));
      const pct = objs.length === 0 ? 0 : Math.round((completed.length / objs.length) * 100);
      const accuracy = getDomainAccuracy(
        p,
        objs.map((o) => o.code)
      );
      return {
        domain,
        totalObjectives: objs.length,
        authoredCount: authored.length,
        completedCount: completed.length,
        pct,
        accuracy,
      };
    });

    const dueFlashcardsCount = flashcardIds.filter((cardId) => {
      const st = p.flashcards[cardId];
      return !st || st.dueDate <= today;
    }).length;

    const pendingWrongIds = getPendingWrongQuestionIds(p);
    const pendingWrongCount = pendingWrongIds.length;

    const weakQuestions = quizCatalog
      ? pendingWrongIds
          .map((qId) => ({
            attempt: p.quizAttempts[qId],
            question: quizCatalog.find((q) => q.id === qId),
          }))
          .filter(
            (item): item is { attempt: StudyProgressState['quizAttempts'][string]; question: QuizQuestion } =>
              Boolean(item.attempt && item.question)
          )
      : [];

    const totalAuthored = BLUEPRINT_OBJECTIVES.filter((o) => o.lessonSlug !== null).length;
    const totalDone = p.completedLessons.length;
    const nextLesson = BLUEPRINT_OBJECTIVES.find(
      (o) => o.lessonSlug && !p.completedLessons.includes(o.lessonSlug)
    );
    const reviewLesson = BLUEPRINT_OBJECTIVES.find(
      (o) => o.lessonSlug && getLessonMastery(p, o.lessonSlug, o.code).status === 'review'
    );
    const subnetAcc =
      p.subnetStats.totalAnswered > 0
        ? Math.round((p.subnetStats.totalCorrect / p.subnetStats.totalAnswered) * 100)
        : 0;

    return {
      p,
      domainStats,
      dueFlashcardsCount,
      pendingWrongIds,
      pendingWrongCount,
      weakQuestions,
      totalAuthored,
      totalDone,
      nextLesson,
      reviewLesson,
      subnetAcc,
    };
  }, [progress, flashcardIds, quizCatalog]);

  // Smart "Hôm nay học gì" Spotlight priority
  const spotlight = useMemo(() => {
    if (stats.reviewLesson || stats.pendingWrongCount > 0) {
      if (stats.reviewLesson) {
        return {
          badge: 'Hôm nay học gì · Ưu tiên ôn lại',
          title: `Ôn lại Bài ${stats.reviewLesson.code}`,
          subtitle:
            stats.pendingWrongCount > 0
              ? `${stats.reviewLesson.lessonTitle} · Còn ${stats.pendingWrongCount} câu sai chưa sửa`
              : stats.reviewLesson.lessonTitle,
          ctaHref: withBase(`/lessons/${stats.reviewLesson.lessonSlug}#bai-tap`),
          ctaLabel: `Ôn lại bài ${stats.reviewLesson.code}`,
          secondaryHref: stats.pendingWrongCount > 0 ? withBase('/exam?mode=retry') : null,
          secondaryLabel:
            stats.pendingWrongCount > 0
              ? `Gỡ nhanh ${stats.pendingWrongCount} câu sai →`
              : null,
        };
      }
      return {
        badge: 'Hôm nay học gì · Ưu tiên gỡ lỗi',
        title: `Sửa ${stats.pendingWrongCount} câu sai`,
        subtitle: 'Làm lại các câu từng chọn nhầm để vá lỗ hổng trước khi chuyển sang bài tiếp theo.',
        ctaHref: withBase('/exam?mode=retry'),
        ctaLabel: `Ôn ${stats.pendingWrongCount} câu sai ngay`,
        secondaryHref: stats.nextLesson ? withBase(`/lessons/${stats.nextLesson.lessonSlug}`) : null,
        secondaryLabel: stats.nextLesson ? `Hoặc học tiếp Bài ${stats.nextLesson.code} →` : null,
      };
    }

    if (stats.dueFlashcardsCount > 0) {
      return {
        badge: 'Hôm nay học gì · Flashcard đến hạn',
        title: `${stats.dueFlashcardsCount} thẻ SM-2 đến hạn`,
        subtitle: stats.nextLesson
          ? `Ôn nhanh bộ thẻ hôm nay rồi học tiếp Bài ${stats.nextLesson.code}: ${stats.nextLesson.lessonTitle}`
          : 'Ôn trọn bộ thẻ đến hạn hôm nay để giữ trí nhớ dài hạn cho đề thi CCNA.',
        ctaHref: withBase('/flashcards'),
        ctaLabel: `Ôn ${stats.dueFlashcardsCount} Flashcard ngay`,
        secondaryHref: stats.nextLesson ? withBase(`/lessons/${stats.nextLesson.lessonSlug}`) : null,
        secondaryLabel: stats.nextLesson ? `Vào thẳng Bài ${stats.nextLesson.code} →` : null,
      };
    }

    return {
      badge: stats.totalDone === 0 ? 'Hôm nay học gì · GĐ 0' : 'Hôm nay học gì',
      title: stats.nextLesson ? `Bài ${stats.nextLesson.code}` : 'Hoàn thành 35/35 bài',
      subtitle: stats.nextLesson
        ? stats.nextLesson.lessonTitle
        : 'Bạn đã học trọn bộ Giai đoạn 0 & 5 Domain CCNA 200-301 v2.0!',
      ctaHref: withBase(stats.nextLesson ? `/lessons/${stats.nextLesson.lessonSlug}` : '/exam'),
      ctaLabel: !stats.nextLesson
        ? 'Làm đề thi thử 120 phút'
        : stats.totalDone === 0
          ? `Bắt đầu bài ${stats.nextLesson.code}`
          : `Học tiếp bài ${stats.nextLesson.code}`,
      secondaryHref: null,
      secondaryLabel: null,
    };
  }, [stats]);

  const startInlineRetry = () => {
    if (stats.pendingWrongIds.length === 0) return;
    setRetryQueueIds([...stats.pendingWrongIds]);
    setRetryPos(0);
    setRetryPicked([]);
    setRetrySubmitted(false);
    setRetryOpen(true);
  };

  const activeRetryQuestion = useMemo(() => {
    if (!retryOpen || !quizCatalog) return null;
    const qId = retryQueueIds[retryPos];
    if (!qId) return null;
    return quizCatalog.find((q) => q.id === qId) ?? null;
  }, [retryOpen, quizCatalog, retryQueueIds, retryPos]);

  const handleRetryOption = (q: QuizQuestion, optId: QuizOptionId) => {
    if (retrySubmitted) return;
    if (isMultiQuiz(q)) {
      setRetryPicked((prev) =>
        prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId]
      );
      return;
    }
    const nextPicked: QuizOptionId[] = [optId];
    setRetryPicked(nextPicked);
    setRetrySubmitted(true);
    const ok = isSelectionCorrect(q, nextPicked);
    setProgress(recordQuizResult(q.id, q.objectiveCode, ok));
  };

  const handleRetryMultiSubmit = (q: QuizQuestion) => {
    if (retrySubmitted || retryPicked.length === 0) return;
    setRetrySubmitted(true);
    const ok = isSelectionCorrect(q, retryPicked);
    setProgress(recordQuizResult(q.id, q.objectiveCode, ok));
  };

  const handleRetryNext = () => {
    if (retryPos + 1 < retryQueueIds.length) {
      setRetryPos((p) => p + 1);
      setRetryPicked([]);
      setRetrySubmitted(false);
    } else {
      setRetryOpen(false);
      setRetryPicked([]);
      setRetrySubmitted(false);
    }
  };

  const handleExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ccna-v2-backup-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'Đã xuất file backup tiến độ (.json).' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgressJson(String(reader.result || ''));
      if (res.ok) {
        setProgress(loadProgress());
        setStatusMsg({ type: 'ok', text: 'Đã khôi phục tiến độ thành công từ file JSON.' });
      } else {
        setStatusMsg({ type: 'err', text: res.error || 'Khôi phục thất bại.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!window.confirm('Xóa toàn bộ tiến độ lưu trên trình duyệt này? Hãy xuất backup trước nếu cần.')) {
      return;
    }
    setProgress(resetProgress());
    setRetryOpen(false);
    setStatusMsg({ type: 'ok', text: 'Đã đặt lại toàn bộ tiến độ về 0.' });
  };

  const visibleWeeks = showAllWeeks ? WEEKLY_ROADMAP : WEEKLY_ROADMAP.slice(0, 6);

  return (
    <div className="space-y-24 sm:space-y-28">
      {/* =================================================================
          SECTION 1: HERO (Exact pro.reactbits.dev step_57.png layout)
      ================================================================= */}
      <section className="relative flex min-h-[min(84svh,760px)] items-center justify-center overflow-hidden px-5 py-20 sm:px-8">
        <NetworkMeshHero />

        <div className="relative z-10 mx-auto max-w-5xl text-center space-y-6">
          <h1 className="rbp-animate-rise text-[26px] sm:text-[34px] md:text-[42px] lg:text-[48px] xl:text-[52px] font-semibold leading-[1.1] tracking-[-0.04em] text-ink">
            <span className="block">Làm chủ CCNA 200-301 v2.0</span>
            <span className="block sm:whitespace-nowrap">từ con số 0 đến không gì là không biết</span>
          </h1>

          <p className="rbp-animate-rise rbp-delay-1 mx-auto max-w-xl text-[16px] sm:text-[17px] leading-[1.55] text-muted">
            <strong className="font-medium text-ink">Bài học chuẩn 9 phần</strong>,{' '}
            <strong className="font-medium text-ink">Lab Packet Tracer &amp; Wireshark</strong> và{' '}
            <strong className="font-medium text-ink">công cụ luyện Subnetting / SM-2</strong> bám sát 100% đề cương chính thức Cisco 200-301 v2.0 (áp dụng 03/02/2027).
          </p>

          <div className="rbp-animate-rise rbp-delay-2 flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={withBase(stats.nextLesson ? `/lessons/${stats.nextLesson.lessonSlug}` : '/lessons')}
              className="rbp-btn-primary h-11 rounded-[10px] px-5 text-sm"
            >
              {!stats.nextLesson
                ? 'Xem lại toàn bộ bài học'
                : stats.totalDone === 0
                  ? `Bắt đầu học (Bài ${stats.nextLesson.code})`
                  : `Học tiếp bài ${stats.nextLesson.code}`}
            </a>
            <a
              href={withBase('/blueprint')}
              className="rbp-btn-secondary h-11 rounded-[10px] px-5 text-sm"
            >
              Xem Bản đồ Blueprint
            </a>
          </div>

          <p className="rbp-animate-rise rbp-delay-3 pt-1 text-xs sm:text-[13px] text-muted tabular-nums">
            Trọn bộ <strong className="font-medium text-ink">{stats.totalAuthored}/35</strong> bài (Giai đoạn 0 nền tảng 0.1–0.6 &amp; 5 Domain) ·{' '}
            <strong className="font-medium text-ink">{quizCount}</strong> trắc nghiệm ·{' '}
            <strong className="font-medium text-ink">{troubleshootCount}</strong> troubleshoot ·{' '}
            <strong className="font-medium text-ink">{flashcardIds.length}</strong> flashcard SM-2
          </p>

          <p className="hidden sm:block pt-1 font-mono text-[11px] text-muted/75">
            Mẹo: click hoặc giữ chuột để bắn mạch ASIC · chuột phải mở vòng lệnh · bôi đen chữ để giải mã CCNA
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 space-y-24 sm:space-y-28">
        {/* =================================================================
            SECTION 2: "35 Mục tiêu. Một lộ trình." — Stacked-Deck Shelves
        ================================================================= */}
        <section className="rbp-shell-lg">
          <div className="rbp-inner-lg p-6 sm:p-10 space-y-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <h2 className="text-[30px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink">
                  35 mục tiêu. Một lộ trình.
                </h2>
                <p className="text-[15px] text-muted">
                  Toàn bộ Giai đoạn 0 và 5 Domain chính thức của Cisco 200-301 v2.0, theo dõi tiến độ từng mục tiêu ngay trên trình duyệt.
                </p>
              </div>
              <a
                href={withBase('/blueprint')}
                className="rbp-btn-secondary h-10 shrink-0 rounded-[10px] px-4 text-sm w-fit"
              >
                Mở Bản đồ Blueprint <ChevronRight className="h-4 w-4 text-muted" />
              </a>
            </div>

            <div
              ref={rackRef}
              data-revealed={rackRevealed ? 'true' : 'false'}
              className="ccna-rack-grid grid gap-6 pt-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
            >
              {stats.domainStats.map(
                ({ domain, totalObjectives, authoredCount, completedCount, pct, accuracy }, rackIdx) => {
                  const preview = DOMAIN_MINI_PREVIEW[domain.id];
                  const isReady = authoredCount > 0;
                  const targetHref = withBase(
                    isReady ? `/lessons?domain=${domain.id}` : '/blueprint'
                  );
                  return (
                    <a
                      key={domain.id}
                      href={targetHref}
                      aria-label={`Mở danh sách bài học ${domain.code} ${domain.titleVi}`}
                      style={{ '--rack-i': rackIdx } as React.CSSProperties}
                      className="ccna-rack-card group flex flex-col justify-between gap-5"
                    >
                      {/* Stacked-Deck Top Silhouette Preview */}
                      <div className="rbp-deck-card" data-tilt-card="true">
                        <div className="relative h-32 overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-[var(--cli-bg)] p-3.5 flex flex-col justify-between transition-colors group-hover:border-[var(--hairline-strong)]">
                          <div
                            className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl opacity-30 transition-opacity group-hover:opacity-55"
                            style={{ backgroundColor: preview.accent }}
                          />
                          <div className="flex items-center justify-between">
                            <span data-cipher="true" className="font-mono text-[10px] font-semibold text-white/55">
                              {preview.badge}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                                isReady
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-white/[0.06] text-white/45'
                              }`}
                            >
                              {isReady ? 'Đã mở' : 'Chưa mở'}
                            </span>
                          </div>
                          <div className="space-y-1 font-mono text-[10.5px] leading-tight text-white/75">
                            {preview.lines.map((line, i) => (
                              <div key={i} className="truncate">
                                {line}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Stat Number + Domain Name + Progress Bar + Accuracy Micro-Bar */}
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[36px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                            {domain.weight > 0 ? `${domain.weight}%` : 'GĐ 0'}
                          </span>
                          <span className="font-mono text-xs text-muted tabular-nums">
                            {isReady ? `${completedCount}/${totalObjectives}` : `${totalObjectives} mục`}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-ink group-hover:text-[var(--accent-blue)] transition-colors line-clamp-1">
                            {domain.code} · {domain.titleVi.replace('Giai đoạn 0 – ', '')}
                          </div>
                          <div className="mt-0.5 text-xs text-muted line-clamp-1">
                            {domain.titleEn}
                          </div>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--control-bg)]">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: preview.accent,
                            }}
                          />
                        </div>

                        {accuracy.attempted > 0 && accuracy.percent !== null && (
                          <div className="space-y-1 pt-0.5">
                            <div className="flex items-center justify-between font-mono text-[10px] text-muted tabular-nums">
                              <span>Độ chính xác</span>
                              <span
                                className={
                                  accuracy.percent >= 80
                                    ? 'text-[var(--status-ok)]'
                                    : accuracy.percent >= 60
                                      ? 'text-[var(--status-warn)]'
                                      : 'text-[var(--status-err)]'
                                }
                              >
                                {accuracy.percent}% ({accuracy.correct}/{accuracy.attempted})
                              </span>
                            </div>
                            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--control-bg)]">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${accuracy.percent}%`,
                                  backgroundColor:
                                    accuracy.percent >= 80
                                      ? 'var(--status-ok)'
                                      : accuracy.percent >= 60
                                        ? 'var(--status-warn)'
                                        : 'var(--status-err)',
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </a>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 3: 3-COLUMN ACTION / QUEUE CARDS
        ================================================================= */}
        <section className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-[30px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink">
              Phiên học hôm nay
            </h2>
            <div className="inline-flex h-10 items-center rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1 text-xs font-medium">
              <span className="rounded-[8px] bg-[var(--control-hover)] px-3 py-1.5 text-ink">
                Đủ 5/5 Domain
              </span>
              <a href={withBase('/labs')} className="px-3 py-1.5 text-muted hover:text-ink transition-colors">
                Lab thực tế (Opt)
              </a>
              <a href={withBase('/exam')} className="px-3 py-1.5 text-muted hover:text-ink transition-colors">
                Thi thử 120p
              </a>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Card 1: Flashcards SM-2 */}
            <div className="rbp-shell rbp-shell-interactive">
              <div className="rbp-inner h-full p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--hairline)] bg-[var(--control-soft)] text-ink">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-[26px] font-medium leading-9 tracking-[-0.035em] text-ink">
                      Flashcard SM-2
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      Ôn lặp lại ngắt quãng cổng UDP/TCP, timer, chuẩn cáp và lệnh Cisco IOS.
                    </p>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[46px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                      {stats.dueFlashcardsCount}
                    </span>
                    <div className="text-right text-xs text-muted tabular-nums">
                      <div>/{flashcardIds.length} thẻ</div>
                      <div>đến hạn hôm nay</div>
                    </div>
                  </div>
                  <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-2.5 text-xs sm:text-[13px] text-muted">
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>Thuật toán SM-2 tự giãn lịch ôn</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>Phím tắt Space (lật) · 1–4 (đánh giá)</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>Gắn link quay lại bài học gốc</span>
                    </div>
                  </div>
                </div>
                <a
                  href={withBase('/flashcards')}
                  className="rbp-btn-secondary h-[52px] w-full rounded-[16px] text-sm"
                >
                  Ôn Flashcard <ChevronRight className="h-4 w-4 text-muted" />
                </a>
              </div>
            </div>

            {/* Card 2: Subnetting Trainer */}
            <div className="rbp-shell rbp-shell-interactive">
              <div className="rbp-inner h-full p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--hairline)] bg-[var(--control-soft)] text-ink">
                    <Target className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-[26px] font-medium leading-9 tracking-[-0.035em] text-ink">
                      Luyện Subnetting
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      Tạo đề IPv4 &amp; IPv6 ngẫu nhiên không giới hạn phục vụ mục tiêu 1.3 &amp; 1.4.
                    </p>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[46px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                      {stats.p.subnetStats.totalAnswered > 0 ? `${stats.subnetAcc}%` : '∞'}
                    </span>
                    <div className="text-right text-xs text-muted tabular-nums">
                      <div>{stats.p.subnetStats.totalCorrect}/{stats.p.subnetStats.totalAnswered} đúng</div>
                      <div>kỷ lục {stats.p.subnetStats.bestStreak} câu</div>
                    </div>
                  </div>
                  <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-2.5 text-xs sm:text-[13px] text-muted">
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>Network ID, Broadcast, Host, Mask ↔ CIDR</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>Rút gọn IPv6 RFC 5952 &amp; Modified EUI-64</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-muted shrink-0" />
                      <span>Lời giải từng bước theo Block Size</span>
                    </div>
                  </div>
                </div>
                <a
                  href={withBase('/subnetting')}
                  className="rbp-btn-secondary h-[52px] w-full rounded-[16px] text-sm"
                >
                  Mở máy luyện Subnet <ChevronRight className="h-4 w-4 text-muted" />
                </a>
              </div>
            </div>

            {/* Card 3: Smart "Hôm nay học gì" Featured Spotlight Card */}
            <div className="rbp-shell rbp-shell-interactive">
              <div className="rbp-inner relative h-full overflow-hidden p-6 sm:p-7 flex flex-col justify-between gap-6">
                <SpotlightMosaicCanvas />

                <div className="relative z-10 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-blue-400/30 bg-[var(--bg)]/90 text-[var(--accent-blue)]">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)]/90 px-3 py-1 text-xs font-medium text-[var(--accent-blue)]">
                      {spotlight.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[26px] font-medium leading-9 tracking-[-0.035em] text-ink">
                      {spotlight.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted line-clamp-2">
                      {spotlight.subtitle}
                    </p>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="text-[46px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                      {stats.totalDone}/{stats.totalAuthored}
                    </span>
                    <div className="text-right text-xs text-muted tabular-nums">
                      <div>{stats.p.completedLabs.length} lab đã làm</div>
                      <div>{stats.p.cliDrillsDone.length} CLI · {stats.p.troubleshootDone.length} T-shoot</div>
                    </div>
                  </div>

                  <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)]/95 p-4 space-y-2.5 text-xs sm:text-[13px] text-ink/90">
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />
                      <span>Cấu trúc 9 phần + sơ đồ SVG minh họa</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />
                      <span>Lab Packet Tracer / Wireshark từng bước</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />
                      <span>Bài troubleshoot &amp; điền lệnh Cisco CLI</span>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 space-y-2">
                  <a
                    href={spotlight.ctaHref}
                    className="rbp-btn-primary h-[52px] w-full rounded-[16px] text-sm"
                  >
                    {spotlight.ctaLabel} <ChevronRight className="h-4 w-4" />
                  </a>
                  {spotlight.secondaryHref && spotlight.secondaryLabel && (
                    <a
                      href={spotlight.secondaryHref}
                      className="block text-center text-xs font-medium text-muted hover:text-[var(--accent-blue)] transition-colors"
                    >
                      {spotlight.secondaryLabel}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 4: LIVE INTERFERENCE RIBBONS SHOWCASE + INLINE WRONG QUEUE
        ================================================================= */}
        <section className="grid gap-5 lg:grid-cols-12">
          {/* Left: Wrong-Answer Queue & Inline Retry Stepper (5 cols) */}
          <div className="lg:col-span-5 rbp-shell">
            <div className="rbp-inner h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-ink">
                      Câu hay làm sai &amp; Chẩn đoán nhanh
                    </span>
                    {stats.pendingWrongCount === 0 ? (
                      <span className="rounded-[6px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-ok)]">
                        0 câu sai
                      </span>
                    ) : (
                      <span className="rounded-[6px] border border-rose-500/35 bg-[var(--status-err-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-err)] tabular-nums">
                        {stats.pendingWrongCount} chưa sửa
                      </span>
                    )}
                  </div>
                  <FileWarning className="h-4 w-4 shrink-0 text-[var(--status-warn)]" />
                </div>

                {stats.pendingWrongCount === 0 && !retryOpen ? (
                  <div className="space-y-3">
                    <div className="rounded-[14px] border border-[var(--cli-border)] bg-[var(--cli-bg)] overflow-hidden">
                      <div className="flex items-center justify-between border-b border-[var(--cli-border)] bg-[var(--cli-header)] px-3 py-1.5">
                        <span className="flex items-center gap-1.5" aria-hidden="true">
                          <span className="h-2 w-2 rounded-full bg-[#ff5f56]" />
                          <span className="h-2 w-2 rounded-full bg-[#ffbd2e]" />
                          <span className="h-2 w-2 rounded-full bg-[#27c93f]" />
                        </span>
                        <span className="font-mono text-[10px] text-white/55">
                          Console — R1 (Cisco IOS 15.9)
                        </span>
                        <span className="w-6" />
                      </div>
                      <pre className="m-0 overflow-x-auto whitespace-pre p-3.5 font-mono text-[10px] leading-[1.6] text-[#e6edf3]">
                        <span className="text-[#93c5fd]">R1#</span>show ip dhcp binding{'\n'}
                        <span className="text-white/55">
                          IP address     Client-ID/         Lease expiration   Type
                        </span>{'\n'}
                        <span className="text-white/55">
                          {'               '}Hardware address
                        </span>{'\n'}
                        <span className="text-[#6ee7b7]">192.168.10.25</span>  0100.5056.a1b2.c3  Dec 19 2026 10:00  Automatic{'\n'}
                        <span className="text-[#93c5fd]">R1#</span>{' '}
                        <span className="inline-block h-3 w-1.5 align-middle bg-[#93c5fd] animate-pulse" />
                      </pre>
                    </div>
                    <p className="text-xs leading-relaxed text-muted">
                      Hiện chưa có câu nào làm sai chưa sửa. Khi bạn trả lời sai trong bài học hoặc đề thi thử, hệ thống sẽ gom danh sách tại đây và tự xóa ngay khi bạn làm đúng lại.
                    </p>
                  </div>
                ) : retryOpen && activeRetryQuestion ? (
                  /* Inline Interactive Wrong-Answer Retry Stepper */
                  (() => {
                    const q = activeRetryQuestion;
                    const multi = isMultiQuiz(q);
                    const expectedIds = getExpectedIds(q);
                    const expectedSet = new Set<QuizOptionId>(expectedIds);
                    const answeredOk = retrySubmitted && isSelectionCorrect(q, retryPicked);

                    return (
                      <div className="rounded-[14px] border border-[var(--hairline-strong)] bg-[var(--shell-bg)] p-3.5 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="text-[var(--accent-blue)] tabular-nums">
                            Câu {retryPos + 1}/{retryQueueIds.length} · Mục tiêu {q.objectiveCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRetryOpen(false)}
                            aria-label="Đóng ôn nhanh câu sai"
                            className="inline-flex items-center gap-1 text-muted hover:text-ink cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" /> Đóng
                          </button>
                        </div>

                        <p className="text-xs font-medium text-ink leading-relaxed">
                          {q.question}
                        </p>

                        {multi && (
                          <div className="font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
                            Chọn đúng {expectedIds.length} đáp án ({retryPicked.length}/{expectedIds.length})
                          </div>
                        )}

                        <div className="space-y-1.5">
                          {q.options.map((opt) => {
                            const selected = retryPicked.includes(opt.id);
                            const isCorrectOpt = expectedSet.has(opt.id);
                            let cls =
                              'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:border-[var(--hairline-strong)]';
                            if (!retrySubmitted && multi && selected) {
                              cls = 'border-blue-500/50 bg-[var(--accent-blue-soft)] text-ink';
                            } else if (retrySubmitted) {
                              if (isCorrectOpt) {
                                cls = 'border-emerald-500/45 bg-[var(--status-ok-soft)] text-ink';
                              } else if (selected && !isCorrectOpt) {
                                cls = 'border-rose-500/45 bg-[var(--status-err-soft)] text-ink';
                              } else {
                                cls = 'border-[var(--hairline)] bg-[var(--bg)]/60 text-muted';
                              }
                            }

                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={retrySubmitted}
                                onClick={() => handleRetryOption(q, opt.id)}
                                className={`w-full rounded-[10px] border px-3 py-2 text-left text-xs transition-colors ${
                                  retrySubmitted ? 'cursor-default' : 'cursor-pointer'
                                } ${cls}`}
                              >
                                <div className="flex items-start gap-2">
                                  {multi && (
                                    <span className="mt-0.5 shrink-0" aria-hidden="true">
                                      {selected ? (
                                        <CheckSquare className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                                      ) : (
                                        <Square className="h-3.5 w-3.5 text-muted" />
                                      )}
                                    </span>
                                  )}
                                  <span className="font-mono font-semibold text-muted shrink-0">
                                    {opt.id}.
                                  </span>
                                  <span className="flex-1">{opt.text}</span>
                                  {retrySubmitted && isCorrectOpt && (
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-ok)] mt-0.5" />
                                  )}
                                  {retrySubmitted && selected && !isCorrectOpt && (
                                    <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--status-err)] mt-0.5" />
                                  )}
                                </div>
                                {retrySubmitted && (isCorrectOpt || selected) && (
                                  <p className="mt-1.5 border-t border-[var(--hairline)] pt-1.5 text-[11px] leading-relaxed text-ink/85">
                                    {opt.explanation}
                                  </p>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {multi && !retrySubmitted && (
                          <button
                            type="button"
                            disabled={retryPicked.length !== expectedIds.length}
                            onClick={() => handleRetryMultiSubmit(q)}
                            className={`rbp-btn-primary h-8 w-full rounded-[9px] text-xs ${
                              retryPicked.length !== expectedIds.length
                                ? 'opacity-50 cursor-not-allowed'
                                : ''
                            }`}
                          >
                            Kiểm tra đáp án
                          </button>
                        )}

                        {retrySubmitted && (
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span
                              className={`text-[11px] font-medium ${
                                answeredOk
                                  ? 'text-[var(--status-ok)]'
                                  : 'text-[var(--status-err)]'
                              }`}
                            >
                              {answeredOk
                                ? 'Đã sửa đúng — đã xóa khỏi hàng đợi lỗi!'
                                : 'Chưa đúng — sẽ giữ lại để ôn tiếp.'}
                            </span>
                            <button
                              type="button"
                              onClick={handleRetryNext}
                              className="rbp-btn-primary h-8 rounded-[9px] px-3 text-xs shrink-0"
                            >
                              {retryPos + 1 < retryQueueIds.length ? 'Câu tiếp →' : 'Hoàn tất'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!quizCatalog}
                        onClick={startInlineRetry}
                        className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs flex-1"
                      >
                        Ôn nhanh {stats.pendingWrongCount} câu sai chưa sửa ngay tại đây
                      </button>
                      <a
                        href={withBase('/exam?mode=retry')}
                        aria-label="Mở chế độ đề thi ôn lại câu làm sai"
                        className="rbp-btn-secondary h-9 rounded-[10px] px-3 text-xs shrink-0"
                      >
                        Đề ôn lỗi ↗
                      </a>
                    </div>

                    {!quizCatalog ? (
                      <p className="text-xs text-muted">Đang tải danh sách câu sai…</p>
                    ) : (
                      <div className="space-y-2">
                        {stats.weakQuestions.slice(0, 5).map(({ attempt, question }) => (
                          <a
                            key={attempt.questionId}
                            href={withBase(`/lessons/${question.lessonSlug}#bai-tap`)}
                            className="block rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3 transition-colors hover:border-[var(--hairline-strong)]"
                          >
                            <div className="flex items-center justify-between font-mono text-[11px]">
                              <span className="text-[var(--accent-blue)]">
                                Mục tiêu {attempt.objectiveCode}
                              </span>
                              <span className="text-[var(--status-err)] tabular-nums">
                                Sai {attempt.wrongCount} lần
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-medium text-ink line-clamp-2">
                              {question.question}
                            </p>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-4 text-xs text-muted">
                <span className="flex items-center gap-1.5 font-mono">
                  <Terminal className="h-3.5 w-3.5" /> 3 nguồn chuẩn: Cisco · RFC · IEEE
                </span>
                <a href={withBase('/lessons')} className="text-ink hover:text-[var(--accent-blue)]">
                  Tất cả bài học →
                </a>
              </div>
            </div>
          </div>

          {/* Right: Live InterferenceRibbons Backdrop + Inspector Panel (7 cols) */}
          <div className="lg:col-span-7 rbp-shell">
            <div className="rbp-inner relative h-full min-h-[300px] overflow-hidden p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#0A0A0A]">
              <div className="absolute inset-0 opacity-95">
                <InterferenceRibbons colorA="#285CFF" colorB="#66C9FF" speed={ribbonSpeed} />
              </div>

              <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-md space-y-2">
                  <h3 className="text-[24px] sm:text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-white">
                    Chẩn đoán chính xác,
                    <br />
                    đọc lệnh thành phản xạ
                  </h3>
                  <p className="text-sm leading-relaxed text-white/65">
                    Đề CCNA 200-301 v2.0 nhấn mạnh kỹ năng Troubleshooting — đọc output lệnh <code className="text-sky-300">show</code>, bắt gói Wireshark và kiểm thử trên cả Windows/macOS/Linux.
                  </p>
                </div>

                {/* Floating mini inspector widget */}
                <div className="w-full sm:w-56 rounded-[14px] border border-white/10 bg-[#0A0A0A]/85 p-3.5 backdrop-blur-md space-y-3 text-xs">
                  <div className="flex items-center justify-between text-white/90 font-medium">
                    <span>Signal Inspector</span>
                    <span className="font-mono text-[10px] text-sky-300">60fps</span>
                  </div>
                  <div className="flex items-center justify-between text-white/55 font-mono text-[11px]">
                    <span>Wave speed</span>
                    <span className="tabular-nums text-white">{ribbonSpeed.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.4"
                    step="0.05"
                    value={ribbonSpeed}
                    onChange={(e) => setRibbonSpeed(Number(e.target.value))}
                    aria-label="Tốc độ sóng nền"
                    className="w-full accent-[#3B82F6] cursor-pointer"
                  />
                  <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-white/55">
                    <span>Offline DB</span>
                    <span className="text-emerald-400">READY</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap gap-2.5">
                <a
                  href={withBase('/exam')}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-white px-4 text-xs sm:text-sm font-medium text-[#0A0A0A] transition-opacity hover:opacity-90"
                >
                  Thi thử 120 phút (5 Domain) <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={withBase('/troubleshoot')}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-white/[0.14]"
                >
                  Hub Tìm lỗi 6 tầng
                </a>
                <a
                  href={withBase('/labs')}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-white/[0.14]"
                >
                  Bài thực hành thực tế (Optional)
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 5: 3-COLUMN SETUP BENTO
        ================================================================= */}
        <SetupBento />

        {/* =================================================================
            SECTION 6: COMPARE / QUICK JUMP STRIP + NEW TOOLS STRIP
        ================================================================= */}
        <section className="rbp-shell space-y-1.5">
          <div className="grid gap-1.5 md:grid-cols-3">
            <a
              href={withBase('/labs')}
              className="rbp-inner p-5 transition-colors hover:bg-[var(--control-soft)]"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-ink">Phòng Lab đấu dây &amp; Dự án</span>
                <span className="rounded-[6px] border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-blue)]">
                  18 Lab đấu dây · 15 Dự án
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                Nối cáp Straight/Cross/Fiber/Console kiểu Packet Tracer ngay trên web, kiểm tra đèn xanh/đỏ, Ping xuyên VLAN/OSPF/HSRP/NAT/ACL &amp; 15 dự án thực chiến.
              </p>
            </a>

            <a
              href={withBase('/exam')}
              className="rbp-inner p-5 transition-colors hover:bg-[var(--control-soft)]"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-ink">Đề thi thử 120 phút</span>
                <span className="rounded-[6px] border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--status-ok)]">
                  Đủ 5 Domain
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                60 câu chia đúng 25% / 25% / 20% / 20% / 10%, đồng hồ đếm ngược và bảng chấm điểm từng Domain.
              </p>
            </a>

            <a
              href={withBase('/blueprint')}
              className="flex items-center justify-center gap-2 rounded-[18px] px-5 py-5 text-sm font-medium text-ink transition-colors hover:bg-[var(--control-bg)]"
            >
              Đối chiếu toàn bộ 29 mục tiêu v2.0 <ArrowRight className="h-4 w-4 text-muted" />
            </a>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href={withBase('/placement')}
              className="rbp-inner flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--control-soft)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ClipboardCheck className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink truncate">Đánh giá đầu vào</div>
                  <div className="text-[11px] text-muted truncate">12 câu xác định điểm bắt đầu</div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
            </a>

            <a
              href={withBase('/roadmap')}
              className="rbp-inner flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--control-soft)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Calendar className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink truncate">Lộ trình tùy biến</div>
                  <div className="text-[11px] text-muted truncate">Tự chia lịch theo ngày thi</div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
            </a>

            <a
              href={withBase('/troubleshoot')}
              className="rbp-inner flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--control-soft)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[var(--status-warn)]" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink truncate">Hub Tìm lỗi 6 tầng</div>
                  <div className="text-[11px] text-muted truncate">Luyện đọc output từ L1 → NetOps</div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
            </a>

            <a
              href={withBase('/cheat-sheet')}
              className="rbp-inner flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--control-soft)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink truncate">Cheat Sheet CLI (A4)</div>
                  <div className="text-[11px] text-muted truncate">Bảng lệnh IOS, Subnet &amp; Port</div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
            </a>
          </div>
        </section>

        {/* =================================================================
            SECTION 7: ASYMMETRIC ROADMAP ACCORDION + BACKUP CONTROLS
        ================================================================= */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Heading + Custom Roadmap CTA + 2 Dark Action Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2 className="text-[30px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink">
                Lộ trình 14 tuần &amp; Sao lưu cục bộ
              </h2>
              <p className="text-[15px] leading-relaxed text-muted">
                Dành 8–10 giờ/tuần (~1,5 giờ mỗi ngày). Toàn bộ tiến độ, ghi chú và lịch SM-2 nằm trong <code className="font-mono text-xs text-ink">localStorage</code> — xuất file JSON định kỳ để mang sang máy khác.
              </p>
              <div className="pt-1">
                <a
                  href={withBase('/roadmap')}
                  className="rbp-btn-primary h-10 rounded-[10px] px-4 text-xs sm:text-sm"
                >
                  Mở bộ tạo lộ trình tùy biến →
                </a>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="group flex w-full items-center justify-between gap-3 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 text-left transition-colors hover:bg-[var(--shell-hover)] cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] text-ink">
                    <Download className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-ink">Xuất file backup tiến độ (.json)</div>
                    <div className="text-xs text-muted">Lưu tiến độ bài học, ghi chú, SM-2 &amp; thống kê lỗi</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="group flex w-full items-center justify-between gap-3 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 text-left transition-colors hover:bg-[var(--shell-hover)] cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] text-ink">
                    <Upload className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-ink">Nhập file khôi phục backup</div>
                    <div className="text-xs text-muted">Đồng bộ lại dữ liệu học tập từ file đã xuất</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-[var(--status-err)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Đặt lại toàn bộ tiến độ về 0
                </button>
                {statusMsg && (
                  <span
                    className={`text-xs font-medium ${
                      statusMsg.type === 'ok' ? 'text-[var(--status-ok)]' : 'text-[var(--status-err)]'
                    }`}
                  >
                    {statusMsg.text}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Hairline Accordion for 14-Week Roadmap */}
          <div className="lg:col-span-7 space-y-3">
            <div className="rbp-shell">
              <div className="rbp-inner divide-y divide-[var(--hairline)] overflow-hidden">
                {visibleWeeks.map((item) => {
                  const isOpen = openWeek === item.week;
                  const objs = item.objectives
                    .map((c) => BLUEPRINT_OBJECTIVES.find((o) => o.code === c))
                    .filter(Boolean);
                  const doneInWeek = objs.filter(
                    (o) => o?.lessonSlug && stats.p.completedLessons.includes(o.lessonSlug)
                  ).length;

                  return (
                    <div key={item.week}>
                      <button
                        type="button"
                        onClick={() => setOpenWeek(isOpen ? -1 : item.week)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--control-soft)] cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                            Tuần {String(item.week).padStart(2, '0')}
                          </span>
                          <span className="truncate text-sm sm:text-[15px] font-medium text-ink">
                            {item.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="hidden sm:inline font-mono text-xs text-muted tabular-nums">
                            ~{item.hoursEstimate}h · {doneInWeek}/{objs.length}
                          </span>
                          {isOpen ? (
                            <Minus className="h-4 w-4 text-muted" />
                          ) : (
                            <Plus className="h-4 w-4 text-muted" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 space-y-3">
                          <p className="text-sm leading-relaxed text-muted">{item.focus}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.objectives.map((code) => {
                              const obj = BLUEPRINT_OBJECTIVES.find((o) => o.code === code);
                              const completed =
                                obj?.lessonSlug &&
                                stats.p.completedLessons.includes(obj.lessonSlug);
                              if (obj?.lessonSlug) {
                                return (
                                  <a
                                    key={code}
                                    href={withBase(`/lessons/${obj.lessonSlug}`)}
                                    className={`inline-flex items-center gap-1 rounded-[7px] border px-2.5 py-1 font-mono text-xs transition-colors ${
                                      completed
                                        ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--status-ok)]'
                                        : 'border-[var(--hairline)] bg-[var(--control-bg)] text-ink hover:border-[var(--hairline-strong)]'
                                    }`}
                                  >
                                    {code} · {obj.lessonTitle.slice(0, 26)}…
                                  </a>
                                );
                              }
                              return (
                                <span
                                  key={code}
                                  className="rounded-[7px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2.5 py-1 font-mono text-xs text-muted"
                                >
                                  {code} (Bước 3)
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAllWeeks((v) => !v)}
              className="rbp-btn-secondary h-9 w-full rounded-[12px] text-xs"
            >
              {showAllWeeks
                ? 'Thu gọn về 6 tuần đầu (Giai đoạn 0 & Domain 1)'
                : `Xem đầy đủ cả ${WEEKLY_ROADMAP.length} tuần lộ trình (đến ngày thi)`}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
