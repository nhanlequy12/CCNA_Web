import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, Layers, X } from 'lucide-react';

export type PickerItem = {
  id: string;
  badge: string;
  title: string;
  done: boolean;
  tag?: React.ReactNode;
};

export type PickerGroup = {
  id: string;
  code: string;
  label: string;
  items: PickerItem[];
  /** Show the "done/total" count for this group (off for ungraded groups like a sandbox). */
  showProgress?: boolean;
};

type Props = {
  groups: PickerGroup[];
  currentId: string;
  onSelect: (id: string) => void;
  /** Dialog heading, e.g. "Chọn kịch bản lab". */
  title: string;
  /** Trigger hint next to the current badge, e.g. "Đổi kịch bản". */
  changeLabel: string;
  /** Overall progress text, e.g. "3/17 đã pass". */
  progressText: string;
  prevLabel: string;
  nextLabel: string;
};

/** One-row trigger (current item + prev/next + progress) that opens a grouped list dialog. */
export default function ItemPicker({
  groups,
  currentId,
  onSelect,
  title,
  changeLabel,
  progressText,
  prevLabel,
  nextLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const order = groups.flatMap((g) => g.items);
  const index = Math.max(0, order.findIndex((it) => it.id === currentId));
  const current = order[index];

  // Lock page scroll, Esc closes, focus the open item; return focus to the trigger on close
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const trigger = triggerRef.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  const navBtn =
    'inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] text-muted transition-colors hover:text-ink hover:bg-[var(--control-soft)] disabled:opacity-40 disabled:pointer-events-none cursor-pointer';

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="inline-flex h-10 min-w-0 items-center gap-2.5 rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg)] pl-3 pr-2.5 text-left text-sm transition-colors hover:bg-[var(--control-soft)] cursor-pointer"
        >
          <Layers className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" aria-hidden="true" />
          <span className="font-mono text-[11px] text-muted tabular-nums">
            {index + 1}/{order.length}
          </span>
          <span className="truncate font-mono text-xs font-semibold text-ink">{current?.badge}</span>
          <span className="hidden text-xs text-muted sm:inline">· {changeLabel}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelect(order[index - 1].id)}
            disabled={index === 0}
            aria-label={prevLabel}
            className={navBtn}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelect(order[index + 1].id)}
            disabled={index === order.length - 1}
            aria-label={nextLabel}
            className={navBtn}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-[8px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--status-ok)] tabular-nums">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {progressText}
        </span>
      </div>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[115] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm dark:bg-black/75 sm:items-center sm:p-6"
            onClick={() => setOpen(false)}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[16px] border border-[var(--hairline-strong)] bg-[var(--bg)] shadow-2xl sm:rounded-[16px]"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-ink">{title}</h2>
                  <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-xs font-semibold text-ink tabular-nums">
                    {progressText}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Đóng danh sách"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
                {groups.map((group) => (
                  <section key={group.id} aria-label={group.label} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="flex items-baseline gap-2 text-xs font-semibold text-ink">
                        <span className="font-mono text-[11px] text-[var(--accent-blue)]">{group.code}</span>
                        {group.label}
                      </h3>
                      {group.showProgress !== false && (
                        <span className="font-mono text-[11px] text-muted tabular-nums">
                          {group.items.filter((it) => it.done).length}/{group.items.length}
                        </span>
                      )}
                    </div>
                    <ul className="grid gap-1.5 sm:grid-cols-2">
                      {group.items.map((it) => {
                        const isCurrent = it.id === currentId;
                        return (
                          <li key={it.id}>
                            <button
                              type="button"
                              aria-current={isCurrent ? 'true' : undefined}
                              onClick={() => {
                                onSelect(it.id);
                                setOpen(false);
                              }}
                              className={`flex w-full items-start gap-2.5 rounded-[10px] border px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)] ${
                                isCurrent
                                  ? 'border-blue-500/45 bg-[var(--accent-blue-soft)]'
                                  : 'border-[var(--hairline)] hover:bg-[var(--control-soft)]'
                              }`}
                            >
                              {it.done ? (
                                <CheckCircle2
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]"
                                  aria-label="Đã xong"
                                />
                              ) : (
                                <Circle
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hairline-strong)]"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="min-w-0 flex-1 space-y-1">
                                <span className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[11px] font-semibold text-muted">{it.badge}</span>
                                  {it.tag}
                                  {isCurrent && (
                                    <span className="rounded bg-[var(--fg)] px-1.5 py-px text-[10px] font-medium text-[var(--bg)]">
                                      Đang mở
                                    </span>
                                  )}
                                </span>
                                <span className="block text-xs font-medium leading-snug text-ink line-clamp-2">
                                  {it.title}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
