import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  FileCheck2,
  FlaskConical,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  WEEKLY_ROADMAP,
  isNewV2Objective,
  type BlueprintObjective,
  type DomainId,
} from '@/data/blueprint';
import { ALL_CLI_DRILLS, ALL_QUIZZES, ALL_TROUBLESHOOT } from '@/data/exercises';
import {
  createEmptyProgress,
  getDomainAccuracy,
  getLessonMastery,
  loadProgress,
  saveRoadmapPrefs,
  todayIso,
  type LessonMastery,
  type LessonStatus,
  type RoadmapPrefs,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

const DEFAULT_PREFS: RoadmapPrefs = {
  weeks: 14,
  hoursPerWeek: 10,
  level: 'beginner',
};

const LEVEL_META: Record<
  RoadmapPrefs['level'],
  { title: string; subtitle: string; badge: string }
> = {
  beginner: {
    title: 'Mới bắt đầu từ số 0',
    subtitle: 'Học trọn 6 bài Giai đoạn 0 (Nhị phân, OSI, MAC, IP, Cáp, CLI) + 29 bài Domain 1–5.',
    badge: '35 bài · Toàn diện',
  },
  intermediate: {
    title: 'Đã có nền tảng mạng cơ bản',
    subtitle: 'Rút gọn Giai đoạn 0 thành 1 buổi rà soát nhanh, tập trung chuyên sâu 29 bài Domain 1–5.',
    badge: '29 bài + Rà soát GĐ 0',
  },
  review: {
    title: 'Ôn thi cấp tốc / đã học qua v1.1',
    subtitle: 'Ưu tiên 10 mục tiêu Mới ở v2.0 + Domain yếu từ Đánh giá đầu vào + Full Mock Exam 120 phút.',
    badge: 'Ưu tiên v2.0 & Lỗ hổng',
  },
};

const OBJECTIVE_BASE_HOURS: Record<string, number> = {
  '0.1': 2.0,
  '0.2': 2.0,
  '0.3': 2.0,
  '0.4': 2.5,
  '0.5': 1.5,
  '0.6': 2.5,
  '1.1': 2.5,
  '1.2': 2.0,
  '1.3': 4.5,
  '1.4': 3.5,
  '1.5': 2.5,
  '1.6': 2.5,
  '1.7': 2.5,
  '2.1': 3.5,
  '2.2': 3.0,
  '2.3': 2.0,
  '2.4': 3.5,
  '2.5': 3.5,
  '3.1': 3.0,
  '3.2': 3.0,
  '3.3': 4.0,
  '3.4': 2.5,
  '4.1': 2.5,
  '4.2': 2.0,
  '4.3': 3.0,
  '4.4': 2.5,
  '4.5': 2.5,
  '4.6': 3.5,
  '4.7': 3.5,
  '5.1': 2.0,
  '5.2': 2.0,
  '5.3': 2.0,
  '5.4': 2.0,
  '5.5': 3.0,
  '5.6': 2.0,
};

const TROUBLESHOOT_CODES = new Set(['1.1', '1.3', '1.4', '1.6', '1.7', '2.4', '3.2', '4.4']);
const SUBNETTING_CODES = new Set(['0.1', '0.4', '1.3', '1.4']);
const LAB_HEAVY_TOOLS = new Set(['Packet Tracer', 'Wireshark', 'Ansible']);

interface PlanLessonItem {
  objective: BlueprintObjective;
  estimatedHours: number;
  isFastRecap?: boolean;
  isWeakPriority?: boolean;
}

interface PlanCheckpoint {
  id: string;
  kind: 'mini-test' | 'lab' | 'troubleshoot' | 'subnetting' | 'cheat-sheet' | 'flashcards' | 'full-exam';
  label: string;
  meta: string;
  href: string;
}

interface GeneratedWeek {
  week: number;
  title: string;
  focusBadge: string;
  focusNote: string;
  domainIds: DomainId[];
  isReviewWeek: boolean;
  estimatedHours: number;
  lessons: PlanLessonItem[];
  stage0QuickReview?: BlueprintObjective[];
  checkpoints: PlanCheckpoint[];
}

function parseIsoDateLocal(iso: string): Date | null {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

function computeExamDateStats(examDateIso?: string): {
  valid: boolean;
  daysLeft: number;
  rawWeeks: number;
  clampedWeeks: number;
} | null {
  if (!examDateIso) return null;
  const target = parseIsoDateLocal(examDateIso);
  const today = parseIsoDateLocal(todayIso());
  if (!target || !today) return null;
  const daysLeft = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  const rawWeeks = Math.max(1, Math.ceil(daysLeft / 7));
  const clampedWeeks = Math.max(4, Math.min(26, rawWeeks));
  return {
    valid: daysLeft > 0,
    daysLeft,
    rawWeeks,
    clampedWeeks,
  };
}

function domainShortLabel(domainId: DomainId): string {
  switch (domainId) {
    case 'stage-0':
      return 'GĐ 0 · Nền tảng';
    case 'domain-1':
      return 'Domain 1 · Hạ tầng (25%)';
    case 'domain-2':
      return 'Domain 2 · Switching (25%)';
    case 'domain-3':
      return 'Domain 3 · Routing (20%)';
    case 'domain-4':
      return 'Domain 4 · Dịch vụ & Bảo mật (20%)';
    case 'domain-5':
      return 'Domain 5 · AI & NetOps (10%)';
  }
}

function domainCodeTag(domainId: DomainId): string {
  switch (domainId) {
    case 'stage-0':
      return 'GĐ 0';
    case 'domain-1':
      return 'D1';
    case 'domain-2':
      return 'D2';
    case 'domain-3':
      return 'D3';
    case 'domain-4':
      return 'D4';
    case 'domain-5':
      return 'D5';
  }
}

function findMatchingCanonicalWeek(codes: string[]): (typeof WEEKLY_ROADMAP)[number] | undefined {
  if (codes.length === 0) return undefined;
  const codeSet = new Set(codes);
  let best: (typeof WEEKLY_ROADMAP)[number] | undefined;
  let bestScore = 0;
  for (const w of WEEKLY_ROADMAP) {
    const overlap = w.objectives.filter((c) => codeSet.has(c)).length;
    if (overlap > bestScore) {
      bestScore = overlap;
      best = w;
    }
  }
  return bestScore > 0 ? best : undefined;
}

function buildWeeklySchedule(
  prefs: RoadmapPrefs,
  weakDomainIds: Set<string>,
  masteryMap: Map<string, LessonMastery>
): GeneratedWeek[] {
  const totalWeeks = Math.max(4, Math.min(26, Math.round(prefs.weeks)));
  const reviewWeekCount = totalWeeks >= 10 ? 2 : 1;
  const studyWeekCount = Math.max(2, totalWeeks - reviewWeekCount);

  const stage0Objs = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === 'stage-0');
  const officialObjs = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId !== 'stage-0');

  let orderedItems: PlanLessonItem[] = [];

  if (prefs.level === 'beginner') {
    orderedItems = BLUEPRINT_OBJECTIVES.map((obj) => {
      const isWeak = weakDomainIds.has(obj.domainId);
      const base = OBJECTIVE_BASE_HOURS[obj.code] ?? 2.5;
      return {
        objective: obj,
        estimatedHours: Number((isWeak ? base * 1.15 : base).toFixed(1)),
        isWeakPriority: isWeak,
      };
    });
  } else if (prefs.level === 'intermediate') {
    orderedItems = officialObjs.map((obj) => {
      const isWeak = weakDomainIds.has(obj.domainId);
      const base = OBJECTIVE_BASE_HOURS[obj.code] ?? 2.5;
      return {
        objective: obj,
        estimatedHours: Number((isWeak ? base * 1.15 : base).toFixed(1)),
        isWeakPriority: isWeak,
      };
    });
  } else {
    // 'review': prioritize New v2.0 + weak domains first, then quick recap of remaining official topics
    const priorityObjs = officialObjs.filter(
      (o) => isNewV2Objective(o.code) || weakDomainIds.has(o.domainId)
    );
    const recapObjs = officialObjs.filter(
      (o) => !isNewV2Objective(o.code) && !weakDomainIds.has(o.domainId)
    );
    orderedItems = [
      ...priorityObjs.map((obj) => {
        const isWeak = weakDomainIds.has(obj.domainId);
        const base = OBJECTIVE_BASE_HOURS[obj.code] ?? 2.5;
        return {
          objective: obj,
          estimatedHours: Number((base * (isWeak ? 1.1 : 0.95)).toFixed(1)),
          isWeakPriority: isWeak,
        };
      }),
      ...recapObjs.map((obj) => {
        const base = OBJECTIVE_BASE_HOURS[obj.code] ?? 2.5;
        return {
          objective: obj,
          estimatedHours: Number(Math.max(1.0, base * 0.55).toFixed(1)),
          isFastRecap: true,
        };
      }),
    ];
  }

  // Partition orderedItems into studyWeekCount buckets balanced by estimatedHours while keeping order
  const buckets: PlanLessonItem[][] = Array.from({ length: studyWeekCount }, () => []);

  if (orderedItems.length >= studyWeekCount) {
    const totalStudyHours = orderedItems.reduce((acc, it) => acc + it.estimatedHours, 0);
    let itemIdx = 0;
    let remainingHours = totalStudyHours;

    for (let w = 0; w < studyWeekCount; w++) {
      const remainingWeeks = studyWeekCount - w;
      const targetForWeek = remainingHours / remainingWeeks;
      let weekHours = 0;

      while (itemIdx < orderedItems.length) {
        const remainingItemsAfterThis = orderedItems.length - (itemIdx + 1);
        const mustLeaveForLater = remainingWeeks - 1;

        if (buckets[w].length === 0) {
          const item = orderedItems[itemIdx++];
          buckets[w].push(item);
          weekHours += item.estimatedHours;
          remainingHours -= item.estimatedHours;
          if (remainingItemsAfterThis <= mustLeaveForLater) break;
          continue;
        }

        if (remainingItemsAfterThis < mustLeaveForLater) break;

        if (w === studyWeekCount - 1) {
          const item = orderedItems[itemIdx++];
          buckets[w].push(item);
          weekHours += item.estimatedHours;
          remainingHours -= item.estimatedHours;
          continue;
        }

        const nextHours = orderedItems[itemIdx].estimatedHours;
        const distWithout = Math.abs(targetForWeek - weekHours);
        const distWith = Math.abs(targetForWeek - (weekHours + nextHours));

        if (distWith <= distWithout && remainingItemsAfterThis >= mustLeaveForLater) {
          const item = orderedItems[itemIdx++];
          buckets[w].push(item);
          weekHours += item.estimatedHours;
          remainingHours -= item.estimatedHours;
        } else {
          break;
        }
      }
    }
  } else {
    // More study weeks than lessons: spread lessons evenly and mark in-between weeks as Lab/Drill sprints
    orderedItems.forEach((item, idx) => {
      const bucketIdx = Math.min(
        studyWeekCount - 1,
        Math.floor((idx * studyWeekCount) / Math.max(1, orderedItems.length))
      );
      buckets[bucketIdx].push(item);
    });
  }

  // Track which week finishes each official Domain (1..5) so we attach a Domain Mini-Test checkpoint
  const lastWeekOfDomain = new Map<DomainId, number>();
  buckets.forEach((items, wIdx) => {
    items.forEach((item) => {
      if (item.objective.domainId !== 'stage-0') {
        lastWeekOfDomain.set(item.objective.domainId, wIdx);
      }
    });
  });

  const weeks: GeneratedWeek[] = [];

  for (let wIdx = 0; wIdx < studyWeekCount; wIdx++) {
    const items = buckets[wIdx];
    const weekNumber = wIdx + 1;
    const codes = items.map((it) => it.objective.code);
    const domainIds = Array.from(new Set(items.map((it) => it.objective.domainId)));
    const primaryDomain: DomainId = domainIds[0] ?? 'domain-1';
    const canonical = findMatchingCanonicalWeek(codes);

    let estHours = items.reduce((sum, it) => sum + it.estimatedHours, 0);
    const checkpoints: PlanCheckpoint[] = [];

    // Intermediate mode: attach compact Stage 0 quick review on Week 1
    const stage0QuickReview =
      prefs.level === 'intermediate' && wIdx === 0 ? stage0Objs : undefined;
    if (stage0QuickReview) {
      estHours += 2.0;
    }

    // Domain Mini-Test checkpoint at the end of each official domain
    (['domain-1', 'domain-2', 'domain-3', 'domain-4', 'domain-5'] as DomainId[]).forEach((dId) => {
      if (lastWeekOfDomain.get(dId) === wIdx) {
        const dInfo = DOMAINS.find((d) => d.id === dId)!;
        checkpoints.push({
          id: `mini-${dId}-${weekNumber}`,
          kind: 'mini-test',
          label: `Domain Mini-Test · ${domainCodeTag(dId)} (25 phút)`,
          meta: `Kiểm tra tổng hợp ${dInfo.code} (${dInfo.weight}% đề thi)`,
          href: withBase('/exam'),
        });
        estHours += 0.5;
      }
    });

    // Subnetting trainer checkpoint when 0.1/0.4/1.3/1.4 appears
    if (codes.some((c) => SUBNETTING_CODES.has(c))) {
      checkpoints.push({
        id: `subnet-${weekNumber}`,
        kind: 'subnetting',
        label: 'Luyện tốc độ Subnetting IPv4/IPv6',
        meta: 'Mục tiêu < 45 giây/bài',
        href: withBase('/subnetting'),
      });
    }

    // Lab thực hành checkpoint
    const hasLabHeavy = items.some((it) =>
      it.objective.labTools.some((tool) => LAB_HEAVY_TOOLS.has(tool))
    );
    if (items.length === 0 || hasLabHeavy || wIdx % 2 === 1) {
      checkpoints.push({
        id: `lab-${weekNumber}`,
        kind: 'lab',
        label: 'Lab thực hành & Đấu dây mạng',
        meta: 'Packet Tracer / Simulator',
        href: withBase('/labs'),
      });
      estHours += items.length === 0 ? 4.0 : 1.0;
    }

    // Troubleshoot checkpoint
    if (items.length === 0 || codes.some((c) => TROUBLESHOOT_CODES.has(c))) {
      checkpoints.push({
        id: `ts-${weekNumber}`,
        kind: 'troubleshoot',
        label: 'Luyện Tìm lỗi (Troubleshoot)',
        meta: 'Đọc show output & khoanh vùng',
        href: withBase('/troubleshoot'),
      });
      estHours += 0.8;
    }

    // Build clean Vietnamese title & focus note
    let title = '';
    let focusBadge = '';
    let focusNote = '';

    if (items.length === 0) {
      title = 'Tuần củng cố Lab thực hành & Tìm lỗi';
      focusBadge = 'Củng cố thực hành';
      focusNote =
        'Dành trọn tuần để làm lại các bài Lab Packet Tracer, ôn Flashcard SM-2 và xử lý các câu trắc nghiệm từng làm sai.';
      checkpoints.push({
        id: `fc-sprint-${weekNumber}`,
        kind: 'flashcards',
        label: 'Ôn thẻ Flashcard SM-2 đến hạn',
        meta: 'Ghi nhớ cổng, timer & lệnh CLI',
        href: withBase('/flashcards'),
      });
    } else if (prefs.level === 'review' && items.every((it) => it.isFastRecap)) {
      title = `Rà soát nhanh ${codes[0]} – ${codes[codes.length - 1]}`;
      focusBadge = 'Rà soát nền tảng v1.1 → v2.0';
      focusNote =
        'Đọc lướt bảng tóm tắt, làm ngay quiz kiểm tra kiến thức cũ và chỉ dừng sâu ở bài có câu sai.';
    } else if (prefs.level === 'review' && items.some((it) => isNewV2Objective(it.objective.code))) {
      const v2Codes = items
        .filter((it) => isNewV2Objective(it.objective.code))
        .map((it) => it.objective.code)
        .join(', ');
      title =
        canonical && items.length <= 4
          ? canonical.title
          : `Trọng tâm Mới v2.0 & Lỗ hổng (${codes[0]} – ${codes[codes.length - 1]})`;
      focusBadge = `Ưu tiên v2.0 (${v2Codes})`;
      focusNote =
        canonical?.focus ??
        'Tập trung học kỹ phần mở rộng mới của CCNA 200-301 v2.0 và làm trọn bộ trắc nghiệm + tìm lỗi.';
    } else {
      title =
        canonical && domainIds.length <= 2
          ? canonical.title
          : `${domainShortLabel(primaryDomain)} (${codes[0]} – ${codes[codes.length - 1]})`;
      focusBadge =
        domainIds.length === 1
          ? domainShortLabel(primaryDomain)
          : `${domainCodeTag(domainIds[0])} → ${domainCodeTag(domainIds[domainIds.length - 1])}`;
      focusNote =
        canonical?.focus ??
        `Hoàn thành ${items.length} bài học mục tiêu ${codes.join(', ')} kết hợp làm đủ trắc nghiệm và lab đi kèm.`;
    }

    weeks.push({
      week: weekNumber,
      title,
      focusBadge,
      focusNote,
      domainIds,
      isReviewWeek: false,
      estimatedHours: Number(estHours.toFixed(1)),
      lessons: items,
      stage0QuickReview,
      checkpoints,
    });
  }

  // Final 1–2 weeks: Tổng ôn Cheat Sheet, Flashcard SM-2, vá lỗ hổng & 2–3 Full Mock Exams
  const flaggedReviewObjs = BLUEPRINT_OBJECTIVES.filter((o) => {
    if (!o.lessonSlug) return false;
    const m = masteryMap.get(o.lessonSlug);
    return m?.status === 'review';
  });

  const weakOrV2Spotlight = BLUEPRINT_OBJECTIVES.filter(
    (o) =>
      o.domainId !== 'stage-0' &&
      (weakDomainIds.has(o.domainId) || ['1.1', '2.4', '3.3', '4.6', '4.7', '5.1', '5.5'].includes(o.code))
  );

  const reviewLessonPool = (flaggedReviewObjs.length > 0 ? flaggedReviewObjs : weakOrV2Spotlight).slice(0, 6);

  if (reviewWeekCount === 2) {
    const penultimateWeek = studyWeekCount + 1;
    const finalWeek = studyWeekCount + 2;

    weeks.push({
      week: penultimateWeek,
      title: 'Tổng ôn Cheat Sheet, Flashcard SM-2 & Vá lỗ hổng',
      focusBadge: 'Tổng ôn giai đoạn 1',
      focusNote:
        'Rà soát toàn bộ bảng lệnh IOS, Subnetting, cổng giao thức, timer STP/OSPF/HSRP và làm đề Full Exam 120 phút đầu tiên để đo ngưỡng điểm.',
      domainIds: ['domain-1', 'domain-2', 'domain-3', 'domain-4', 'domain-5'],
      isReviewWeek: true,
      estimatedHours: Number(Math.max(6, Math.min(prefs.hoursPerWeek, 10)).toFixed(1)),
      lessons: reviewLessonPool.slice(0, 3).map((obj) => ({
        objective: obj,
        estimatedHours: 1.5,
        isFastRecap: true,
        isWeakPriority: weakDomainIds.has(obj.domainId),
      })),
      checkpoints: [
        {
          id: `cs-${penultimateWeek}`,
          kind: 'cheat-sheet',
          label: 'Tổng ôn Cheat Sheet & Bảng tra nhanh',
          meta: 'AD, Port, Timer, CLI cốt lõi',
          href: withBase('/cheat-sheet'),
        },
        {
          id: `fc-${penultimateWeek}`,
          kind: 'flashcards',
          label: 'Dọn sạch hàng đợi Flashcard SM-2',
          meta: 'Lặp lại ngắt quãng toàn bộ 5 Domain',
          href: withBase('/flashcards'),
        },
        {
          id: `ts-rev-${penultimateWeek}`,
          kind: 'troubleshoot',
          label: 'Tổng duyệt Ticket Tìm lỗi L2/L3/ACL',
          meta: 'Phản xạ đọc show output nhanh',
          href: withBase('/troubleshoot'),
        },
        {
          id: `exam-1-${penultimateWeek}`,
          kind: 'full-exam',
          label: 'Full Exam 120 phút — Đề số 1',
          meta: 'Chuẩn tỷ trọng 25/25/20/20/10%',
          href: withBase('/exam'),
        },
      ],
    });

    weeks.push({
      week: finalWeek,
      title: 'Chạy nước rút: 2–3 đề Full Exam 120 phút & Sẵn sàng đi thi',
      focusBadge: 'Chạy nước rút trước kỳ thi',
      focusNote:
        'Hoàn thành thêm 2 đề Full Exam 120 phút đạt ổn định >= 85% ở cả 5 Domain, ôn lại toàn bộ câu từng sai và nghỉ ngơi giữ đầu óc tỉnh táo.',
      domainIds: ['domain-1', 'domain-2', 'domain-3', 'domain-4', 'domain-5'],
      isReviewWeek: true,
      estimatedHours: Number(Math.max(6, Math.min(prefs.hoursPerWeek, 12)).toFixed(1)),
      lessons: reviewLessonPool.slice(3, 6).map((obj) => ({
        objective: obj,
        estimatedHours: 1.5,
        isFastRecap: true,
        isWeakPriority: weakDomainIds.has(obj.domainId),
      })),
      checkpoints: [
        {
          id: `exam-final-${finalWeek}`,
          kind: 'full-exam',
          label: '2–3 đề Full Exam 120 phút (>= 85%)',
          meta: 'Mô phỏng phòng thi thật không tài liệu',
          href: withBase('/exam'),
        },
        {
          id: `cs-final-${finalWeek}`,
          kind: 'cheat-sheet',
          label: 'Soát nhanh Cheat Sheet trước ngày thi',
          meta: 'Nhớ bảng v2.0 & Subnetting',
          href: withBase('/cheat-sheet'),
        },
        {
          id: `fc-final-${finalWeek}`,
          kind: 'flashcards',
          label: 'Flashcard SM-2 phiên cuối',
          meta: 'Giữ sắc bén bộ nhớ dài hạn',
          href: withBase('/flashcards'),
        },
      ],
    });
  } else {
    const finalWeek = studyWeekCount + 1;
    weeks.push({
      week: finalWeek,
      title: 'Tổng ôn Cheat Sheet, Flashcard SM-2 & 2–3 đề Full Exam 120 phút',
      focusBadge: 'Tuần tổng ôn & Thi thử',
      focusNote:
        'Hệ thống hóa toàn bộ 5 Domain qua Cheat Sheet & Flashcard SM-2, sau đó bấm giờ làm 2–3 đề Full Exam 120 phút cho tới khi đạt ổn định >= 85%.',
      domainIds: ['domain-1', 'domain-2', 'domain-3', 'domain-4', 'domain-5'],
      isReviewWeek: true,
      estimatedHours: Number(Math.max(8, Math.min(prefs.hoursPerWeek, 12)).toFixed(1)),
      lessons: reviewLessonPool.slice(0, 5).map((obj) => ({
        objective: obj,
        estimatedHours: 1.2,
        isFastRecap: true,
        isWeakPriority: weakDomainIds.has(obj.domainId),
      })),
      checkpoints: [
        {
          id: `cs-${finalWeek}`,
          kind: 'cheat-sheet',
          label: 'Tổng ôn Cheat Sheet CCNA v2.0',
          meta: 'Rà toàn bộ bảng tra cứu nhanh',
          href: withBase('/cheat-sheet'),
        },
        {
          id: `fc-${finalWeek}`,
          kind: 'flashcards',
          label: 'Ôn thẻ Flashcard SM-2',
          meta: 'Củng cố cổng, timer & lệnh CLI',
          href: withBase('/flashcards'),
        },
        {
          id: `exam-${finalWeek}`,
          kind: 'full-exam',
          label: '2–3 đề Full Exam 120 phút',
          meta: 'Đạt >= 85% tất cả 5 Domain',
          href: withBase('/exam'),
        },
      ],
    });
  }

  return weeks;
}

function StatusPill({ status }: { status: LessonStatus }) {
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] border border-emerald-500/30 bg-[var(--status-ok-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--status-ok)]">
        <CheckCircle2 className="h-3 w-3 shrink-0" /> Đã học
      </span>
    );
  }
  if (status === 'review') {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--status-warn)]">
        <AlertTriangle className="h-3 w-3 shrink-0" /> Ôn lại
      </span>
    );
  }
  if (status === 'in-progress') {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-blue)]">
        <Clock className="h-3 w-3 shrink-0" /> Đang học
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-1.5 py-0.5 text-[10px] font-medium text-muted">
      <Circle className="h-2.5 w-2.5 shrink-0" /> Chưa học
    </span>
  );
}

function CheckpointIcon({ kind }: { kind: PlanCheckpoint['kind'] }) {
  switch (kind) {
    case 'mini-test':
    case 'full-exam':
      return <FileCheck2 className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />;
    case 'lab':
      return <FlaskConical className="h-3.5 w-3.5 text-[var(--status-ok)] shrink-0" />;
    case 'troubleshoot':
      return <Wrench className="h-3.5 w-3.5 text-[var(--status-warn)] shrink-0" />;
    case 'subnetting':
      return <Target className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />;
    case 'flashcards':
      return <Layers className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />;
    case 'cheat-sheet':
      return <BookOpen className="h-3.5 w-3.5 text-[var(--status-ok)] shrink-0" />;
  }
}

export default function RoadmapPlanner() {
  const [progress, setProgress] = useState<StudyProgressState>(() => createEmptyProgress());
  const [prefs, setPrefs] = useState<RoadmapPrefs>(DEFAULT_PREFS);
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      const loaded = loadProgress();
      setProgress(loaded);
      if (loaded.roadmapPrefs) {
        setPrefs(loaded.roadmapPrefs);
      }
      setHydrated(true);
    };
    sync();
    window.addEventListener('ccna-progress-updated', sync);
    return () => window.removeEventListener('ccna-progress-updated', sync);
  }, []);

  const updatePrefs = (next: RoadmapPrefs) => {
    setPrefs(next);
    const updated = saveRoadmapPrefs(next);
    setProgress(updated);
  };

  // Pre-index practice item IDs per lesson slug for accurate 4-state mastery
  const exerciseIndex = useMemo(() => {
    const quizMap = new Map<string, string[]>();
    const tsMap = new Map<string, string[]>();
    const cliMap = new Map<string, string[]>();

    for (const q of ALL_QUIZZES) {
      const list = quizMap.get(q.lessonSlug) ?? [];
      list.push(q.id);
      quizMap.set(q.lessonSlug, list);
    }
    for (const t of ALL_TROUBLESHOOT) {
      const list = tsMap.get(t.lessonSlug) ?? [];
      list.push(t.id);
      tsMap.set(t.lessonSlug, list);
    }
    for (const c of ALL_CLI_DRILLS) {
      const list = cliMap.get(c.lessonSlug) ?? [];
      list.push(c.id);
      cliMap.set(c.lessonSlug, list);
    }

    return { quizMap, tsMap, cliMap };
  }, []);

  const masteryMap = useMemo(() => {
    const map = new Map<string, LessonMastery>();
    for (const obj of BLUEPRINT_OBJECTIVES) {
      if (!obj.lessonSlug) continue;
      map.set(
        obj.lessonSlug,
        getLessonMastery(
          progress,
          obj.lessonSlug,
          obj.code,
          exerciseIndex.quizMap.get(obj.lessonSlug) ?? [],
          exerciseIndex.tsMap.get(obj.lessonSlug) ?? [],
          exerciseIndex.cliMap.get(obj.lessonSlug) ?? []
        )
      );
    }
    return map;
  }, [progress, exerciseIndex]);

  const placement = progress.placementResult;

  const weakDomainSet = useMemo(() => {
    const set = new Set<string>(placement?.weakDomains ?? []);
    // Also detect weak domains dynamically from live quiz accuracy (< 70% with >= 3 attempts)
    for (const d of DOMAINS) {
      const codes = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === d.id).map((o) => o.code);
      const acc = getDomainAccuracy(progress, codes);
      if (acc.attempted >= 3 && acc.percent !== null && acc.percent < 70) {
        set.add(d.id);
      }
    }
    return set;
  }, [placement, progress]);

  const schedule = useMemo(
    () => buildWeeklySchedule(prefs, weakDomainSet, masteryMap),
    [prefs, weakDomainSet, masteryMap]
  );

  // Overall progress metrics (35 total lessons)
  const overallMetrics = useMemo(() => {
    let done = 0;
    let inProgress = 0;
    let review = 0;
    for (const obj of BLUEPRINT_OBJECTIVES) {
      if (!obj.lessonSlug) continue;
      const st = masteryMap.get(obj.lessonSlug)?.status ?? 'unstarted';
      if (st === 'done') done += 1;
      else if (st === 'in-progress') inProgress += 1;
      else if (st === 'review') review += 1;
    }
    const total = BLUEPRINT_OBJECTIVES.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { done, inProgress, review, total, pct };
  }, [masteryMap]);

  // Domain health bars (completion + quiz accuracy via getDomainAccuracy)
  const domainHealth = useMemo(() => {
    return DOMAINS.map((domain) => {
      const objs = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === domain.id);
      const codes = objs.map((o) => o.code);
      const doneCount = objs.filter(
        (o) => o.lessonSlug && masteryMap.get(o.lessonSlug)?.status === 'done'
      ).length;
      const completionPct = objs.length === 0 ? 0 : Math.round((doneCount / objs.length) * 100);
      const accuracy = getDomainAccuracy(progress, codes);
      const isPlacementWeak = placement?.weakDomains.includes(domain.id) ?? false;
      return {
        domain,
        doneCount,
        totalCount: objs.length,
        completionPct,
        accuracy,
        isPlacementWeak,
      };
    });
  }, [masteryMap, progress, placement]);

  // Auto-detect first incomplete week ("Tuần hiện tại gợi ý")
  const suggestedWeek = useMemo(() => {
    for (const w of schedule) {
      if (w.isReviewWeek) continue;
      const allLessons = [...(w.stage0QuickReview ?? []), ...w.lessons.map((l) => l.objective)];
      const hasIncomplete = allLessons.some(
        (obj) => obj.lessonSlug && masteryMap.get(obj.lessonSlug)?.status !== 'done'
      );
      if (hasIncomplete) return w;
    }
    return schedule[schedule.length - 1] ?? null;
  }, [schedule, masteryMap]);

  const nextLessonInSuggestedWeek = useMemo(() => {
    if (!suggestedWeek) return null;
    for (const item of suggestedWeek.lessons) {
      const slug = item.objective.lessonSlug;
      if (slug && masteryMap.get(slug)?.status !== 'done') {
        return item.objective;
      }
    }
    return suggestedWeek.lessons[0]?.objective ?? null;
  }, [suggestedWeek, masteryMap]);

  const totalBudgetHours = prefs.weeks * prefs.hoursPerWeek;
  const totalEstimatedPlanHours = useMemo(
    () => Math.round(schedule.reduce((sum, w) => sum + w.estimatedHours, 0)),
    [schedule]
  );

  const pacingStatus = useMemo(() => {
    const ratio = totalBudgetHours / Math.max(1, totalEstimatedPlanHours);
    if (ratio >= 1.15) {
      return {
        label: 'Nhịp thoải mái',
        tone: 'text-[var(--status-ok)] border-emerald-500/30 bg-[var(--status-ok-soft)]',
        hint: 'Dư thời gian làm thêm Lab thực chiến và ôn Flashcard sâu.',
      };
    }
    if (ratio >= 0.85) {
      return {
        label: 'Nhịp chuẩn cân bằng',
        tone: 'text-[var(--accent-blue)] border-blue-500/35 bg-[var(--accent-blue-soft)]',
        hint: 'Khớp sát với tổng khối lượng lý thuyết, Lab và Mini-Test.',
      };
    }
    return {
      label: 'Cường độ cao (Cấp tốc)',
      tone: 'text-[var(--status-warn)] border-amber-500/35 bg-[var(--status-warn-soft)]',
      hint: 'Nên tăng giờ/tuần hoặc kéo dài số tuần để kịp thực hành Lab.',
    };
  }, [totalBudgetHours, totalEstimatedPlanHours]);

  const examDateStats = useMemo(() => computeExamDateStats(prefs.examDate), [prefs.examDate]);

  const visibleWeeks = useMemo(() => {
    return schedule.filter((w) => {
      if (domainFilter !== 'all' && !w.isReviewWeek && !w.domainIds.includes(domainFilter)) {
        return false;
      }
      if (onlyIncomplete) {
        if (w.isReviewWeek) return true;
        return w.lessons.some(
          (l) => l.objective.lessonSlug && masteryMap.get(l.objective.lessonSlug)?.status !== 'done'
        );
      }
      return true;
    });
  }, [schedule, domainFilter, onlyIncomplete, masteryMap]);

  const handleExamDateChange = (rawValue: string) => {
    if (!rawValue) {
      updatePrefs({ ...prefs, examDate: undefined });
      return;
    }
    const stats = computeExamDateStats(rawValue);
    if (!stats) {
      updatePrefs({ ...prefs, examDate: rawValue });
      return;
    }
    updatePrefs({
      ...prefs,
      examDate: rawValue,
      weeks: stats.clampedWeeks,
    });
  };

  const handleWeeksSliderChange = (nextWeeks: number) => {
    const clamped = Math.max(4, Math.min(24, Math.round(nextWeeks)));
    updatePrefs({
      ...prefs,
      examDate: undefined,
      weeks: clamped,
    });
  };

  const handleHoursSliderChange = (nextHours: number) => {
    const clamped = Math.max(4, Math.min(25, Math.round(nextHours)));
    updatePrefs({
      ...prefs,
      hoursPerWeek: clamped,
    });
  };

  const handleLevelChange = (nextLevel: RoadmapPrefs['level']) => {
    updatePrefs({
      ...prefs,
      level: nextLevel,
    });
  };

  const scrollToWeek = (weekNum: number) => {
    const el = document.getElementById(`roadmap-week-${weekNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Top Summary Strip: Suggested Current Week + Overall Progress + Domain Health */}
      <section className="grid gap-4 lg:grid-cols-12" aria-label="Tóm tắt tiến độ và sức khỏe các Domain">
        {/* Left: Current Suggested Week + Overall 35-lesson Progress */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rbp-shell flex-1">
            <div className="rbp-inner h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                    <Compass className="h-3.5 w-3.5" /> TUẦN HIỆN TẠI GỢI Ý
                  </span>
                  {suggestedWeek && (
                    <span className="font-mono text-xs text-muted tabular-nums">
                      Tuần {suggestedWeek.week}/{schedule.length}
                    </span>
                  )}
                </div>

                {suggestedWeek ? (
                  <div className="space-y-1.5">
                    <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
                      Tuần {suggestedWeek.week}: {suggestedWeek.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {suggestedWeek.focusNote}
                    </p>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {nextLessonInSuggestedWeek?.lessonSlug && (
                    <a
                      href={withBase(`/lessons/${nextLessonInSuggestedWeek.lessonSlug}`)}
                      className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
                    >
                      Học tiếp bài {nextLessonInSuggestedWeek.code}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {suggestedWeek && (
                    <button
                      type="button"
                      onClick={() => scrollToWeek(suggestedWeek.week)}
                      className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
                    >
                      Nhảy tới Tuần {suggestedWeek.week}
                    </button>
                  )}
                </div>
              </div>

              {/* Overall progress bar */}
              <div className="border-t border-[var(--hairline)] pt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">Tổng tiến độ giáo trình</span>
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {overallMetrics.done}/{overallMetrics.total} bài ({overallMetrics.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--control-bg)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-blue)] transition-all duration-300"
                    style={{ width: `${overallMetrics.pct}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-muted tabular-nums">
                  <span className="text-[var(--status-ok)]">Đã học: {overallMetrics.done}</span>
                  <span>· Đang học: {overallMetrics.inProgress}</span>
                  {overallMetrics.review > 0 && (
                    <span className="text-[var(--status-warn)]">· Cần ôn lại: {overallMetrics.review}</span>
                  )}
                  <span>· Còn lại: {overallMetrics.total - overallMetrics.done}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Domain Health Bars (Completion + Quiz Accuracy via getDomainAccuracy) */}
        <div className="lg:col-span-7">
          <div className="rbp-shell h-full">
            <div className="rbp-inner h-full p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Sức khỏe 6 học phần (Tiến độ bài học &amp; Độ chính xác Quiz)
                  </h2>
                  <p className="text-xs text-muted">
                    Kết hợp hoàn thành bài học với tỷ lệ làm đúng trắc nghiệm theo từng Domain.
                  </p>
                </div>
                <span className="font-mono text-[11px] text-muted">
                  {hydrated ? 'Đồng bộ cục bộ' : 'Đang tải...'}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {domainHealth.map(({ domain, doneCount, totalCount, completionPct, accuracy, isPlacementWeak }) => {
                  const accColor =
                    accuracy.percent === null
                      ? 'text-muted'
                      : accuracy.percent >= 80
                        ? 'text-[var(--status-ok)]'
                        : accuracy.percent >= 65
                          ? 'text-[var(--status-warn)]'
                          : 'text-[var(--status-err)]';

                  return (
                    <div
                      key={domain.id}
                      className={`rounded-[13px] border p-3.5 space-y-2 transition-colors ${
                        isPlacementWeak
                          ? 'border-amber-500/40 bg-[var(--status-warn-soft)]/50'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                              {domain.code}
                            </span>
                            {domain.weight > 0 ? (
                              <span className="font-mono text-[10px] text-muted">{domain.weight}%</span>
                            ) : (
                              <span className="font-mono text-[10px] text-muted">GĐ 0</span>
                            )}
                            {isPlacementWeak && (
                              <span className="rounded-[5px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-warn)]">
                                Ưu tiên ôn
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-ink truncate">
                            {domain.titleVi.replace('Giai đoạn 0 – ', '')}
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold text-ink tabular-nums shrink-0">
                          {doneCount}/{totalCount}
                        </span>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--control-bg)]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${completionPct}%`,
                            backgroundColor:
                              completionPct === 100
                                ? 'var(--status-ok)'
                                : isPlacementWeak
                                  ? 'var(--status-warn)'
                                  : 'var(--accent-blue)',
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                        <span className="text-muted">Hoàn thành {completionPct}%</span>
                        <span className={`font-medium ${accColor}`}>
                          {accuracy.percent !== null
                            ? `Quiz: ${accuracy.percent}% (${accuracy.correct}/${accuracy.attempted})`
                            : 'Quiz: Chưa làm'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Placement Test CTA / Live Result Banner */}
      <section className="rbp-shell" aria-label="Đánh giá đầu vào">
        <div className="rbp-inner p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {placement ? (
            <>
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-ok)]">
                    <Award className="h-3.5 w-3.5" /> ĐÃ ĐÁNH GIÁ ĐẦU VÀO · {placement.scorePercent}%
                  </span>
                  <span className="font-mono text-xs text-muted">Ngày {placement.date}</span>
                  <span className="rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-blue)]">
                    Gợi ý: {LEVEL_META[placement.recommendedLevel].title}
                  </span>
                </div>
                <p className="text-sm text-muted">
                  {placement.weakDomains.length > 0 ? (
                    <>
                      Lộ trình bên dưới đang tự động đánh dấu và ưu tiên bổ sung thời lượng cho các học phần cần củng cố:{' '}
                      <strong className="text-ink">
                        {placement.weakDomains
                          .map((id) => domainCodeTag(id as DomainId))
                          .join(', ')}
                      </strong>
                      .
                    </>
                  ) : (
                    'Bạn đạt kết quả đồng đều ở cả Giai đoạn 0 và 5 Domain — có thể tập trung các mục tiêu Mới v2.0 và Thi thử 120 phút.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {prefs.level !== placement.recommendedLevel && (
                  <button
                    type="button"
                    onClick={() => handleLevelChange(placement.recommendedLevel)}
                    className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
                  >
                    Áp dụng mức gợi ý ({LEVEL_META[placement.recommendedLevel].badge})
                  </button>
                )}
                <a
                  href={withBase('/placement')}
                  className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
                >
                  Làm lại bài Đánh giá →
                </a>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                  <Sparkles className="h-3.5 w-3.5" /> GỢI Ý XUẤT PHÁT CHÍNH XÁC
                </div>
                <h2 className="text-base sm:text-lg font-semibold text-ink">
                  Chưa rõ trình độ? Làm bài Đánh giá đầu vào 20 câu (10 phút)
                </h2>
                <p className="text-xs sm:text-sm text-muted">
                  Kiểm tra nhanh Giai đoạn 0 và cả 5 Domain (không chấm phạt) để hệ thống tự khoanh vùng Domain yếu và đề xuất đúng điểm bắt đầu.
                </p>
              </div>
              <a
                href={withBase('/placement')}
                className="rbp-btn-primary h-10 rounded-[11px] px-4 text-xs sm:text-sm shrink-0"
              >
                Làm bài Đánh giá đầu vào <ArrowRight className="h-4 w-4" />
              </a>
            </>
          )}
        </div>
      </section>

      {/* 3. Interactive Plan Generator Card */}
      <section className="rbp-shell-lg" aria-label="Bộ tạo lộ trình cá nhân hóa">
        <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-5">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
                Tùy chỉnh kế hoạch học tập cá nhân
              </h2>
              <p className="text-xs sm:text-sm text-muted">
                Mọi thay đổi được lưu tự động trên trình duyệt và tự chia lại lịch trình tuần + các mốc kiểm tra.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-mono text-xs font-medium ${pacingStatus.tone}`}
              >
                {pacingStatus.label} · {totalBudgetHours}h quỹ / ~{totalEstimatedPlanHours}h dự kiến
              </span>
              <button
                type="button"
                onClick={() => updatePrefs(DEFAULT_PREFS)}
                className="rbp-btn-secondary h-8 rounded-[9px] px-3 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Mặc định
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Input 1: Exam Date OR Number of Weeks */}
            <div className="lg:col-span-6 space-y-4 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 sm:p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="roadmap-exam-date"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                    Ngày thi mục tiêu (tự tính số tuần, 4–26 tuần)
                  </label>
                  {prefs.examDate && (
                    <button
                      type="button"
                      onClick={() => handleExamDateChange('')}
                      aria-label="Xóa ngày thi mục tiêu"
                      className="inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11px] text-muted hover:bg-[var(--control-bg)] hover:text-ink cursor-pointer"
                    >
                      <X className="h-3 w-3" /> Xóa ngày
                    </button>
                  )}
                </div>
                <input
                  id="roadmap-exam-date"
                  type="date"
                  min={todayIso()}
                  value={prefs.examDate ?? ''}
                  onChange={(e) => handleExamDateChange(e.target.value)}
                  className="w-full h-10 rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg)] px-3 font-mono text-sm text-ink focus:border-[var(--accent-blue)]"
                />
                {examDateStats && (
                  <p className="text-[11px] font-mono text-muted tabular-nums">
                    {examDateStats.valid ? (
                      <>
                        Còn <strong className="text-ink">{examDateStats.daysLeft} ngày</strong> (~{examDateStats.rawWeeks} tuần)
                        {examDateStats.rawWeeks !== examDateStats.clampedWeeks
                          ? ` → tự giới hạn trong khung ${examDateStats.clampedWeeks} tuần.`
                          : ` → chia lịch ${examDateStats.clampedWeeks} tuần.`}
                      </>
                    ) : (
                      <span className="text-[var(--status-warn)]">
                        Ngày chọn đang ở quá khứ/hôm nay — tự chuyển về khung tối thiểu 4 tuần.
                      </span>
                    )}
                  </p>
                )}
              </div>

              <div className="border-t border-[var(--hairline)] pt-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="roadmap-weeks" className="text-xs font-semibold text-ink">
                    Hoặc chọn trực tiếp số tuần học (4–24 tuần)
                  </label>
                  <span className="rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-blue)] tabular-nums">
                    {prefs.weeks} tuần
                  </span>
                </div>
                <input
                  id="roadmap-weeks"
                  type="range"
                  min={4}
                  max={24}
                  step={1}
                  value={Math.min(24, Math.max(4, prefs.weeks))}
                  onChange={(e) => handleWeeksSliderChange(Number(e.target.value))}
                  className="w-full accent-[var(--accent-blue)] cursor-pointer"
                />
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-muted font-mono">
                  {[6, 10, 14, 18, 24].map((wPreset) => (
                    <button
                      key={wPreset}
                      type="button"
                      onClick={() => handleWeeksSliderChange(wPreset)}
                      className={`rounded-[7px] border px-2 py-0.5 cursor-pointer transition-colors ${
                        prefs.weeks === wPreset && !prefs.examDate
                          ? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)] font-semibold'
                          : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                      }`}
                    >
                      {wPreset}w
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Input 2: Hours per Week */}
            <div className="lg:col-span-6 space-y-4 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 sm:p-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="roadmap-hours"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink"
                  >
                    <Clock className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                    Số giờ học mỗi tuần (4–25 giờ)
                  </label>
                  <span className="rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-blue)] tabular-nums">
                    {prefs.hoursPerWeek} giờ/tuần
                  </span>
                </div>
                <input
                  id="roadmap-hours"
                  type="range"
                  min={4}
                  max={25}
                  step={1}
                  value={prefs.hoursPerWeek}
                  onChange={(e) => handleHoursSliderChange(Number(e.target.value))}
                  className="w-full accent-[var(--accent-blue)] cursor-pointer"
                />
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  {[6, 10, 14, 20].map((hPreset) => (
                    <button
                      key={hPreset}
                      type="button"
                      onClick={() => handleHoursSliderChange(hPreset)}
                      className={`rounded-[7px] border px-2.5 py-1 cursor-pointer transition-colors ${
                        prefs.hoursPerWeek === hPreset
                          ? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)] font-semibold'
                          : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                      }`}
                    >
                      {hPreset}h/tuần
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] p-3.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Tổng quỹ học ước tính</span>
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {prefs.weeks} tuần × {prefs.hoursPerWeek}h = {totalBudgetHours} giờ
                  </span>
                </div>
                <p className="text-xs text-muted">{pacingStatus.hint}</p>
              </div>
            </div>
          </div>

          {/* Input 3: Current Level Radio Cards */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold text-ink">
              Trình độ hiện tại (tự động điều chỉnh cấu trúc học phần)
            </legend>
            <div className="grid gap-3 md:grid-cols-3">
              {(['beginner', 'intermediate', 'review'] as const).map((lvl) => {
                const meta = LEVEL_META[lvl];
                const selected = prefs.level === lvl;
                const isRecommended = placement?.recommendedLevel === lvl;
                const inputId = `roadmap-level-${lvl}`;
                return (
                  <label
                    key={lvl}
                    htmlFor={inputId}
                    className={`relative flex flex-col justify-between gap-2.5 rounded-[14px] border p-4 cursor-pointer transition-colors ${
                      selected
                        ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)]'
                        : 'border-[var(--hairline)] bg-[var(--shell-bg)] hover:border-[var(--hairline-strong)]'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name="roadmap-level"
                      value={lvl}
                      checked={selected}
                      onChange={() => handleLevelChange(lvl)}
                      className="sr-only"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                          {meta.badge}
                        </span>
                        {isRecommended && (
                          <span className="rounded-[5px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-ok)]">
                            Khuyên dùng
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-ink">{meta.title}</div>
                      <p className="text-xs text-muted leading-relaxed">{meta.subtitle}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      </section>

      {/* 4. Schedule Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`rounded-[9px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              domainFilter === 'all'
                ? 'bg-[var(--fg)] text-[var(--bg)]'
                : 'text-muted hover:text-ink'
            }`}
          >
            Tất cả ({schedule.length} tuần)
          </button>
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDomainFilter(d.id)}
              className={`rounded-[9px] px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                domainFilter === d.id
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {domainCodeTag(d.id)}
            </button>
          ))}
        </div>

        <label
          htmlFor="roadmap-only-incomplete"
          className="inline-flex items-center gap-2 rounded-[11px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-3 py-1.5 text-xs font-medium text-ink cursor-pointer select-none"
        >
          <input
            id="roadmap-only-incomplete"
            type="checkbox"
            checked={onlyIncomplete}
            onChange={(e) => setOnlyIncomplete(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--accent-blue)] cursor-pointer"
          />
          Chỉ hiện tuần chưa hoàn thành
        </label>
      </div>

      {/* 5. Weekly Roadmap Timeline Cards */}
      <section className="space-y-4" aria-label="Danh sách lịch trình theo từng tuần">
        {visibleWeeks.map((week) => {
          const lessonObjs = week.lessons.map((l) => l.objective);
          const doneInWeek = lessonObjs.filter(
            (obj) => obj.lessonSlug && masteryMap.get(obj.lessonSlug)?.status === 'done'
          ).length;
          const totalInWeek = lessonObjs.length;
          const weekDonePct = totalInWeek === 0 ? 0 : Math.round((doneInWeek / totalInWeek) * 100);
          const isSuggested = suggestedWeek?.week === week.week;
          const isOverBudget = week.estimatedHours > prefs.hoursPerWeek * 1.15;
          const allDone = totalInWeek > 0 && doneInWeek === totalInWeek && !week.isReviewWeek;

          return (
            <article
              key={week.week}
              id={`roadmap-week-${week.week}`}
              className="rbp-shell scroll-mt-32"
            >
              <div
                className={`rbp-inner p-5 sm:p-6 space-y-4 ${
                  isSuggested ? 'ring-1 ring-[var(--accent-blue)]/50' : ''
                }`}
              >
                {/* Week Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-[7px] px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                          week.isReviewWeek
                            ? 'border border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                            : 'border border-blue-500/35 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                        }`}
                      >
                        Tuần {String(week.week).padStart(2, '0')}
                      </span>
                      <span className="rounded-[7px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted">
                        {week.focusBadge}
                      </span>
                      {isSuggested && (
                        <span className="rounded-[7px] bg-[var(--fg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg)]">
                          Tuần hiện tại
                        </span>
                      )}
                      {allDone && (
                        <span className="inline-flex items-center gap-1 rounded-[7px] border border-emerald-500/30 bg-[var(--status-ok-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-ok)]">
                          <CheckCircle2 className="h-3 w-3" /> Xong tuần
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold tracking-[-0.02em] text-ink">
                      {week.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-3xl">
                      {week.focusNote}
                    </p>
                  </div>

                  {/* Hours vs Budget + Completion counter */}
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-mono text-xs font-medium tabular-nums ${
                        isOverBudget
                          ? 'border-amber-500/35 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 opacity-80" />
                      ~{week.estimatedHours}h / {prefs.hoursPerWeek}h quỹ
                    </div>
                    {totalInWeek > 0 && (
                      <div className="flex items-center gap-2 font-mono text-xs text-muted tabular-nums">
                        <span>
                          Tiến độ: <strong className="text-ink">{doneInWeek}/{totalInWeek}</strong> bài
                        </span>
                        <span className="hidden sm:inline">({weekDonePct}%)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Intermediate Stage 0 Fast-Review Strip (Week 1) */}
                {week.stage0QuickReview && week.stage0QuickReview.length > 0 && (
                  <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink">
                        Buổi rà soát nhanh Giai đoạn 0 (~2h · Bỏ qua nếu đã nắm chắc)
                      </span>
                      <span className="font-mono text-[11px] text-muted">0.1 – 0.6</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {week.stage0QuickReview.map((obj) => {
                        const status: LessonStatus = obj.lessonSlug
                          ? masteryMap.get(obj.lessonSlug)?.status ?? 'unstarted'
                          : 'unstarted';
                        return (
                          <a
                            key={obj.code}
                            href={obj.lessonSlug ? withBase(`/lessons/${obj.lessonSlug}`) : withBase('/lessons')}
                            className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1 text-xs text-ink hover:border-[var(--accent-blue)] transition-colors"
                          >
                            <span className="font-mono font-semibold text-[var(--accent-blue)]">
                              {obj.code}
                            </span>
                            <span className="truncate max-w-[180px]">{obj.lessonTitle}</span>
                            <StatusPill status={status} />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Lesson Chips Grid */}
                {week.lessons.length > 0 && (
                  <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                    {week.lessons.map((item) => {
                      const obj = item.objective;
                      const status: LessonStatus = obj.lessonSlug
                        ? masteryMap.get(obj.lessonSlug)?.status ?? 'unstarted'
                        : 'unstarted';
                      const isNewV2 = isNewV2Objective(obj.code);
                      return (
                        <a
                          key={`${week.week}-${obj.code}`}
                          href={obj.lessonSlug ? withBase(`/lessons/${obj.lessonSlug}`) : withBase('/lessons')}
                          className={`group flex flex-col justify-between gap-2.5 rounded-[13px] border p-3.5 transition-colors ${
                            status === 'done'
                              ? 'border-emerald-500/25 bg-[var(--status-ok-soft)]/30 hover:border-emerald-500/45'
                              : status === 'review'
                                ? 'border-amber-500/35 bg-[var(--status-warn-soft)]/35 hover:border-amber-500/55'
                                : 'border-[var(--hairline)] bg-[var(--shell-bg)] hover:border-[var(--accent-blue)]'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                                  {obj.code}
                                </span>
                                {isNewV2 && (
                                  <span className="rounded-[6px] border border-blue-500/40 bg-[var(--accent-blue-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
                                    Mới v2.0
                                  </span>
                                )}
                                {item.isWeakPriority && (
                                  <span className="rounded-[6px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-warn)]">
                                    Điểm yếu
                                  </span>
                                )}
                                {item.isFastRecap && !week.isReviewWeek && (
                                  <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-muted">
                                    Rà soát
                                  </span>
                                )}
                              </div>
                              <StatusPill status={status} />
                            </div>
                            <div className="text-xs sm:text-[13px] font-medium text-ink group-hover:text-[var(--accent-blue)] transition-colors leading-snug">
                              {obj.lessonTitle}
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-muted">
                            <span>~{item.estimatedHours}h · {obj.labTools[0] ?? 'Lý thuyết'}</span>
                            <span className="text-[var(--accent-blue)] opacity-80 group-hover:opacity-100">
                              Mở bài →
                            </span>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}

                {/* Checkpoints Strip (Mini-Test / Labs / Troubleshoot / Cheat Sheet / Flashcards / Full Exam) */}
                {week.checkpoints.length > 0 && (
                  <div className="border-t border-[var(--hairline)] pt-3.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted mr-1">
                      Mốc thực hành &amp; kiểm tra:
                    </span>
                    {week.checkpoints.map((cp) => (
                      <a
                        key={cp.id}
                        href={cp.href}
                        className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-ink hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] transition-colors"
                      >
                        <CheckpointIcon kind={cp.kind} />
                        <span>{cp.label}</span>
                        <span className="hidden sm:inline font-mono text-[10px] text-muted">
                          · {cp.meta}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {visibleWeeks.length === 0 && (
          <div className="rbp-shell">
            <div className="rbp-inner p-8 text-center space-y-3">
              <p className="text-sm font-medium text-ink">
                Không có tuần nào khớp bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDomainFilter('all');
                  setOnlyIncomplete(false);
                }}
                className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs"
              >
                Hiện toàn bộ {schedule.length} tuần
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
