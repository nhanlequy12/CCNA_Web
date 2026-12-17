import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  FlaskConical,
  HelpCircle,
  Layers,
  StickyNote,
} from 'lucide-react';
import { loadProgress, toggleLessonComplete } from '@/lib/storage';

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
  practiceCount: number;
  flashcardCount: number;
}

export default function LessonModeBar({
  lessonSlug,
  practiceCount,
  flashcardCount,
}: Props) {
  const [activeTab, setActiveTab] = useState<LessonTab>('theory');
  const [lessonDone, setLessonDone] = useState(false);
  const [hasNote, setHasNote] = useState(false);

  useEffect(() => {
    const syncProgress = () => {
      const p = loadProgress();
      setLessonDone(p.completedLessons.includes(lessonSlug));
      setHasNote(Boolean((p.notes[lessonSlug] ?? '').trim()));
    };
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

  const onToggleDone = () => {
    const next = toggleLessonComplete(lessonSlug);
    setLessonDone(next.completedLessons.includes(lessonSlug));
  };

  const tabs: {
    id: LessonTab;
    label: string;
    icon: typeof BookOpen;
    badge?: number | string;
    dot?: boolean;
  }[] = [
    { id: 'theory', label: 'Lý thuyết', icon: BookOpen },
    { id: 'lab', label: 'Lab & Lỗi', icon: FlaskConical },
    { id: 'practice', label: 'Bài tập', icon: HelpCircle, badge: practiceCount > 0 ? practiceCount : undefined },
    { id: 'flashcards', label: 'Flashcard', icon: Layers, badge: flashcardCount > 0 ? flashcardCount : undefined },
    { id: 'notes', label: 'Ghi chú', icon: StickyNote, dot: hasNote },
  ];

  return (
    <div className="sticky top-[105px] z-30 -mx-6 sm:-mx-10 lg:-mx-12 border-b border-[var(--hairline)] bg-[var(--bg)]/95 px-6 sm:px-10 lg:px-12 py-3 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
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
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleDone}
          className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
            lessonDone
              ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
              : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted hover:text-ink hover:border-[var(--hairline-strong)]'
          }`}
        >
          {lessonDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
          <span>{lessonDone ? 'Đã xong bài' : 'Đánh dấu xong'}</span>
        </button>
      </div>
    </div>
  );
}
