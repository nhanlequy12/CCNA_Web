import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cable,
  CheckCircle2,
  Circle,
  FlaskConical,
  HelpCircle,
  Layers,
  StickyNote,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import type {
  CliDrill,
  FlashcardItem,
  QuizQuestion,
  TroubleshootCase,
} from '@/data/exercises';
import CiscoCliBlock from './CiscoCliBlock';
import {
  LESSON_TAB_EVENT,
  switchLessonTab,
  type LessonTab,
} from './LessonModeBar';
import { withBase } from '@/lib/url';
import {
  loadProgress,
  markCliDrillDone,
  markTroubleshootDone,
  recordQuizResult,
  saveLessonNote,
  toggleLabComplete,
  toggleLessonComplete,
} from '@/lib/storage';

interface Props {
  lessonSlug: string;
  objectiveCode: string;
  quizzes: QuizQuestion[];
  troubleshoot: TroubleshootCase[];
  cliDrills: CliDrill[];
  flashcards: FlashcardItem[];
}

type PracticeSubTab = 'quiz' | 'troubleshoot' | 'cli';

function normalizeCliLine(line: string): string {
  return line
    .trim()
    .replace(/^[A-Za-z0-9._-]+(?:\([a-zA-Z0-9-]+\))?[#>]\s*/, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export default function LessonPracticePanel({
  lessonSlug,
  objectiveCode,
  quizzes,
  troubleshoot,
  cliDrills,
  flashcards,
}: Props) {
  const [activeTab, setActiveTab] = useState<LessonTab>('theory');
  const [subTab, setSubTab] = useState<PracticeSubTab>('quiz');
  const [lessonDone, setLessonDone] = useState(false);
  const [labDone, setLabDone] = useState(false);
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const [selectedOpts, setSelectedOpts] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [tsHint, setTsHint] = useState<Record<string, boolean>>({});
  const [tsRevealed, setTsRevealed] = useState<Record<string, boolean>>({});
  const [tsUserGuess, setTsUserGuess] = useState<Record<string, string>>({});
  const [cliInputs, setCliInputs] = useState<Record<string, string>>({});
  const [cliResults, setCliResults] = useState<
    Record<string, { passed: boolean; matched: number; total: number; showAnswer: boolean }>
  >({});
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  const totalPractice = quizzes.length + troubleshoot.length + cliDrills.length;

  useEffect(() => {
    const syncProgress = () => {
      const p = loadProgress();
      setLessonDone(p.completedLessons.includes(lessonSlug));
      setLabDone(p.completedLabs.includes(lessonSlug));
      setNote(p.notes[lessonSlug] ?? '');
    };
    syncProgress();
    window.addEventListener('ccna-progress-updated', syncProgress);

    const onTabChange = (e: Event) => {
      const next = (e as CustomEvent<LessonTab>).detail;
      if (next) setActiveTab(next);
    };
    window.addEventListener(LESSON_TAB_EVENT, onTabChange);

    // Sync initial tab from article dataset or hash
    const article = document.getElementById('lesson-article');
    const dsTab = article?.dataset.lessonTab as LessonTab | undefined;
    if (dsTab) setActiveTab(dsTab);

    return () => {
      window.removeEventListener('ccna-progress-updated', syncProgress);
      window.removeEventListener(LESSON_TAB_EVENT, onTabChange);
    };
  }, [lessonSlug]);

  useEffect(() => {
    if (quizzes.length > 0) setSubTab('quiz');
    else if (troubleshoot.length > 0) setSubTab('troubleshoot');
    else if (cliDrills.length > 0) setSubTab('cli');
  }, [lessonSlug, quizzes.length, troubleshoot.length, cliDrills.length]);

  const onToggleLesson = () => {
    const next = toggleLessonComplete(lessonSlug);
    setLessonDone(next.completedLessons.includes(lessonSlug));
  };

  const onToggleLab = () => {
    const next = toggleLabComplete(lessonSlug);
    setLabDone(next.completedLabs.includes(lessonSlug));
  };

  const onSaveNote = () => {
    saveLessonNote(lessonSlug, note);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1600);
  };

  const onSelectQuiz = (q: QuizQuestion, optId: 'A' | 'B' | 'C' | 'D') => {
    if (selectedOpts[q.id]) return;
    setSelectedOpts((prev) => ({ ...prev, [q.id]: optId }));
    recordQuizResult(q.id, objectiveCode, optId === q.correctId);
  };

  const onRetryQuiz = (qId: string) => {
    setSelectedOpts((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const onCheckCli = (drill: CliDrill) => {
    const rawLines = (cliInputs[drill.id] ?? '')
      .split('\n')
      .map(normalizeCliLine)
      .filter(Boolean);

    let matched = 0;
    drill.expectedLines.forEach((expected) => {
      const normExp = normalizeCliLine(expected);
      const aliases = (drill.acceptableAliases?.[expected] ?? []).map(normalizeCliLine);
      const validSet = new Set([normExp, ...aliases]);
      if (rawLines.some((userLine) => validSet.has(userLine))) {
        matched += 1;
      }
    });

    const passed = matched === drill.expectedLines.length;
    if (passed) markCliDrillDone(drill.id);
    setCliResults((prev) => ({
      ...prev,
      [drill.id]: {
        passed,
        matched,
        total: drill.expectedLines.length,
        showAnswer: true,
      },
    }));
  };

  /* -------------------------------------------------------------
     MODE 1: THEORY FOOTER — Compact Next-Step Action Buttons Only
     ------------------------------------------------------------- */
  if (activeTab === 'theory') {
    return (
      <div id="bai-tap" className="mt-10 rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
              Xong lý thuyết bài {objectiveCode}? Chuyển nhanh sang thực hành:
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Các phần Lab, Bài tập và Flashcard được tách gọn thành nút bấm để trang đọc luôn ngắn gọn.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleLesson}
            className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
              lessonDone
                ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:border-[var(--hairline-strong)]'
            }`}
          >
            {lessonDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4 text-muted" />}
            {lessonDone ? 'Đã học xong bài này' : 'Đánh dấu đã học xong'}
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => switchLessonTab('lab', true)}
            className="rbp-btn-secondary h-11 rounded-[12px] px-4 text-xs sm:text-sm justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-[var(--accent-blue)]" />
              Lab &amp; Lỗi hay gặp
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-muted" />
          </button>

          <button
            type="button"
            onClick={() => switchLessonTab('practice', true)}
            className="rbp-btn-primary h-11 rounded-[12px] px-4 text-xs sm:text-sm justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              Làm bài tập ({totalPractice})
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => switchLessonTab('flashcards', true)}
            className="rbp-btn-secondary h-11 rounded-[12px] px-4 text-xs sm:text-sm justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-blue)]" />
              Ôn Flashcard ({flashcards.length})
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-muted" />
          </button>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------
     MODE 2: LAB & ERRORS FOOTER
     ------------------------------------------------------------- */
  if (activeTab === 'lab') {
    return (
      <div id="bai-tap" className="mt-10 rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLab}
            className={`inline-flex h-10 items-center gap-2 rounded-[10px] border px-4 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              labDone
                ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:border-[var(--hairline-strong)]'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            {labDone ? 'Đã làm xong Lab bài này' : 'Đánh dấu đã làm xong Lab'}
          </button>

          <a
            href={withBase('/labs#simulator')}
            className="rbp-btn-secondary h-10 rounded-[10px] px-3.5 text-xs sm:text-sm"
          >
            <Cable className="h-4 w-4 text-[var(--accent-blue)]" />
            Mở Phòng Lab đấu dây mạng
          </a>
        </div>

        <button
          type="button"
          onClick={() => switchLessonTab('practice', true)}
          className="rbp-btn-primary h-10 rounded-[10px] px-4 text-xs sm:text-sm"
        >
          Làm bài tập ({totalPractice}) <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  /* -------------------------------------------------------------
     MODE 3: INTERACTIVE PRACTICE (Sub-tabbed: Quiz / T-shoot / CLI)
     ------------------------------------------------------------- */
  if (activeTab === 'practice') {
    const subTabs: { id: PracticeSubTab; label: string; count: number; icon: typeof HelpCircle }[] = [];
    if (quizzes.length > 0) subTabs.push({ id: 'quiz', label: 'Trắc nghiệm', count: quizzes.length, icon: HelpCircle });
    if (troubleshoot.length > 0) subTabs.push({ id: 'troubleshoot', label: 'Troubleshoot', count: troubleshoot.length, icon: Wrench });
    if (cliDrills.length > 0) subTabs.push({ id: 'cli', label: 'Điền lệnh CLI', count: cliDrills.length, icon: Terminal });

    const answeredQuizCount = quizzes.filter((q) => Boolean(selectedOpts[q.id])).length;

    return (
      <div id="bai-tap" className="mt-7 space-y-6">
        {/* Practice Sub-Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {subTabs.map((st) => {
              const Icon = st.icon;
              const active = subTab === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSubTab(st.id)}
                  className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-3.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent-blue)]/40 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                      : 'border-transparent bg-transparent text-muted hover:bg-[var(--control-bg)] hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{st.label}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-80">({st.count})</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => switchLessonTab('theory', true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-xs font-medium text-muted hover:bg-[var(--control-bg)] hover:text-ink cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" /> Xem lại lý thuyết
          </button>
        </div>

        {/* Sub-tab 1: Multiple-Choice Quizzes */}
        {subTab === 'quiz' && quizzes.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Chọn đáp án để xem giải thích chi tiết vì sao đúng và vì sao các câu khác sai.</span>
              <span className="font-mono tabular-nums text-ink">
                Đã trả lời: {answeredQuizCount}/{quizzes.length}
              </span>
            </div>

            <div className="space-y-4">
              {quizzes.map((q, idx) => {
                const chosen = selectedOpts[q.id];
                const isAnswered = Boolean(chosen);
                return (
                  <div key={q.id} className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[15px] font-medium text-ink leading-relaxed">
                        <span className="mr-2 font-mono text-xs text-[var(--accent-blue)]">Câu {idx + 1}.</span>
                        {q.question}
                      </p>
                      {isAnswered && (
                        <button
                          type="button"
                          onClick={() => onRetryQuiz(q.id)}
                          className="shrink-0 text-xs font-medium text-muted hover:text-ink cursor-pointer"
                        >
                          Làm lại
                        </button>
                      )}
                    </div>

                    {q.codeSnippet && <CiscoCliBlock code={q.codeSnippet} isOutput />}

                    <div className="grid gap-2">
                      {q.options.map((opt) => {
                        const isSelected = chosen === opt.id;
                        const isCorrectOpt = opt.id === q.correctId;
                        let btnStyle =
                          'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:border-[var(--hairline-strong)]';
                        if (isAnswered) {
                          if (isCorrectOpt) {
                            btnStyle = 'border-emerald-500/45 bg-[var(--status-ok-soft)] text-ink';
                          } else if (isSelected && !isCorrectOpt) {
                            btnStyle = 'border-rose-500/45 bg-[var(--status-err-soft)] text-ink';
                          } else {
                            btnStyle = 'border-[var(--hairline)] bg-[var(--bg)]/60 text-muted';
                          }
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => onSelectQuiz(q, opt.id)}
                            className={`w-full rounded-[12px] border px-4 py-3 text-left text-sm transition-colors ${
                              isAnswered ? 'cursor-default' : 'cursor-pointer'
                            } ${btnStyle}`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="font-mono font-semibold text-muted shrink-0">{opt.id}.</span>
                              <span className="flex-1">{opt.text}</span>
                              {isAnswered && isCorrectOpt && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-ok)] mt-0.5" />
                              )}
                              {isAnswered && isSelected && !isCorrectOpt && (
                                <XCircle className="h-4 w-4 shrink-0 text-[var(--status-err)] mt-0.5" />
                              )}
                            </div>
                            {isAnswered && (
                              <p className="mt-2.5 border-t border-[var(--hairline)] pt-2 text-xs leading-relaxed text-ink/85">
                                <strong className={isCorrectOpt ? 'text-[var(--status-ok)]' : 'text-[var(--status-err)]'}>
                                  {isCorrectOpt ? 'Vì sao đúng: ' : 'Vì sao sai: '}
                                </strong>
                                {opt.explanation}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Sub-tab 2: Troubleshooting Cases */}
        {subTab === 'troubleshoot' && troubleshoot.length > 0 && (
          <section className="space-y-4">
            {troubleshoot.map((tc) => (
              <div key={tc.id} className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-ink">{tc.title}</h3>
                  <p className="mt-1 text-sm text-muted">{tc.scenario}</p>
                </div>

                <CiscoCliBlock
                  code={tc.showOutput}
                  label={`Output lệnh: ${tc.commandUsed}`}
                  isOutput
                />

                <div className="space-y-2">
                  <p className="text-sm font-medium text-ink">{tc.questionPrompt}</p>
                  <textarea
                    rows={2}
                    value={tsUserGuess[tc.id] ?? ''}
                    onChange={(e) =>
                      setTsUserGuess((prev) => ({ ...prev, [tc.id]: e.target.value }))
                    }
                    placeholder="Ghi phán đoán nguyên nhân gốc rễ và hướng xử lý trước khi đối chiếu đáp án…"
                    className="w-full rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTsHint((prev) => ({ ...prev, [tc.id]: !prev[tc.id] }))}
                    className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
                  >
                    {tsHint[tc.id] ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTsRevealed((prev) => ({ ...prev, [tc.id]: true }));
                      markTroubleshootDone(tc.id);
                    }}
                    className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                  >
                    Đối chiếu nguyên nhân &amp; lệnh sửa
                  </button>
                </div>

                {tsHint[tc.id] && (
                  <div className="rounded-[12px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-4 py-3 text-xs text-ink">
                    <strong className="text-[var(--status-warn)]">Gợi ý: </strong>
                    {tc.hint}
                  </div>
                )}

                {tsRevealed[tc.id] && (
                  <div className="space-y-3 rounded-[14px] border border-emerald-500/35 bg-[var(--status-ok-soft)] p-4 text-sm">
                    <p>
                      <strong className="text-[var(--status-ok)]">Nguyên nhân gốc rễ: </strong>
                      {tc.rootCause}
                    </p>
                    <div>
                      <p className="mb-1 text-xs font-medium text-ink">Lệnh khắc phục chuẩn Cisco IOS:</p>
                      <CiscoCliBlock code={tc.fixCommands} />
                    </div>
                    <p className="text-xs text-muted">
                      <strong className="text-ink">Lệnh kiểm tra lại: </strong>
                      <code className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-ink">
                        {tc.verificationCommand}
                      </code>
                    </p>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Sub-tab 3: CLI Fill-in Drills */}
        {subTab === 'cli' && cliDrills.length > 0 && (
          <section className="space-y-4">
            {cliDrills.map((drill) => {
              const res = cliResults[drill.id];
              return (
                <div key={drill.id} className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-ink">{drill.title}</h3>
                    <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-xs text-muted">
                      Bắt đầu từ: {drill.promptMode}
                    </span>
                  </div>

                  <ul className="list-disc pl-5 text-sm text-muted space-y-1">
                    {drill.requirements.map((req, i) => (
                      <li key={i} className="text-ink/90">{req}</li>
                    ))}
                  </ul>

                  <textarea
                    rows={Math.max(4, drill.expectedLines.length + 1)}
                    value={cliInputs[drill.id] ?? ''}
                    onChange={(e) =>
                      setCliInputs((prev) => ({ ...prev, [drill.id]: e.target.value }))
                    }
                    placeholder="Gõ mỗi lệnh IOS trên 1 dòng (không cần gõ prompt Router(config)#)…"
                    spellCheck={false}
                    className="w-full rounded-[12px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-4 py-3 font-mono text-sm text-[#e6edf3] placeholder:text-white/40"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onCheckCli(drill)}
                      className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                    >
                      Kiểm tra lệnh &amp; Xem đáp án
                    </button>
                    {res && (
                      <span className={`text-xs font-medium ${res.passed ? 'text-[var(--status-ok)]' : 'text-[var(--status-warn)]'}`}>
                        {res.passed
                          ? `Chính xác hoàn toàn (${res.matched}/${res.total} dòng lệnh)!`
                          : `Khớp ${res.matched}/${res.total} dòng lệnh — đối chiếu với đáp án bên dưới.`}
                      </span>
                    )}
                  </div>

                  {res?.showAnswer && (
                    <div className="space-y-2 pt-1">
                      <CiscoCliBlock
                        code={drill.expectedLines.join('\n')}
                        label={`Đáp án tham khảo (${drill.promptMode})`}
                      />
                      <p className="text-xs text-muted">{drill.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => switchLessonTab('flashcards', true)}
            className="rbp-btn-secondary h-10 rounded-[10px] px-4 text-xs sm:text-sm"
          >
            Ôn Flashcard bài {objectiveCode} ({flashcards.length} thẻ) <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------
     MODE 4: FLASHCARD DECK
     ------------------------------------------------------------- */
  if (activeTab === 'flashcards') {
    return (
      <div id="bai-tap" className="mt-7 space-y-5">
        {flashcards.length > 0 ? (
          <section className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-[var(--accent-blue)]" />
                <h2 className="text-lg font-semibold text-ink">
                  Flashcard bài {objectiveCode} ({flashcards.length} thẻ)
                </h2>
              </div>
              <a href={withBase('/flashcards')} className="text-xs font-medium text-[var(--accent-blue)] hover:underline">
                Mở toàn bộ bộ lặp lại ngắt quãng SM-2 →
              </a>
            </div>

            <div className="ccna-fc-stage">
              <button
                type="button"
                onClick={() => setFcFlipped((f) => !f)}
                aria-pressed={fcFlipped}
                className="ccna-fc-card text-left"
                data-flipped={fcFlipped ? 'true' : 'false'}
              >
                <div className="ccna-fc-face min-h-[180px] rounded-[16px] border border-[var(--hairline)] bg-[var(--bg)] p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="font-mono">
                      Thẻ {fcIndex + 1}/{flashcards.length} · {flashcards[fcIndex].tag}
                    </span>
                    <span className="rounded-md bg-[var(--control-soft)] px-2 py-0.5">
                      Nhấn để lật 3D xem đáp án
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-medium text-ink whitespace-pre-line leading-relaxed">
                    {flashcards[fcIndex].front}
                  </p>
                  <div className="text-[11px] text-muted">
                    Tự trả lời trong đầu trước khi lật thẻ
                  </div>
                </div>

                <div className="ccna-fc-face ccna-fc-face--back min-h-[180px] rounded-[16px] border border-blue-500/35 bg-[var(--bg)] p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-[var(--status-ok)]">
                      Đáp án · Thẻ {fcIndex + 1}/{flashcards.length}
                    </span>
                    <span className="rounded-md bg-[var(--status-ok-soft)] px-2 py-0.5 text-[var(--status-ok)]">
                      Mặt sau
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-medium text-ink whitespace-pre-line leading-relaxed">
                    {flashcards[fcIndex].back}
                  </p>
                  <div className="text-[11px] text-muted">
                    Nhấn lần nữa để lật về mặt câu hỏi
                  </div>
                </div>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setFcIndex((i) => (i - 1 + flashcards.length) % flashcards.length);
                  setFcFlipped(false);
                }}
                className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
              >
                ← Thẻ trước
              </button>
              <button
                type="button"
                onClick={() => {
                  setFcIndex((i) => (i + 1) % flashcards.length);
                  setFcFlipped(false);
                }}
                className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
              >
                Thẻ tiếp →
              </button>
            </div>
          </section>
        ) : (
          <div className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-6 text-sm text-muted">
            Bài này chưa có flashcard riêng. Bạn có thể ôn bộ SM-2 tổng hợp tại{' '}
            <a href={withBase('/flashcards')} className="text-[var(--accent-blue)] underline">
              trang Flashcard
            </a>.
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            onClick={() => switchLessonTab('theory', true)}
            className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
          >
            ← Quay lại lý thuyết
          </button>
          <button
            type="button"
            onClick={onToggleLesson}
            className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-4 text-xs font-medium transition-colors cursor-pointer ${
              lessonDone
                ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                : 'rbp-btn-primary border-transparent'
            }`}
          >
            {lessonDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            {lessonDone ? 'Đã học xong bài này' : 'Hoàn thành bài học này'}
          </button>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------
     MODE 5: PERSONAL NOTES & PROGRESS
     ------------------------------------------------------------- */
  return (
    <div id="bai-tap" className="mt-7">
      <section className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.025em] text-ink">
            Ghi chú &amp; Tiến độ bài {objectiveCode}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onToggleLesson}
              className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                lessonDone
                  ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                  : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:border-[var(--hairline-strong)]'
              }`}
            >
              {lessonDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4 text-muted" />}
              {lessonDone ? 'Đã học xong bài này' : 'Đánh dấu đã học xong'}
            </button>
            <button
              type="button"
              onClick={onToggleLab}
              className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                labDone
                  ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                  : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:border-[var(--hairline-strong)]'
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              {labDone ? 'Đã làm xong Lab' : 'Đánh dấu xong Lab'}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="lesson-note" className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <StickyNote className="h-3.5 w-3.5" /> Ghi chú cá nhân (lưu cục bộ trên trình duyệt)
          </label>
          <textarea
            id="lesson-note"
            rows={5}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Cần ôn lại bảng /26 và /27, hoặc lệnh show interfaces status..."
            className="w-full rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-ink placeholder:text-muted"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSaveNote}
              className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
            >
              Lưu ghi chú
            </button>
            {noteSaved && <span className="text-xs font-medium text-[var(--status-ok)]">Đã lưu cục bộ.</span>}
          </div>
        </div>
      </section>
    </div>
  );
}
