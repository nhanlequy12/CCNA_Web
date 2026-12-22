import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  X,
  BookOpen,
  Compass,
  Terminal,
  BookMarked,
  Wrench,
  FlaskConical,
  Hash,
} from 'lucide-react';
import { searchDocuments, type SearchableDoc } from '@/lib/fuzzySearch';
import { withBase } from '@/lib/url';

export type SearchDocument = SearchableDoc;
type FilterGroup = 'all' | SearchDocument['type'];

const FILTER_CHIPS: { id: FilterGroup; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'lesson', label: 'Bài học' },
  { id: 'lab', label: 'Lab' },
  { id: 'cli', label: 'Lệnh CLI' },
  { id: 'glossary', label: 'Thuật ngữ' },
  { id: 'section', label: 'Mục bài' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'setup', label: 'Cài đặt' },
];

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<FilterGroup>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [docs, setDocs] = useState<SearchDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenSearch = (e: Event) => {
      const custom = e as CustomEvent<{ query?: string }>;
      if (typeof custom.detail?.query === 'string') {
        setQuery(custom.detail.query);
      }
      setFilterGroup('all');
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('ccna-open-search', onOpenSearch);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('ccna-open-search', onOpenSearch);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 24);

    if (docs.length === 0) {
      setLoading(true);
      fetch(withBase('/search-index.json'))
        .then((res) => res.json())
        .then((data: SearchDocument[]) => setDocs(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, docs.length]);

  const filteredPool = useMemo(
    () => (filterGroup === 'all' ? docs : docs.filter((d) => d.type === filterGroup)),
    [docs, filterGroup]
  );

  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => searchDocuments(filteredPool, deferredQuery, 20),
    [deferredQuery, filteredPool]
  );

  useEffect(() => {
    setActiveIdx(0);
  }, [query, filterGroup, open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-search-idx="${activeIdx}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIdx, open]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      const target = results[activeIdx];
      if (target) {
        e.preventDefault();
        setOpen(false);
        window.location.href = target.url;
      }
    }
  };

  const typeBadge = (type: SearchDocument['type']) => {
    switch (type) {
      case 'lesson':
        return { label: 'Bài học', icon: BookOpen };
      case 'blueprint':
        return { label: 'Blueprint', icon: Compass };
      case 'glossary':
        return { label: 'Thuật ngữ', icon: BookMarked };
      case 'lab':
        return { label: 'Lab', icon: FlaskConical };
      case 'cli':
        return { label: 'Lệnh CLI', icon: Terminal };
      case 'section':
        return { label: 'Mục bài', icon: Hash };
      case 'setup':
        return { label: 'Cài đặt', icon: Wrench };
    }
  };

  const modalDialog =
    open && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/65 dark:bg-black/75 px-4 py-10 sm:py-16 backdrop-blur-md"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm toàn trang"
          >
            <div
              className="flex max-h-[84vh] w-full max-w-2xl flex-col rounded-[24px] bg-[var(--shell-bg)] p-1.5 ring-1 ring-sky-500/45 shadow-[0_28px_80px_-14px_rgba(2,132,199,0.45)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[18px] border border-[var(--hairline-strong)] bg-[var(--bg)]">
                <div className="flex shrink-0 items-center gap-3 border-b border-[var(--hairline)] px-4 py-3.5">
                  <Search className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                  <label htmlFor="global-search-input" className="sr-only">
                    Tìm kiếm toàn trang CCNA
                  </label>
                  <input
                    id="global-search-input"
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Tìm bài học, lệnh IOS, Lab, thuật ngữ (hỗ trợ gõ sai như Bitwwise)..."
                    className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="rounded p-1 text-muted hover:text-ink cursor-pointer"
                      aria-label="Xóa từ khóa"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2 py-0.5 font-mono text-[11px] text-muted hover:text-ink cursor-pointer"
                  >
                    ESC
                  </button>
                </div>

                {/* Group Filter Chips */}
                <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-2">
                  {FILTER_CHIPS.map((chip) => {
                    const active = filterGroup === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setFilterGroup(chip.id)}
                        className={`rounded-[7px] border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  ref={listRef}
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 space-y-0.5"
                >
                  {loading && (
                    <p className="p-5 text-center text-sm text-muted">
                      Đang tải chỉ mục tìm kiếm offline…
                    </p>
                  )}
                  {!loading && results.length === 0 && (
                    <div className="p-6 text-center text-sm text-muted">
                      Không tìm thấy kết quả cho <strong className="text-ink">“{query}”</strong>. Thử chuyển bộ lọc sang <strong>Tất cả</strong> hoặc gõ mã mục tiêu (<code>0.4</code>, <code>3.3</code>), thuật ngữ (<code>Bitwise</code>, <code>OSPF</code>) hay lệnh IOS.
                    </div>
                  )}
                  {!loading &&
                    results.map((item, idx) => {
                      const badge = typeBadge(item.type);
                      const Icon = badge.icon;
                      const isActive = idx === activeIdx;
                      return (
                        <a
                          key={item.id}
                          data-search-idx={idx}
                          href={item.url}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => setOpen(false)}
                          className={`flex items-start gap-3 rounded-[12px] px-3 py-2.5 transition-colors ${
                            isActive ? 'bg-[var(--control-bg)] ring-1 ring-[var(--accent-blue)]/40' : 'hover:bg-[var(--control-soft)]'
                          }`}
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--control-soft)] text-[var(--accent-blue)]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {item.code && (
                                <span className="rounded-[5px] bg-[var(--accent-blue-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                                  {item.code}
                                </span>
                              )}
                              <span className="truncate text-sm font-medium text-ink">
                                {item.title}
                              </span>
                              <span className="ml-auto shrink-0 text-[11px] text-muted">{badge.label}</span>
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.excerpt}</p>
                          </div>
                        </a>
                      );
                    })}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-2 text-[11px] text-muted">
                  <span className="flex items-center gap-1.5 truncate">
                    <Terminal className="h-3.5 w-3.5 shrink-0" />
                    <span>↑↓ chọn · Enter mở · tìm mờ không dấu 100% offline</span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums">{results.length} kết quả</span>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--hairline)] bg-[var(--control-bg)] px-2.5 text-xs text-muted transition-colors hover:bg-[var(--control-hover)] hover:text-ink cursor-pointer"
        aria-label="Tìm kiếm toàn trang (Ctrl K)"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <kbd className="hidden rounded-[5px] border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted sm:inline">
          Ctrl K
        </kbd>
      </button>

      {modalDialog}
    </>
  );
}
