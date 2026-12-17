import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCw } from 'lucide-react';
import { ALL_FLASHCARDS } from '@/data/exercises';
import { DOMAINS, type DomainId } from '@/data/blueprint';
import {
  loadProgress,
  reviewFlashcard,
  todayIso,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

export default function FlashcardDeck() {
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [onlyDue, setOnlyDue] = useState(true);
  const [progress, setProgress] = useState<StudyProgressState | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const deck = useMemo(() => {
    if (!progress) return [];
    const today = todayIso();
    return ALL_FLASHCARDS.filter((card) => {
      if (domainFilter !== 'all' && card.domainId !== domainFilter) return false;
      if (!onlyDue) return true;
      const st = progress.flashcards[card.id];
      return !st || st.dueDate <= today;
    });
  }, [progress, domainFilter, onlyDue]);

  const currentCard = deck[0];

  const handleRate = (quality: 1 | 3 | 4 | 5) => {
    if (!currentCard) return;
    const next = reviewFlashcard(currentCard.id, quality);
    setProgress(next);
    setFlipped(false);
    setSessionReviewed((n) => n + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate(1);
        if (e.key === '2') handleRate(3);
        if (e.key === '3') handleRate(4);
        if (e.key === '4') handleRate(5);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, currentCard]);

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
              setFlipped(false);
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
                setFlipped(false);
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
              setOnlyDue(e.target.checked);
              setFlipped(false);
            }}
            className="rounded border-[var(--hairline)] accent-[#3B82F6]"
          />
          Chỉ hiện thẻ đến hạn ({deck.length})
        </label>
      </div>

      {/* Card Stage */}
      {!currentCard ? (
        <div className="rbp-shell-lg">
          <div className="rbp-inner-lg p-12 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--status-ok)]" />
            <h2 className="text-xl font-semibold tracking-[-0.025em] text-ink">
              Bạn đã ôn hết thẻ đến hạn hôm nay!
            </h2>
            <p className="text-sm text-muted">
              Phiên này bạn đã ôn <strong className="text-ink tabular-nums">{sessionReviewed}</strong> thẻ. Thuật toán SM-2 sẽ nhắc lại đúng lúc trước khi quên.
            </p>
            <button
              type="button"
              onClick={() => setOnlyDue(false)}
              className="rbp-btn-primary h-10 rounded-[10px] px-5 text-xs"
            >
              Xem lại toàn bộ bộ thẻ ({ALL_FLASHCARDS.length} thẻ)
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted font-mono tabular-nums">
            <span>
              Hàng đợi: <strong className="text-ink">{deck.length}</strong> thẻ
            </span>
            <span>Đã ôn phiên này: {sessionReviewed}</span>
          </div>

          <div className="rbp-shell-lg rbp-shell-interactive">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="rbp-inner-lg w-full min-h-[260px] p-7 sm:p-9 text-left transition-colors cursor-pointer flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono font-medium text-[var(--accent-blue)]">
                  Mục tiêu {currentCard.objectiveCode} · {currentCard.tag}
                </span>
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <RotateCw className="h-3.5 w-3.5" />
                  {flipped ? 'Mặt sau (Đáp án)' : 'Nhấn hoặc Space để lật'}
                </span>
              </div>

              <div className="my-auto">
                {!flipped ? (
                  <p className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-ink leading-relaxed whitespace-pre-line">
                    {currentCard.front}
                  </p>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs font-medium text-muted">{currentCard.front}</p>
                    <p className="border-t border-[var(--hairline)] pt-4 text-base sm:text-lg font-medium text-ink leading-relaxed whitespace-pre-line">
                      {currentCard.back}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end text-xs text-muted">
                <span>Phím tắt: Space (lật) · 1–4 (đánh giá)</span>
              </div>
            </button>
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
                className="rounded-[14px] border border-rose-500/30 bg-[var(--status-err-soft)] px-3 py-3 text-center transition-opacity hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--status-err)]">1 · Quên</div>
                <div className="mt-0.5 text-[11px] text-muted">Ôn lại ngay</div>
              </button>
              <button
                type="button"
                onClick={() => handleRate(3)}
                className="rounded-[14px] border border-amber-500/30 bg-[var(--status-warn-soft)] px-3 py-3 text-center transition-opacity hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--status-warn)]">2 · Khó</div>
                <div className="mt-0.5 text-[11px] text-muted">Khoảng ngắn</div>
              </button>
              <button
                type="button"
                onClick={() => handleRate(4)}
                className="rounded-[14px] border border-blue-500/30 bg-[var(--accent-blue-soft)] px-3 py-3 text-center transition-opacity hover:opacity-90 cursor-pointer"
              >
                <div className="text-sm font-semibold text-[var(--accent-blue)]">3 · Nhớ tốt</div>
                <div className="mt-0.5 text-[11px] text-muted">Chuẩn SM-2</div>
              </button>
              <button
                type="button"
                onClick={() => handleRate(5)}
                className="rounded-[14px] border border-emerald-500/30 bg-[var(--status-ok-soft)] px-3 py-3 text-center transition-opacity hover:opacity-90 cursor-pointer"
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
