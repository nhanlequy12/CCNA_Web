import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCw } from 'lucide-react';
import { ALL_FLASHCARDS, type FlashcardItem } from '@/data/exercises';
import { DOMAINS, type DomainId } from '@/data/blueprint';
import {
  loadProgress,
  reviewFlashcard,
  todayIso,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

function buildQueueIds(
  progress: StudyProgressState,
  domainFilter: DomainId | 'all',
  onlyDue: boolean
): string[] {
  const today = todayIso();
  return ALL_FLASHCARDS.filter((card) => {
    if (domainFilter !== 'all' && card.domainId !== domainFilter) return false;
    if (!onlyDue) return true;
    const st = progress.flashcards[card.id];
    return !st || st.dueDate <= today;
  }).map((c) => c.id);
}

const CARD_BY_ID = new Map<string, FlashcardItem>(ALL_FLASHCARDS.map((c) => [c.id, c]));

export default function FlashcardDeck() {
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [onlyDue, setOnlyDue] = useState(true);
  const [progress, setProgress] = useState<StudyProgressState | null>(null);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [flightDir, setFlightDir] = useState<'left' | 'right' | null>(null);
  const [entering, setEntering] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    const p = loadProgress();
    setProgress(p);
    setQueueIds(buildQueueIds(p, 'all', true));
    return clearTimers;
  }, []);

  const resetQueue = useCallback(
    (nextDomain: DomainId | 'all', nextOnlyDue: boolean, prog: StudyProgressState | null) => {
      if (!prog) return;
      clearTimers();
      setFlightDir(null);
      setEntering(false);
      setQueueIds(buildQueueIds(prog, nextDomain, nextOnlyDue));
      setFlipped(false);
    },
    []
  );

  const dueCountForFilter = useMemo(() => {
    if (!progress) return 0;
    return buildQueueIds(progress, domainFilter, true).length;
  }, [progress, domainFilter]);

  const currentCard = queueIds.length > 0 ? CARD_BY_ID.get(queueIds[0]) : undefined;

  const handleRate = useCallback(
    (quality: 1 | 3 | 4 | 5) => {
      if (!currentCard || flightDir !== null) return;
      const cardId = currentCard.id;
      const next = reviewFlashcard(cardId, quality);
      setProgress(next);
      setSessionReviewed((n) => n + 1);

      const reduce =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const advance = () => {
        setQueueIds((prev) => {
          const [, ...rest] = prev;
          return quality === 1 ? [...rest, cardId] : rest;
        });
        setFlipped(false);
        setFlightDir(null);
        if (!reduce) {
          setEntering(true);
          const t2 = setTimeout(() => setEntering(false), 230);
          timersRef.current.push(t2);
        }
      };

      if (reduce) {
        advance();
        return;
      }

      setFlightDir(quality === 1 ? 'left' : 'right');
      const t1 = setTimeout(advance, 200);
      timersRef.current.push(t1);
    },
    [currentCard, flightDir]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (flightDir === null) setFlipped((f) => !f);
      } else if (flipped && flightDir === null) {
        if (e.key === '1') handleRate(1);
        if (e.key === '2') handleRate(3);
        if (e.key === '3') handleRate(4);
        if (e.key === '4') handleRate(5);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, flightDir, handleRate]);

  if (!progress) {
    return <p className="text-sm text-muted">Đang tải bộ thẻ…</p>;
  }

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1">
          <button
            type="button"
            onClick={() => {
              setDomainFilter('all');
              resetQueue('all', onlyDue, progress);
            }}
            className={`rounded-[9px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              domainFilter === 'all'
                ? 'bg-[var(--fg)] text-[var(--bg)]'
                : 'text-muted hover:text-ink'
            }`}
          >
            Tất cả ({ALL_FLASHCARDS.length})
          </button>
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDomainFilter(d.id);
                resetQueue(d.id, onlyDue, progress);
              }}
              className={`rounded-[9px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                domainFilter === d.id
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {d.id === 'stage-0' ? 'GĐ 0' : `Domain ${d.code.split('.')[0]}`}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={onlyDue}
            onChange={(e) => {
              const checked = e.target.checked;
              setOnlyDue(checked);
              resetQueue(domainFilter, checked, progress);
            }}
            className="rounded border-[var(--hairline)] accent-[#3B82F6]"
          />
          Chỉ hiện thẻ đến hạn ({dueCountForFilter})
        </label>
      </div>

      {/* 3D Perspective Card Stage */}
      {!currentCard ? (
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-12 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--status-ok)]" />
            <h2 className="text-xl font-semibold tracking-[-0.025em] text-ink">
              {onlyDue
                ? 'Bạn đã ôn hết thẻ đến hạn hôm nay!'
                : 'Bạn đã đi hết lượt toàn bộ bộ thẻ đang chọn!'}
            </h2>
            <p className="text-sm text-muted">
              Phiên này bạn đã ôn <strong className="text-ink tabular-nums">{sessionReviewed}</strong> thẻ. Thuật toán SM-2 sẽ nhắc lại đúng lúc trước khi quên.
            </p>
            <button
              type="button"
              onClick={() => {
                setOnlyDue(false);
                resetQueue(domainFilter, false, progress);
              }}
              className="rbp-btn-primary h-10 rounded-[10px] px-5 text-xs"
            >
              Ôn lại toàn bộ bộ thẻ ({domainFilter === 'all' ? ALL_FLASHCARDS.length : buildQueueIds(progress, domainFilter, false).length} thẻ)
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted font-mono tabular-nums">
            <span>
              Còn lại trong phiên: <strong className="text-ink">{queueIds.length}</strong> thẻ
            </span>
            <span>Đã ôn phiên này: {sessionReviewed}</span>
          </div>

          <div className="ccna-fc-stage pb-2" data-flight={flightDir ?? undefined}>
            {queueIds.length > 1 && <div className="ccna-fc-underlay" aria-hidden="true" />}

            <div
              className="ccna-fc-flight"
              data-flight={flightDir ?? undefined}
              data-entering={entering ? 'true' : undefined}
            >
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                aria-pressed={flipped}
                aria-label={flipped ? 'Mặt sau đáp án — nhấn để lật lại câu hỏi' : 'Mặt trước câu hỏi — nhấn để lật xem đáp án'}
                className="ccna-fc-card text-left"
                data-flipped={flipped ? 'true' : 'false'}
              >
                {/* FRONT FACE */}
                <div className="ccna-fc-face rbp-shell-lg">
                  <div className="rbp-inner-lg min-h-[260px] p-7 sm:p-9 flex flex-col justify-between gap-6">
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono font-medium text-[var(--accent-blue)]">
                        Mục tiêu {currentCard.objectiveCode} · {currentCard.tag}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-muted">
                        <RotateCw className="h-3.5 w-3.5" />
                        Nhấn hoặc Space để lật
                      </span>
                    </div>

                    <div className="my-auto">
                      <p className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-ink leading-relaxed whitespace-pre-line">
                        {currentCard.front}
                      </p>
                    </div>

                    <div className="flex items-center justify-end text-xs text-muted">
                      <span>Phím tắt: Space (lật 3D) · 1–4 (đánh giá)</span>
                    </div>
                  </div>
                </div>

                {/* BACK FACE (Rotated 180deg in 3D space) */}
                <div className="ccna-fc-face ccna-fc-face--back rbp-shell-lg">
                  <div className="rbp-inner-lg min-h-[260px] p-7 sm:p-9 flex flex-col justify-between gap-6 border-blue-500/30">
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono font-medium text-[var(--status-ok)]">
                        Đáp án · {currentCard.objectiveCode}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-muted">
                        <RotateCw className="h-3.5 w-3.5" />
                        Mặt sau (nhấn để lật lại)
                      </span>
                    </div>

                    <div className="my-auto space-y-4">
                      <p className="text-xs font-medium text-muted">{currentCard.front}</p>
                      <p className="border-t border-[var(--hairline)] pt-4 text-base sm:text-lg font-medium text-ink leading-relaxed whitespace-pre-line">
                        {currentCard.back}
                      </p>
                    </div>

                    <div className="flex items-center justify-end text-xs text-muted">
                      <span>Chọn mức độ nhớ 1–4 bên dưới</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted px-1">
            <a
              href={withBase(`/lessons/${currentCard.lessonSlug}`)}
              className="font-medium text-[var(--accent-blue)] hover:underline"
            >
              Mở bài học gốc ({currentCard.objectiveCode}) →
            </a>
            <span>{flipped ? 'Chọn mức độ nhớ bên dưới' : 'Lật thẻ trước khi chấm điểm'}</span>
          </div>

          {flipped && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleRate(1)}
                className="rounded-[14px] border border-rose-500/30 bg-[var(--status-err-soft)] px-3 py-3 text-center transition-transform active:scale-[0.96] hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--status-err)]">1 · Quên</div>
                <div className="mt-0.5 text-[11px] text-muted">Đẩy cuối phiên ôn lại</div>
              </button>
              <button
                type="button"
                onClick={() => handleRate(3)}
                className="rounded-[14px] border border-amber-500/30 bg-[var(--status-warn-soft)] px-3 py-3 text-center transition-transform active:scale-[0.96] hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--status-warn)]">2 · Khó</div>
                <div className="mt-0.5 text-[11px] text-muted">Khoảng ngắn</div>
              </button>
              <button
                type="button"
                onClick={() => handleRate(4)}
                className="rounded-[14px] border border-blue-500/30 bg-[var(--accent-blue-soft)] px-3 py-3 text-center transition-transform active:scale-[0.96] hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--accent-blue)]">3 · Nhớ tốt</div>
                <div className="mt-0.5 text-[11px] text-muted">Chuẩn SM-2</div>
              </button>
              <button
                type="button"
                onClick={() => handleRate(5)}
                className="rounded-[14px] border border-emerald-500/30 bg-[var(--status-ok-soft)] px-3 py-3 text-center transition-transform active:scale-[0.96] hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--status-ok)]">4 · Rất dễ</div>
                <div className="mt-0.5 text-[11px] text-muted">Giãn xa hơn</div>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
