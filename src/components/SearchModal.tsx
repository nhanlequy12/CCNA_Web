import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, BookOpen, Compass, Terminal, BookMarked, Wrench } from 'lucide-react';
import { withBase } from '@/lib/url';

export interface SearchDocument {
  id: string;
  type: 'lesson' | 'blueprint' | 'glossary' | 'setup';
  title: string;
  code?: string;
  url: string;
  excerpt: string;
  keywords: string;
}

function normalizeVi(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [docs, setDocs] = useState<SearchDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
    setTimeout(() => inputRef.current?.focus(), 20);
    if (docs.length > 0) return;

    setLoading(true);
    fetch(withBase('/search-index.json'))
      .then((res) => res.json())
      .then((data: SearchDocument[]) => setDocs(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, docs.length]);

  const results = useMemo(() => {
    const q = normalizeVi(query.trim());
    if (!q) return docs.slice(0, 8);
    const terms = q.split(/\s+/).filter(Boolean);
    return docs
      .map((doc) => {
        const hayTitle = normalizeVi(`${doc.code ?? ''} ${doc.title}`);
        const hayAll = normalizeVi(`${doc.code ?? ''} ${doc.title} ${doc.excerpt} ${doc.keywords}`);
        let score = 0;
        for (const t of terms) {
          if (hayTitle.includes(t)) score += 5;
          else if (hayAll.includes(t)) score += 2;
          else return { doc, score: 0 };
        }
        return { doc, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((item) => item.doc);
  }, [query, docs]);

  const typeBadge = (type: SearchDocument['type']) => {
    switch (type) {
      case 'lesson':
        return { label: 'Bài học', icon: BookOpen };
      case 'blueprint':
        return { label: 'Blueprint', icon: Compass };
      case 'glossary':
        return { label: 'Thuật ngữ', icon: BookMarked };
      case 'setup':
        return { label: 'Cài đặt', icon: Wrench };
    }
  };

  return (
    <>
      {/* Exact pro.reactbits.dev Search + Ctrl K button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--hairline)] bg-[var(--control-bg)] px-2.5 text-xs text-muted transition-colors hover:bg-[var(--control-hover)] hover:text-ink cursor-pointer"
        aria-label="Tìm kiếm toàn trang"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <kbd className="hidden rounded-[5px] border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted sm:inline">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm toàn trang"
        >
          <div
            className="w-full max-w-2xl rbp-shell shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rbp-inner overflow-hidden">
              <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3.5">
                <Search className="h-4 w-4 text-muted" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm bài học, mã mục tiêu (1.3, 1.7), lệnh IOS, thuật ngữ..."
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

              <div className="max-h-[58vh] overflow-y-auto p-2 space-y-0.5">
                {loading && (
                  <p className="p-5 text-center text-sm text-muted">Đang tải chỉ mục tìm kiếm offline…</p>
                )}
                {!loading && results.length === 0 && (
                  <div className="p-6 text-center text-sm text-muted">
                    Không tìm thấy kết quả cho <strong className="text-ink">“{query}”</strong>. Thử tìm theo mã mục tiêu (<code>1.7</code>) hoặc tên lệnh IOS.
                  </div>
                )}
                {!loading &&
                  results.map((item) => {
                    const badge = typeBadge(item.type);
                    const Icon = badge.icon;
                    return (
                      <a
                        key={item.id}
                        href={item.url}
                        onClick={() => setOpen(false)}
                        className="flex items-start gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-[var(--control-bg)]"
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
                            <span className="truncate text-sm font-medium text-ink">{item.title}</span>
                            <span className="ml-auto text-[11px] text-muted">{badge.label}</span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.excerpt}</p>
                        </div>
                      </a>
                    );
                  })}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-2 text-[11px] text-muted">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5" /> Hỗ trợ tiếng Việt không dấu &amp; Cisco IOS · 100% offline
                </span>
                <span className="font-mono tabular-nums">{results.length} kết quả</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
