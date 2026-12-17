import React, { useEffect, useState } from 'react';
import {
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

  useEffect(() => {
    const p = loadProgress();
    setLessonDone(p.completedLessons.includes(lessonSlug));
    setLabDone(p.completedLabs.includes(lessonSlug));
    setNote(p.notes[lessonSlug] ?? '');
  }, [lessonSlug]);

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

  return (
    <div id="bai-tap" className="mt-14 space-y-10 border-t border-[var(--hairline)] pt-10">
      {/* Completion & Notes */}
      <section className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.025em] text-ink">
            Theo dõi tiến độ &amp; Ghi chú cá nhân
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onToggleLesson}
              className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                lessonDone
                  ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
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
                  ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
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
            <StickyNote className="h-3.5 w-3.5" /> Ghi chú nhanh cho bài {objectiveCode} (lưu cục bộ trên trình duyệt)
          </label>
          <textarea
            id="lesson-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Cần ôn lại bảng /26 và /27, hoặc lệnh show interfaces status..."
            className="w-full rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-ink placeholder:text-muted"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSaveNote}
              className="rbp-btn-primary h-8 rounded-[8px] px-3.5 text-xs"
            >
              Lưu ghi chú
            </button>
            {noteSaved && <span className="text-xs font-medium text-[var(--status-ok)]">Đã lưu cục bộ.</span>}
          </div>
        </div>
      </section>

      {/* Multiple-Choice Quizzes */}
      {quizzes.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[var(--accent-blue)]" />
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-ink">
              Trắc nghiệm kiểm tra hiểu bài ({quizzes.length} câu)
            </h2>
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
                          btnStyle = 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-ink';
                        } else if (isSelected && !isCorrectOpt) {
                          btnStyle = 'border-rose-500/40 bg-[var(--status-err-soft)] text-ink';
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

      {/* Troubleshooting Cases */}
      {troubleshoot.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-[var(--status-warn)]" />
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-ink">
              Bài tập Troubleshooting — Đọc output `show` tìm lỗi ({troubleshoot.length} tình huống)
            </h2>
          </div>

          <div className="space-y-4">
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
                  <div className="rounded-[12px] border border-amber-500/30 bg-[var(--status-warn-soft)] px-4 py-3 text-xs text-ink">
                    <strong className="text-[var(--status-warn)]">Gợi ý: </strong>
                    {tc.hint}
                  </div>
                )}

                {tsRevealed[tc.id] && (
                  <div className="space-y-3 rounded-[14px] border border-emerald-500/30 bg-[var(--status-ok-soft)] p-4 text-sm">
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
          </div>
        </section>
      )}

      {/* CLI Fill-in Drills */}
      {cliDrills.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-[var(--accent-blue)]" />
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-ink">
              Bài tập điền cấu hình Cisco CLI ({cliDrills.length} bài)
            </h2>
          </div>

          <div className="space-y-4">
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
                    className="w-full rounded-[12px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-4 py-3 font-mono text-sm text-[#e6edf3] placeholder:text-white/35"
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
          </div>
        </section>
      )}

      {/* Inline Flashcard Preview */}
      {flashcards.length > 0 && (
        <section className="rounded-[18px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-[var(--accent-blue)]" />
              <h2 className="text-lg font-semibold text-ink">
                Flashcard bài {objectiveCode} ({flashcards.length} thẻ)
              </h2>
            </div>
            <a href={withBase('/flashcards')} className="text-xs font-medium text-[var(--accent-blue)] hover:underline">
              Mở chế độ lặp lại ngắt quãng SM-2 →
            </a>
          </div>

          <button
            type="button"
            onClick={() => setFcFlipped((f) => !f)}
            className="w-full min-h-[130px] rounded-[14px] border border-[var(--hairline)] bg-[var(--bg)] p-5 text-left transition-colors hover:border-[var(--hairline-strong)] cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="font-mono">
                Thẻ {fcIndex + 1}/{flashcards.length} · {flashcards[fcIndex].tag}
              </span>
              <span>{fcFlipped ? 'Mặt sau (Đáp án)' : 'Nhấn để lật xem đáp án'}</span>
            </div>
            <p className="mt-3 text-base font-medium text-ink whitespace-pre-line">
              {fcFlipped ? flashcards[fcIndex].back : flashcards[fcIndex].front}
            </p>
          </button>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setFcIndex((i) => (i - 1 + flashcards.length) % flashcards.length);
                setFcFlipped(false);
              }}
              className="rbp-btn-secondary h-8 rounded-[9px] px-3 text-xs"
            >
              ← Thẻ trước
            </button>
            <button
              type="button"
              onClick={() => {
                setFcIndex((i) => (i + 1) % flashcards.length);
                setFcFlipped(false);
              }}
              className="rbp-btn-secondary h-8 rounded-[9px] px-3 text-xs"
            >
              Thẻ tiếp →
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
