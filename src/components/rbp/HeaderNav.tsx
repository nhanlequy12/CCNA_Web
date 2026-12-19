import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Cable,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  Compass,
  FileCheck2,
  FileText,
  FlaskConical,
  Layers,
  Menu,
  Moon,
  ShieldAlert,
  Sun,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import SearchModal from '@/components/SearchModal';
import { loadProgress } from '@/lib/storage';
import { getSavedTheme, resolveIsDark, THEME_EVENT, toggleThemeWithWave } from '@/lib/theme';
import { withBase } from '@/lib/url';

interface Props {
  activeNav?: string;
  lessonOrder?: [code: string, slug: string][];
}

/**
 * Exact React Bits Pro fixed header stack (105px total):
 * 1) 41px Announcement Bar with animated blue gradient shimmer + code pill
 * 2) 64px Main Navbar with atom-node mark, outlined blue v2.0 badge,
 *    dropdown menus ("Học tập ⌄", "Thực hành ⌄", "Blueprint", "Thi thử"),
 *    Search Ctrl K pill, and split white primary CTA ("Học tiếp | ⌄").
 */
export default function HeaderNav({ activeNav = 'home', lessonOrder = [] }: Props) {
  const [openMenu, setOpenMenu] = useState<'learn' | 'practice' | 'cta' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [nextHref, setNextHref] = useState(withBase('/lessons/0-1-he-nhi-phan-thap-luc-phan'));
  const [ctaLabel, setCtaLabel] = useState('Bắt đầu học');
  const [isDark, setIsDark] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncTheme = () => setIsDark(resolveIsDark(getSavedTheme()));
    syncTheme();
    window.addEventListener(THEME_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_EVENT, syncTheme);
  }, []);

  const onToggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const origin = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    const nextDark = toggleThemeWithWave(origin);
    setIsDark(nextDark);
  };

  useEffect(() => {
    const syncNext = () => {
      const p = loadProgress();
      const hasStarted = p.completedLessons.length > 0;
      const next = lessonOrder.find(([, slug]) => !p.completedLessons.includes(slug));
      if (next) {
        const [code, slug] = next;
        setNextHref(withBase(`/lessons/${slug}`));
        setCtaLabel(hasStarted ? `Học tiếp ${code}` : 'Bắt đầu học');
      } else {
        setNextHref(withBase('/lessons'));
        setCtaLabel('Ôn tập 35 bài');
      }
    };
    syncNext();
    window.addEventListener('ccna-progress-updated', syncNext);
    return () => window.removeEventListener('ccna-progress-updated', syncNext);
  }, [lessonOrder]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const learnItems = [
    {
      href: withBase('/lessons'),
      label: '35 Bài học',
      desc: 'Đủ Giai đoạn 0 & 5 Domain chuẩn 9 phần',
      icon: BookOpen,
    },
    {
      href: withBase('/blueprint'),
      label: 'Bản đồ Blueprint',
      desc: 'Đối chiếu đủ 5 Domain (29 mục tiêu Cisco v2.0)',
      icon: Compass,
    },
    {
      href: withBase('/roadmap'),
      label: 'Lộ trình tùy biến',
      desc: 'Lập lịch học theo ngày thi & quỹ giờ hàng tuần',
      icon: Calendar,
    },
    {
      href: withBase('/placement'),
      label: 'Đánh giá đầu vào',
      desc: 'Kiểm tra nhanh 12 câu xác định bài bắt đầu',
      icon: ClipboardCheck,
    },
    {
      href: withBase('/cheat-sheet'),
      label: 'Cheat Sheet CLI (In được)',
      desc: 'Bảng tra cứu lệnh Cisco IOS, subnet & port A4',
      icon: FileText,
    },
    {
      href: withBase('/glossary'),
      label: 'Từ điển thuật ngữ',
      desc: 'Giải nghĩa 168 thuật ngữ mạng Anh – Việt',
      icon: BookMarked,
    },
  ];

  const practiceItems = [
    {
      href: withBase('/labs#simulator'),
      label: 'Đấu dây Lab & Dự án',
      desc: '18 kịch bản nối cáp trực quan + 15 dự án thực chiến',
      icon: Cable,
    },
    {
      href: withBase('/troubleshoot'),
      label: 'Hub Tìm lỗi 6 tầng',
      desc: 'Luyện đọc lệnh show & phá giải lỗi từ L1 đến NetOps',
      icon: ShieldAlert,
    },
    {
      href: withBase('/subnetting'),
      label: 'Luyện Subnetting',
      desc: 'Sinh đề IPv4/IPv6 không giới hạn + EUI-64',
      icon: Target,
    },
    {
      href: withBase('/flashcards'),
      label: 'Flashcard SM-2',
      desc: 'Lặp lại ngắt quãng cổng, timer, lệnh IOS',
      icon: Layers,
    },
    {
      href: withBase('/setup'),
      label: 'Cài đặt môi trường',
      desc: 'Packet Tracer, CML Free, Wireshark, PuTTY, Ansible',
      icon: Wrench,
    },
  ];

  const mobileLinks = [
    { href: withBase('/'), label: 'Tổng quan' },
    { href: withBase('/lessons'), label: '35 Bài học' },
    { href: withBase('/blueprint'), label: 'Bản đồ Blueprint' },
    { href: withBase('/roadmap'), label: 'Lộ trình tùy biến' },
    { href: withBase('/placement'), label: 'Đánh giá đầu vào' },
    { href: withBase('/cheat-sheet'), label: 'Cheat Sheet CLI' },
    { href: withBase('/labs'), label: 'Đấu dây Lab & Dự án' },
    { href: withBase('/troubleshoot'), label: 'Hub Tìm lỗi 6 tầng' },
    { href: withBase('/subnetting'), label: 'Luyện Subnet' },
    { href: withBase('/flashcards'), label: 'Flashcard SM-2' },
    { href: withBase('/exam'), label: 'Thi thử 120p' },
    { href: withBase('/setup'), label: 'Cài đặt môi trường' },
    { href: withBase('/glossary'), label: 'Từ điển thuật ngữ' },
  ];

  return (
    <div ref={headerRef} className="fixed inset-x-0 top-0 z-50">
      {/* 1. Top Announcement Bar (exact 41px pro.reactbits.dev style) */}
      <div className="min-h-[41px] border-b border-[var(--hairline)] bg-[var(--bg)] px-4 py-2">
        <a
          href={withBase('/blueprint')}
          aria-label="Xem Bản đồ Blueprint CCNA 200-301 v2.0 áp dụng từ 03/02/2027"
          className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-2 text-xs sm:text-[13px] tracking-tight text-muted transition-colors hover:text-ink"
        >
          <span className="rbp-sale-text font-semibold">CCNA v2.0 Blueprint</span>
          <span className="font-medium text-ink">Áp dụng từ 03/02/2027</span>
          <span className="hidden sm:inline text-muted">· Đủ 35/35 bài · Thi thử 120 phút</span>
          <span className="inline-flex h-5 items-center rounded-[5px] border border-[var(--hairline)] bg-[var(--control-bg)] px-1.5 font-mono text-[11px] font-semibold text-ink">
            200-301
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-muted" />
        </a>
      </div>

      {/* 2. Main 64px Navbar */}
      <header className="h-16 border-b border-[var(--hairline)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          {/* Left: Brand + Pro-style pill + Compact Nav */}
          <div className="flex items-center gap-5">
            <a
              href={withBase('/')}
              aria-label="Trang chủ CCNA Bits v2.0"
              className="flex items-center gap-2.5 whitespace-nowrap text-ink transition-opacity hover:opacity-85"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.5" />
                <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.5" transform="rotate(60 12 12)" />
                <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.5" transform="rotate(120 12 12)" />
                <circle cx="12" cy="12" r="2" fill="currentColor" />
              </svg>
              <span className="text-[15px] font-semibold tracking-[-0.02em]">CCNA Bits</span>
              <span
                data-cipher="true"
                className="inline-flex items-center rounded-[7px] border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-blue)]"
              >
                v2.0
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-1" aria-label="Điều hướng chính">
              {/* Dropdown 1: Học tập */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'learn'}
                  aria-label="Mở menu Học tập"
                  onClick={() => setOpenMenu(openMenu === 'learn' ? null : 'learn')}
                  className={`inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium tracking-tight transition-colors cursor-pointer ${
                    ['lessons', 'blueprint', 'glossary', 'roadmap', 'placement', 'cheat-sheet'].includes(activeNav) ||
                    openMenu === 'learn'
                      ? 'text-ink bg-[var(--control-soft)]'
                      : 'text-muted hover:text-ink hover:bg-[var(--control-soft)]'
                  }`}
                >
                  Học tập
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'learn' ? 'rotate-180' : ''}`} />
                </button>
                {openMenu === 'learn' && (
                  <div className="absolute left-0 top-11 w-80 rbp-shell shadow-2xl">
                    <div className="rbp-inner p-1.5 space-y-0.5">
                      {learnItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.href}
                            href={item.href}
                            aria-label={`${item.label} — ${item.desc}`}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-start gap-3 rounded-[12px] p-2.5 transition-colors hover:bg-[var(--control-bg)]"
                          >
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--control-soft)] text-ink">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-ink">{item.label}</div>
                              <div className="text-xs text-muted">{item.desc}</div>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown 2: Thực hành */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'practice'}
                  aria-label="Mở menu Thực hành"
                  onClick={() => setOpenMenu(openMenu === 'practice' ? null : 'practice')}
                  className={`inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium tracking-tight transition-colors cursor-pointer ${
                    ['labs', 'setup', 'subnetting', 'flashcards', 'troubleshoot'].includes(activeNav) ||
                    openMenu === 'practice'
                      ? 'text-ink bg-[var(--control-soft)]'
                      : 'text-muted hover:text-ink hover:bg-[var(--control-soft)]'
                  }`}
                >
                  Thực hành
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'practice' ? 'rotate-180' : ''}`} />
                </button>
                {openMenu === 'practice' && (
                  <div className="absolute left-0 top-11 w-80 rbp-shell shadow-2xl">
                    <div className="rbp-inner p-1.5 space-y-0.5">
                      {practiceItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.href}
                            href={item.href}
                            aria-label={`${item.label} — ${item.desc}`}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-start gap-3 rounded-[12px] p-2.5 transition-colors hover:bg-[var(--control-bg)]"
                          >
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--control-soft)] text-ink">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-ink">{item.label}</div>
                              <div className="text-xs text-muted">{item.desc}</div>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <a
                href={withBase('/blueprint')}
                aria-label="Bản đồ Blueprint"
                className={`inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium tracking-tight transition-colors ${
                  activeNav === 'blueprint'
                    ? 'text-ink bg-[var(--control-soft)]'
                    : 'text-muted hover:text-ink hover:bg-[var(--control-soft)]'
                }`}
              >
                Blueprint
              </a>

              <a
                href={withBase('/exam')}
                aria-label="Thi thử 120 phút"
                className={`inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium tracking-tight transition-colors ${
                  activeNav === 'exam'
                    ? 'text-ink bg-[var(--control-soft)]'
                    : 'text-muted hover:text-ink hover:bg-[var(--control-soft)]'
                }`}
              >
                Thi thử
              </a>
            </nav>
          </div>

          {/* Right: Theme Toggle + Search Ctrl K pill + Split White Primary CTA */}
          <div className="flex items-center gap-2">
            <a
              href={withBase('/labs#simulator')}
              aria-label="Đấu dây Lab"
              className={`hidden xl:inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium tracking-tight transition-colors ${
                activeNav === 'labs'
                  ? 'text-ink bg-[var(--control-soft)]'
                  : 'text-muted hover:bg-[var(--control-soft)] hover:text-ink'
              }`}
            >
              <Cable className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              Đấu dây Lab
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={isDark ? 'Đang ở chế độ Tối — nhấn để chuyển Sáng' : 'Đang ở chế độ Sáng — nhấn để chuyển Tối'}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--hairline)] bg-[var(--control-bg)] px-2.5 text-xs font-medium text-ink transition-colors hover:bg-[var(--control-hover)] cursor-pointer active:scale-[0.96]"
            >
              <span className="ccna-icon-morph" aria-hidden="true">
                <Sun
                  className="ccna-icon-morph__item h-3.5 w-3.5 text-amber-400"
                  data-active={isDark ? 'true' : 'false'}
                />
                <Moon
                  className="ccna-icon-morph__item h-3.5 w-3.5 text-[var(--accent-blue)]"
                  data-active={!isDark ? 'true' : 'false'}
                />
              </span>
              <span className="hidden lg:inline">{isDark ? 'Sáng' : 'Tối'}</span>
            </button>

            <SearchModal />

            {/* Exact pro.reactbits.dev Split White Primary CTA */}
            <div className="relative hidden sm:inline-flex items-center">
              <a
                href={nextHref}
                aria-label={ctaLabel}
                className="rbp-btn-primary h-9 rounded-l-lg px-3.5 text-sm whitespace-nowrap"
              >
                {ctaLabel}
              </a>
              <button
                type="button"
                aria-expanded={openMenu === 'cta'}
                aria-label="Mở nhanh công cụ"
                onClick={() => setOpenMenu(openMenu === 'cta' ? null : 'cta')}
                className="rbp-btn-primary relative h-9 w-8 rounded-r-lg before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-[var(--bg)]/20"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openMenu === 'cta' && (
                <div className="absolute right-0 top-11 w-64 rbp-shell shadow-2xl">
                  <div className="rbp-inner p-1.5 space-y-0.5 text-sm">
                    <a
                      href={withBase('/subnetting')}
                      aria-label="Luyện Subnetting ngay"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-ink hover:bg-[var(--control-bg)]"
                    >
                      <Target className="h-4 w-4 text-[var(--accent-blue)]" /> Luyện Subnetting ngay
                    </a>
                    <a
                      href={withBase('/flashcards')}
                      aria-label="Ôn Flashcard SM-2"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-ink hover:bg-[var(--control-bg)]"
                    >
                      <Layers className="h-4 w-4 text-[var(--accent-blue)]" /> Ôn Flashcard SM-2
                    </a>
                    <a
                      href={withBase('/troubleshoot')}
                      aria-label="Hub Tìm lỗi 6 tầng"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-ink hover:bg-[var(--control-bg)]"
                    >
                      <ShieldAlert className="h-4 w-4 text-[var(--accent-blue)]" /> Hub Tìm lỗi 6 tầng
                    </a>
                    <a
                      href={withBase('/exam')}
                      aria-label="Thi thử 120 phút"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-ink hover:bg-[var(--control-bg)]"
                    >
                      <FileCheck2 className="h-4 w-4 text-[var(--accent-blue)]" /> Thi thử 120 phút
                    </a>
                    <a
                      href={withBase('/labs')}
                      aria-label="Đấu dây Lab và dự án thực chiến"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-ink hover:bg-[var(--control-bg)]"
                    >
                      <FlaskConical className="h-4 w-4 text-[var(--accent-blue)]" /> Đấu dây Lab &amp; Dự án
                    </a>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Mở menu điều hướng"
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg bg-[var(--control-bg)] text-ink"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[var(--hairline)] bg-[var(--bg)] px-5 py-4 md:hidden max-h-[calc(100vh-105px)] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {mobileLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-label={item.label}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-[var(--hairline)] bg-[var(--control-soft)] px-3 py-2 font-medium text-ink"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
