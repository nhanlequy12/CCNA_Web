import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Hash,
  Lightbulb,
  Printer,
  RotateCcw,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import {
  CLI_CHEAT_CATEGORIES,
  MASTER_NUMBER_TABLES,
  type CliCheatCategory,
  type MasterNumberTable,
} from '@/data/cheatSheet';
import { normalizeVi } from '@/lib/fuzzySearch';

type ViewMode = 'all' | 'cli' | 'numbers';

const CATEGORY_SHORT_LABELS: Record<string, string> = {
  'cat-1-ios-basics': '1. IOS XE Cơ bản',
  'cat-2-layer1-interface': '2. Tầng 1 & Cáp',
  'cat-3-vlan-trunk-poe': '3. VLAN · Trunk · PoE',
  'cat-4-lacp-rstp': '4. LACP & Rapid PVST+',
  'cat-5-cdp-lldp-diag': '5. CDP/LLDP & Diag',
  'cat-6-static-routing': '6. Static Routing',
  'cat-7-ospf': '7. OSPFv2 & OSPFv3',
  'cat-8-fhrp': '8. FHRP (HSRP/VRRP)',
  'cat-9-ssh-aaa-scp': '9. SSH · AAA · SCP',
  'cat-10-nat-acl-dhcp-dns': '10. NAT · ACL · DHCP',
  'cat-11-l2-security': '11. Bảo mật Layer 2',
  'cat-12-host-snmp-syslog-ansible': '12. Host · SNMP · Ansible',
};

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[5px] border border-[var(--hairline)] bg-[var(--control-soft)] px-1.5 py-0.5 font-mono text-[0.86em] font-medium text-ink print:border-slate-300 print:bg-slate-100 print:text-slate-900"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function getModeBadgeClass(mode: string): string {
  if (mode === '>' || mode === '#') {
    return 'border-emerald-500/30 bg-[var(--status-ok-soft)] text-[var(--status-ok)]';
  }
  if (mode.startsWith('(config')) {
    return 'border-blue-500/30 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]';
  }
  return 'border-amber-500/30 bg-[var(--status-warn-soft)] text-[var(--status-warn)]';
}

function matchesAllTerms(haystack: string, terms: string[]): boolean {
  if (terms.length === 0) return true;
  const norm = normalizeVi(haystack);
  return terms.every((t) => norm.includes(t));
}

function stripLeadingIndex(title: string): string {
  return title.replace(/^\d+\.\s*/, '');
}

export default function CheatSheetView() {
  const [mode, setMode] = useState<ViewMode>('all');
  const [query, setQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const totalCliCount = useMemo(
    () => CLI_CHEAT_CATEGORIES.reduce((sum, cat) => sum + cat.commands.length, 0),
    []
  );

  const terms = useMemo(() => {
    const clean = normalizeVi(query.trim());
    return clean ? clean.split(/\s+/).filter(Boolean) : [];
  }, [query]);

  const filteredCategories = useMemo((): Array<{
    cat: CliCheatCategory;
    orderNumber: number;
    commands: CliCheatCategory['commands'];
  }> => {
    const out: Array<{
      cat: CliCheatCategory;
      orderNumber: number;
      commands: CliCheatCategory['commands'];
    }> = [];

    CLI_CHEAT_CATEGORIES.forEach((cat, idx) => {
      if (selectedCategoryId !== 'all' && cat.id !== selectedCategoryId) return;

      if (terms.length === 0) {
        out.push({ cat, orderNumber: idx + 1, commands: cat.commands });
        return;
      }

      const catHeaderMatches = matchesAllTerms(`${cat.title} ${cat.subtitle}`, terms);
      const matchingCommands = cat.commands.filter((item) =>
        matchesAllTerms(
          `${cat.title} ${item.cmd} ${item.mode} ${item.purpose} ${item.domainCode}`,
          terms
        )
      );

      if (matchingCommands.length > 0) {
        out.push({ cat, orderNumber: idx + 1, commands: matchingCommands });
      } else if (catHeaderMatches) {
        out.push({ cat, orderNumber: idx + 1, commands: cat.commands });
      }
    });

    return out;
  }, [selectedCategoryId, terms]);

  const filteredTables = useMemo((): Array<{
    table: MasterNumberTable;
    rows: string[][];
  }> => {
    if (terms.length === 0) {
      return MASTER_NUMBER_TABLES.map((table) => ({ table, rows: table.rows }));
    }

    const out: Array<{ table: MasterNumberTable; rows: string[][] }> = [];
    for (const table of MASTER_NUMBER_TABLES) {
      const headerBlob = `${table.title} ${table.subtitle} ${table.domainCode} ${table.columns.join(' ')} ${table.examTip}`;
      const headerMatches = matchesAllTerms(headerBlob, terms);
      const matchingRows = table.rows.filter((row) =>
        matchesAllTerms(`${table.title} ${table.domainCode} ${row.join(' ')}`, terms)
      );

      if (matchingRows.length > 0) {
        out.push({ table, rows: matchingRows });
      } else if (headerMatches) {
        out.push({ table, rows: table.rows });
      }
    }
    return out;
  }, [terms]);

  const visibleCliCount = useMemo(
    () => filteredCategories.reduce((sum, entry) => sum + entry.commands.length, 0),
    [filteredCategories]
  );

  const showCliSection = mode === 'all' || mode === 'cli';
  const showNumbersSection = mode === 'all' || mode === 'numbers';

  const hasNoResults =
    (showCliSection ? filteredCategories.length === 0 : true) &&
    (showNumbersSection ? filteredTables.length === 0 : true);

  const handleCopyCommand = async (key: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategoryId('all');
    setMode('all');
  };

  return (
    <div className="space-y-8 print:space-y-5">
      {/* Top Action Bar — Hidden when printing */}
      <section
        aria-label="Bộ lọc và điều khiển Cheat Sheet"
        className="rbp-shell print:hidden"
      >
        <div className="rbp-inner p-4 sm:p-5 space-y-4">
          {/* Row 1: Mode Tabs + Search + Print Button */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'cli', label: `CLI ${CLI_CHEAT_CATEGORIES.length} danh mục` },
                  { id: 'numbers', label: `${MASTER_NUMBER_TABLES.length} Bảng số liệu phòng thi` },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(tab.id)}
                    className={`rounded-[10px] px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--fg)] text-[var(--bg)]'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:flex-1 lg:justify-end">
              <div className="relative w-full sm:max-w-sm">
                <label htmlFor="cheatsheet-search" className="sr-only">
                  Tìm nhanh lệnh hoặc thông số
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="cheatsheet-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm lệnh, cổng, AD, multicast, syslog…"
                  className="h-10 w-full rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] pl-9 pr-9 text-sm text-ink placeholder:text-muted transition-colors focus:border-[var(--accent-blue)]"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-[var(--control-bg)] hover:text-ink cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="rbp-btn-primary h-10 shrink-0 rounded-[10px] px-4 text-xs sm:text-sm"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                In trang này / Xuất PDF
              </button>
            </div>
          </div>

          {/* Row 2: Category Filter Chips for 12 CLI Categories */}
          {showCliSection && (
            <div className="space-y-2 border-t border-[var(--hairline)] pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>Lọc nhanh theo 12 danh mục CLI:</span>
                <span className="font-mono tabular-nums text-ink">
                  Đang hiển thị {visibleCliCount}/{totalCliCount} lệnh ·{' '}
                  {showNumbersSection ? `${filteredTables.length}/${MASTER_NUMBER_TABLES.length} bảng số liệu` : 'Đang ẩn bảng số liệu'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={selectedCategoryId === 'all'}
                  onClick={() => setSelectedCategoryId('all')}
                  className={`rounded-[9px] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategoryId === 'all'
                      ? 'border-blue-500/40 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                      : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:border-[var(--hairline-strong)] hover:text-ink'
                  }`}
                >
                  Tất cả 12 danh mục
                </button>
                {CLI_CHEAT_CATEGORIES.map((cat) => {
                  const active = selectedCategoryId === cat.id;
                  const shortLabel = CATEGORY_SHORT_LABELS[cat.id] ?? cat.title;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedCategoryId((prev) => (prev === cat.id ? 'all' : cat.id))
                      }
                      className={`rounded-[9px] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-500/40 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                          : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:border-[var(--hairline-strong)] hover:text-ink'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!showCliSection && (
            <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-3 text-xs text-muted">
              <span>Đang xem riêng bộ bảng số liệu tham chiếu nhanh phòng thi CCNA v2.0.</span>
              <span className="font-mono tabular-nums text-ink">
                {filteredTables.length}/{MASTER_NUMBER_TABLES.length} bảng số liệu
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Empty Search State */}
      {hasNoResults && (
        <div className="rbp-shell">
          <div className="rbp-inner p-8 text-center space-y-3">
            <p className="text-base font-semibold text-ink">
              Không tìm thấy lệnh hoặc thông số nào khớp với &ldquo;{query}&rdquo;
            </p>
            <p className="text-sm text-muted">
              Thử tìm từ khóa ngắn hơn như <code className="font-mono text-ink">ospf</code>,{' '}
              <code className="font-mono text-ink">224.0.0</code>,{' '}
              <code className="font-mono text-ink">poe</code>,{' '}
              <code className="font-mono text-ink">syslog</code> hoặc đặt lại bộ lọc danh mục.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Đặt lại toàn bộ bộ lọc
            </button>
          </div>
        </div>
      )}

      {/* SECTION A — 12-Category CLI Cheat Sheet */}
      {showCliSection && filteredCategories.length > 0 && (
        <section aria-labelledby="cheatsheet-cli-heading" className="space-y-5 print:space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--hairline)] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-blue-500/30 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)] print:border-slate-300 print:bg-slate-100 print:text-slate-900">
                <Terminal className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="cheatsheet-cli-heading"
                  className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-ink"
                >
                  Phần A — 12 Danh mục Lệnh CLI Trọng tâm
                </h2>
                <p className="text-xs sm:text-sm text-muted">
                  Chuẩn Cisco IOS XE &amp; Host CLI (Windows · Linux · macOS · Ansible) cho đề thi CCNA 200-301 v2.0.
                </p>
              </div>
            </div>
            <span className="rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-1 font-mono text-xs font-medium text-ink tabular-nums">
              {filteredCategories.length} danh mục · {visibleCliCount} lệnh
            </span>
          </div>

          <div className="space-y-5 print:space-y-4">
            {filteredCategories.map(({ cat, orderNumber, commands }) => (
              <article
                key={cat.id}
                className="rbp-shell print:break-inside-avoid print:rounded-[12px] print:bg-transparent print:p-0"
              >
                <div className="rbp-inner overflow-hidden print:rounded-[10px] print:border-slate-300">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-3.5 sm:px-5 print:bg-slate-50">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-blue-500/35 bg-[var(--accent-blue-soft)] font-mono text-xs font-semibold text-[var(--accent-blue)] tabular-nums print:border-slate-400 print:bg-white print:text-slate-900">
                        {String(orderNumber).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[15px] sm:text-base font-semibold tracking-[-0.02em] text-ink">
                          {stripLeadingIndex(cat.title)}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted leading-relaxed">
                          {cat.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-muted tabular-nums">
                      {commands.length} lệnh
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                      <thead>
                        <tr className="border-b border-[var(--hairline)] bg-[var(--control-soft)] text-[11px] font-semibold uppercase tracking-wider text-muted print:bg-slate-100">
                          <th scope="col" className="px-4 py-2.5 min-w-[270px] sm:w-[40%]">
                            Lệnh
                          </th>
                          <th scope="col" className="px-3 py-2.5 w-[125px] whitespace-nowrap">
                            Mode
                          </th>
                          <th scope="col" className="px-4 py-2.5 min-w-[240px]">
                            Công dụng
                          </th>
                          <th scope="col" className="px-3 py-2.5 w-[84px] text-right whitespace-nowrap">
                            Mục tiêu
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--hairline)]">
                        {commands.map((item, cmdIdx) => {
                          const rowKey = `${cat.id}-${cmdIdx}`;
                          const isCopied = copiedKey === rowKey;
                          return (
                            <tr
                              key={rowKey}
                              className="transition-colors hover:bg-[var(--control-soft)] print:break-inside-avoid"
                            >
                              <td className="px-4 py-2.5 align-top">
                                <div className="flex items-start justify-between gap-2">
                                  <code className="font-mono text-[12px] sm:text-[12.5px] font-medium text-ink break-words leading-relaxed select-all">
                                    {item.cmd}
                                  </code>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCommand(rowKey, item.cmd)}
                                    aria-label={`Copy lệnh ${item.cmd}`}
                                    title={isCopied ? 'Đã copy' : 'Copy lệnh'}
                                    className={`print:hidden mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border transition-colors cursor-pointer ${
                                      isCopied
                                        ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                                        : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:border-[var(--hairline-strong)] hover:text-ink'
                                    }`}
                                  >
                                    {isCopied ? (
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                    )}
                                  </button>
                                </div>
                              </td>
                              <td className="px-3 py-2.5 align-top whitespace-nowrap">
                                <span
                                  className={`inline-block rounded-[6px] border px-2 py-0.5 font-mono text-[11px] font-medium print:border-slate-300 print:bg-slate-100 print:text-slate-900 ${getModeBadgeClass(item.mode)}`}
                                >
                                  {item.mode}
                                </span>
                              </td>
                              <td className="px-4 py-2.5 align-top text-ink/90 leading-relaxed">
                                {renderInlineCode(item.purpose)}
                              </td>
                              <td className="px-3 py-2.5 align-top text-right whitespace-nowrap">
                                <span className="inline-block rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold text-muted tabular-nums">
                                  {item.domainCode}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION B — 8 Master Exam Numbers Tables */}
      {showNumbersSection && filteredTables.length > 0 && (
        <section aria-labelledby="cheatsheet-numbers-heading" className="space-y-5 print:space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--hairline)] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-emerald-500/30 bg-[var(--status-ok-soft)] text-[var(--status-ok)] print:border-slate-300 print:bg-slate-100 print:text-slate-900">
                <Hash className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="cheatsheet-numbers-heading"
                  className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-ink"
                >
                  Phần B — 8 Bảng Số liệu Phòng thi CCNA 200-301 v2.0
                </h2>
                <p className="text-xs sm:text-sm text-muted">
                  Ports &amp; IP Protocols · Cisco AD · Multicast IPv4/IPv6 · Default Timers · Syslog 0–7 · PoE · Subnetting /24–/32 · IPv6 Prefixes.
                </p>
              </div>
            </div>
            <span className="rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-1 font-mono text-xs font-medium text-ink tabular-nums">
              {filteredTables.length}/{MASTER_NUMBER_TABLES.length} bảng chuẩn
            </span>
          </div>

          <div className="space-y-5 print:space-y-4">
            {filteredTables.map(({ table, rows }) => (
              <article
                key={table.id}
                className="rbp-shell print:break-inside-avoid print:rounded-[12px] print:bg-transparent print:p-0"
              >
                <div className="rbp-inner overflow-hidden print:rounded-[10px] print:border-slate-300">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-3.5 sm:px-5 print:bg-slate-50">
                    <div className="min-w-0">
                      <h3 className="text-[15px] sm:text-base font-semibold tracking-[-0.02em] text-ink">
                        {renderInlineCode(table.title)}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted leading-relaxed">
                        {renderInlineCode(table.subtitle)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-[7px] border border-blue-500/30 bg-[var(--accent-blue-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent-blue)] print:border-slate-300 print:bg-white print:text-slate-900">
                      Obj {table.domainCode}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                      <thead>
                        <tr className="border-b border-[var(--hairline)] bg-[var(--control-soft)] text-[11px] font-semibold uppercase tracking-wider text-muted print:bg-slate-100">
                          {table.columns.map((col, colIdx) => (
                            <th
                              key={colIdx}
                              scope="col"
                              className="px-4 py-2.5 whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--hairline)]">
                        {rows.map((row, rowIdx) => (
                          <tr
                            key={rowIdx}
                            className="transition-colors hover:bg-[var(--control-soft)] print:break-inside-avoid"
                          >
                            {row.map((cell, cellIdx) => {
                              const isPrimaryCol = cellIdx === 0;
                              const isNumericCodeCol =
                                cellIdx > 0 &&
                                cellIdx < row.length - 1 &&
                                /^[0-9/.\s:a-fA-F–—~×Wms+-]+$|^(TCP|UDP|IP Protocol|Class|C|L|S|O|B|D|R|i|FF02|224\.|fe80|2000|fc00|ff00|::)/i.test(
                                  cell.trim()
                                );
                              return (
                                <td
                                  key={cellIdx}
                                  className={`px-4 py-2.5 align-top leading-relaxed ${
                                    isPrimaryCol
                                      ? 'font-medium text-ink whitespace-nowrap'
                                      : isNumericCodeCol
                                        ? 'font-mono text-[12px] font-medium text-ink tabular-nums whitespace-nowrap'
                                        : 'text-ink/90'
                                  }`}
                                >
                                  {renderInlineCode(cell)}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Exam Tip Footer */}
                  <div className="flex items-start gap-2.5 border-t border-[var(--hairline)] bg-[var(--status-warn-soft)] px-4 py-3 text-xs leading-relaxed text-ink sm:px-5 print:bg-amber-50/60">
                    <Lightbulb
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warn)]"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="font-semibold text-[var(--status-warn)]">
                        Mẹo phòng thi:{' '}
                      </strong>
                      {renderInlineCode(table.examTip)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
