import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Download,
  Flag,
  FlaskConical,
  HelpCircle,
  Layers,
  ListTree,
  StickyNote,
  Upload,
  X,
} from 'lucide-react';
import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  isNewV2Objective,
  type DomainId,
} from '@/data/blueprint';
import {
  createEmptyProgress,
  downloadProgressBackup,
  getLessonMastery,
  importProgressFile,
  loadProgress,
  toggleLessonComplete,
  toggleNeedsReview,
  type LessonStatus,
  type StudyProgressState,
} from '@/lib/storage';
import type { LessonExerciseIds } from '@/data/exerciseTypes';
import { withBase } from '@/lib/url';

export type LessonTab = 'theory' | 'lab' | 'practice' | 'flashcards' | 'notes';
export const LESSON_TAB_EVENT = 'ccna-lesson-tab';

export function switchLessonTab(tab: LessonTab, scrollToTop = false) {
  if (typeof document !== 'undefined') {
    const article = document.getElementById('lesson-article');
    if (article) {
      article.dataset.lessonTab = tab;
      if (scrollToTop) {
        const y = article.getBoundingClientRect().top + window.scrollY - 120;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<LessonTab>(LESSON_TAB_EVENT, { detail: tab }));
  }
}

interface Props {
  lessonSlug: string;
  objectiveCode?: string;
  practiceCount: number;
  flashcardCount: number;
  /** All lessons, not just this one: the drawer shows every lesson's status. */
  lessonExerciseIds: Record<string, LessonExerciseIds>;
}

const STATUS_DOT: Record<LessonStatus, { dot: string; label: string }> = {
  done: { dot: 'bg-[var(--status-ok)]', label: 'Đã học' },
  'in-progress': { dot: 'bg-[var(--accent-blue)]', label: 'Đang học' },
  review: { dot: 'bg-[var(--status-warn)]', label: 'Ôn lại' },
  unstarted: { dot: 'bg-[var(--fg-subtle)]/40', label: 'Chưa học' },
};

export default function LessonModeBar({
  lessonSlug,
  objectiveCode,
  practiceCount,
  flashcardCount,
  lessonExerciseIds,
}: Props) {
  const [activeTab, setActiveTab] = useState<LessonTab>('theory');
  const [progress, setProgress] = useState<StudyProgressState>(() => createEmptyProgress());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [backupMsg, setBackupMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const currentObj = useMemo(
    () => BLUEPRINT_OBJECTIVES.find((o) => o.lessonSlug === lessonSlug),
    [lessonSlug]
  );
  const resolvedCode = objectiveCode ?? currentObj?.code ?? '';

  const [expandedDomains, setExpandedDomains] = useState<Record<DomainId, boolean>>(() => {
    const initial: Record<DomainId, boolean> = {
      'stage-0': false,
      'domain-1': false,
      'domain-2': false,
      'domain-3': false,
      'domain-4': false,
      'domain-5': false,
    };
    initial[currentObj?.domainId ?? 'stage-0'] = true;
    return initial;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (currentObj?.domainId) {
      setExpandedDomains((prev) => ({ ...prev, [currentObj.domainId]: true }));
    }
  }, [currentObj?.domainId]);

  useEffect(() => {
    const syncProgress = () => setProgress(loadProgress());
    syncProgress();
    window.addEventListener('ccna-progress-updated', syncProgress);

    const onTabChange = (e: Event) => {
      const next = (e as CustomEvent<LessonTab>).detail;
      if (next) setActiveTab(next);
    };
    window.addEventListener(LESSON_TAB_EVENT, onTabChange);

    // Honor deep links like #bai-tap, #flashcard, #lab
    const hash = window.location.hash.toLowerCase();
    if (hash === '#bai-tap') {
      switchLessonTab('practice', false);
    } else if (hash === '#flashcard' || hash === '#flashcards') {
      switchLessonTab('flashcards', false);
    } else if (hash === '#lab') {
      switchLessonTab('lab', false);
    }

    return () => {
      window.removeEventListener('ccna-progress-updated', syncProgress);
      window.removeEventListener(LESSON_TAB_EVENT, onTabChange);
    };
  }, [lessonSlug]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const lessonDone = progress.completedLessons.includes(lessonSlug);
  const isFlaggedReview = progress.needsReviewLessons.includes(lessonSlug);
  const hasNote = Boolean((progress.notes[lessonSlug] ?? '').trim());
  const masteryOf = (slug: string, code: string) => {
    const ids = lessonExerciseIds[slug];
    return getLessonMastery(progress, slug, code, ids?.quizIds, ids?.tsIds, ids?.cliIds);
  };
  const mastery = useMemo(
    () => masteryOf(lessonSlug, resolvedCode),
    [progress, lessonSlug, resolvedCode, lessonExerciseIds]
  );

  const totalAuthored = useMemo(
    () => BLUEPRINT_OBJECTIVES.filter((o) => o.lessonSlug !== null).length,
    []
  );
  const totalDone = progress.completedLessons.length;
  const overallPct =
    totalAuthored === 0 ? 0 : Math.min(100, Math.round((totalDone / totalAuthored) * 100));

  const onToggleDone = () => {
    setProgress(toggleLessonComplete(lessonSlug));
  };

  const onToggleReview = () => {
    setProgress(toggleNeedsReview(lessonSlug));
  };

  const handleExport = () => {
    downloadProgressBackup();
    setBackupMsg({ type: 'ok', text: 'Đã tải file backup (.json).' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const res = await importProgressFile(file);
    if (!res) return;
    if (res.ok) {
      setProgress(loadProgress());
      setBackupMsg({ type: 'ok', text: 'Đã khôi phục tiến độ thành công.' });
    } else {
      setBackupMsg({ type: 'err', text: res.error || 'Import thất bại.' });
    }
  };

  const practiceDotClass =
    mastery.practice === 'pass'
      ? 'bg-[var(--status-ok)]'
      : mastery.practice === 'review'
        ? 'bg-[var(--status-warn)]'
        : mastery.practice === 'partial'
          ? 'bg-[var(--accent-blue)]'
          : 'bg-[var(--fg-subtle)]/40';

  const tabs: {
    id: LessonTab;
    label: string;
    icon: typeof BookOpen;
    badge?: number | string;
    dot?: boolean;
  }[] = [
    { id: 'theory', label: 'Lý thuyết', icon: BookOpen },
    { id: 'lab', label: 'Lab & Lỗi', icon: FlaskConical },
    {
      id: 'practice',
      label: 'Bài tập',
      icon: HelpCircle,
      badge: practiceCount > 0 ? practiceCount : undefined,
    },
    {
      id: 'flashcards',
      label: 'Flashcard',
      icon: Layers,
      badge: flashcardCount > 0 ? flashcardCount : undefined,
    },
    { id: 'notes', label: 'Ghi chú', icon: StickyNote, dot: hasNote },
  ];

  const drawerPortal =
    drawerOpen && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[115] flex justify-start bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Mục lục 35 bài học CCNA"
          >
            <div
              className="flex h-full w-full max-w-md flex-col border-r border-[var(--hairline-strong)] bg-[var(--bg)] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="shrink-0 border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-5 py-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListTree className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-ink">Mục lục 35 bài học CCNA</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-xs font-semibold text-ink tabular-nums">
                      {totalDone}/{totalAuthored}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Đóng mục lục 35 bài học"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--control-bg)]">
                  <div
                    className="h-full rounded-full bg-[var(--status-ok)] transition-all duration-300"
                    style={{ width: `${overallPct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
                  {(Object.keys(STATUS_DOT) as LessonStatus[]).map((st) => (
                    <span key={st} className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${STATUS_DOT[st].dot}`}
                        aria-hidden="true"
                      />
                      {STATUS_DOT[st].label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Drawer Scrollable Accordions */}
              <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-[var(--hairline)]">
                {DOMAINS.map((domain) => {
                  const objs = BLUEPRINT_OBJECTIVES.filter(
                    (o) => o.domainId === domain.id && o.lessonSlug !== null
                  );
                  const doneInDomain = objs.filter(
                    (o) => o.lessonSlug && progress.completedLessons.includes(o.lessonSlug)
                  ).length;
                  const isOpen = Boolean(expandedDomains[domain.id]);

                  return (
                    <div key={domain.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDomains((prev) => ({
                            ...prev,
                            [domain.id]: !prev[domain.id],
                          }))
                        }
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left transition-colors hover:bg-[var(--control-soft)] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                              {domain.code}
                            </span>
                            <span className="truncate text-xs font-semibold text-ink">
                              {domain.titleVi.replace('Giai đoạn 0 – ', '')}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[11px] text-muted tabular-nums">
                            {doneInDomain}/{objs.length}
                          </span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 text-muted transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <ul className="space-y-1 px-3 pb-3">
                          {objs.map((obj) => {
                            const slug = obj.lessonSlug!;
                            const isCurrent = slug === lessonSlug;
                            const st = masteryOf(slug, obj.code).status;
                            const stMeta = STATUS_DOT[st];
                            const isNewV2 = isNewV2Objective(obj.code);
                            return (
                              <li key={obj.code}>
                                <a
                                  href={withBase(`/lessons/${slug}`)}
                                  aria-current={isCurrent ? 'page' : undefined}
                                  aria-label={`Bài ${obj.code}: ${obj.lessonTitle} (${stMeta.label})`}
                                  onClick={() => setDrawerOpen(false)}
                                  className={`flex items-start gap-2.5 rounded-[10px] border px-3 py-2 text-xs transition-colors ${
                                    isCurrent
                                      ? 'border-blue-500/45 bg-[var(--accent-blue-soft)] text-ink font-medium'
                                      : 'border-transparent hover:bg-[var(--control-soft)] text-ink/90'
                                  }`}
                                >
                                  <span
                                    title={stMeta.label}
                                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${stMeta.dot}`}
                                    aria-hidden="true"
                                  />
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                                        {obj.code}
                                      </span>
                                      {isNewV2 && (
                                        <span className="rounded bg-[var(--accent-blue-soft)] border border-blue-500/30 px-1 py-px font-mono text-[9px] font-semibold text-[var(--accent-blue)]">
                                          Mới v2.0
                                        </span>
                                      )}
                                      {isCurrent && (
                                        <span className="rounded bg-[var(--fg)] px-1.5 py-px text-[9px] font-medium text-[var(--bg)]">
                                          Đang học
                                        </span>
                                      )}
                                    </div>
                                    <div className="line-clamp-2 leading-snug">{obj.lessonTitle}</div>
                                  </div>
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Drawer Bottom: Backup & Restore (M06) */}
              <div className="shrink-0 border-t border-[var(--hairline)] bg-[var(--shell-bg)] px-5 py-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-medium text-muted">
                  <span>Tiến độ &amp; Sao lưu</span>
                  <span className="font-mono tabular-nums">{overallPct}%</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="rbp-btn-secondary h-8 rounded-[9px] px-2.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="rbp-btn-secondary h-8 rounded-[9px] px-2.5 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" /> Import JSON
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>
                {backupMsg && (
                  <p
                    className={`text-[11px] font-medium ${
                      backupMsg.type === 'ok'
                        ? 'text-[var(--status-ok)]'
                        : 'text-[var(--status-err)]'
                    }`}
                  >
                    {backupMsg.text}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div className="sticky top-[105px] z-30 -mx-6 sm:-mx-10 lg:-mx-12 border-b border-[var(--hairline)] bg-[var(--bg)]/95 px-6 sm:px-10 lg:px-12 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-label="Mở mục lục 35 bài học CCNA"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 text-xs font-medium text-ink transition-colors hover:border-[var(--hairline-strong)] hover:bg-[var(--control-hover)] cursor-pointer"
            >
              <ListTree className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />
              <span>Mục lục 35 bài</span>
            </button>

            <div
              role="tablist"
              aria-label="Chế độ học bài"
              className="flex flex-wrap items-center gap-1.5"
            >
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchLessonTab(t.id, true)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
                        : 'border-[var(--hairline)] bg-[var(--control-soft)] text-ink hover:bg-[var(--control-hover)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.label}</span>
                    {t.badge !== undefined && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                          active
                            ? 'bg-[var(--bg)]/20 text-[var(--bg)]'
                            : 'bg-[var(--bg)] text-muted border border-[var(--hairline)]'
                        }`}
                      >
                        {t.badge}
                      </span>
                    )}
                    {t.dot && !active && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Part Mastery Pill (Lý thuyết · Lab · Bài tập) */}
            <div
              title={`Trạng thái bài ${resolvedCode}: Lý thuyết (${mastery.theory ? 'Xong' : 'Chưa'}) · Lab (${mastery.lab ? 'Xong' : 'Chưa'}) · Bài tập (${mastery.practice})`}
              className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 text-[11px] font-medium text-muted"
            >
              <span className="inline-flex items-center gap-1">
                <span
                  className={`h-2 w-2 rounded-full ${
                    mastery.theory ? 'bg-[var(--status-ok)]' : 'bg-[var(--fg-subtle)]/40'
                  }`}
                  aria-hidden="true"
                />
                <span className={mastery.theory ? 'text-ink' : ''}>Lý thuyết</span>
              </span>
              <span className="text-[var(--hairline-strong)]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className={`h-2 w-2 rounded-full ${
                    mastery.lab ? 'bg-[var(--status-ok)]' : 'bg-[var(--fg-subtle)]/40'
                  }`}
                  aria-hidden="true"
                />
                <span className={mastery.lab ? 'text-ink' : ''}>Lab</span>
              </span>
              <span className="text-[var(--hairline-strong)]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <span className={`h-2 w-2 rounded-full ${practiceDotClass}`} aria-hidden="true" />
                <span className={mastery.practice !== 'none' ? 'text-ink' : ''}>Bài tập</span>
              </span>
            </div>

            {/* Soft Ôn lại Flag Button */}
            <button
              type="button"
              onClick={onToggleReview}
              aria-pressed={isFlaggedReview}
              aria-label={
                isFlaggedReview
                  ? 'Bỏ gắn cờ cần ôn lại cho bài học này'
                  : 'Gắn cờ cần ôn lại cho bài học này'
              }
              className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                isFlaggedReview
                  ? 'border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                  : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted hover:text-ink hover:border-[var(--hairline-strong)]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{isFlaggedReview ? 'Cần ôn lại' : 'Ôn lại'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleDone}
              aria-pressed={lessonDone}
              className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
                lessonDone
                  ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                  : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted hover:text-ink hover:border-[var(--hairline-strong)]'
              }`}
            >
              {lessonDone ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Circle className="h-3.5 w-3.5" />
              )}
              <span>{lessonDone ? 'Đã xong bài' : 'Đánh dấu xong'}</span>
            </button>
          </div>
        </div>
      </div>

      {drawerPortal}
    </>
  );
}
