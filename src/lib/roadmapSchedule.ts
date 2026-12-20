import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  WEEKLY_ROADMAP,
  isNewV2Objective,
  type BlueprintObjective,
  type DomainId,
} from '../data/blueprint.ts';
import { todayIso, type LessonMastery, type RoadmapPrefs } from './storage.ts';

// Shared by the exam-date clamp, the schedule builder and the weeks slider.
export const ROADMAP_MIN_WEEKS = 4;
export const ROADMAP_MAX_WEEKS = 26;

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

export interface PlanCheckpoint {
  id: string;
  kind: 'mini-test' | 'lab' | 'troubleshoot' | 'subnetting' | 'cheat-sheet' | 'flashcards' | 'full-exam';
  label: string;
  meta: string;
  href: string; // app path without BASE_URL; wrap with withBase() when rendering
}

export interface GeneratedWeek {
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

export function computeExamDateStats(
  examDateIso?: string,
  todayIsoStr: string = todayIso()
): {
  valid: boolean;
  daysLeft: number;
  rawWeeks: number;
  clampedWeeks: number;
} | null {
  if (!examDateIso) return null;
  const target = parseIsoDateLocal(examDateIso);
  const today = parseIsoDateLocal(todayIsoStr);
  if (!target || !today) return null;
  const daysLeft = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  const rawWeeks = Math.max(1, Math.ceil(daysLeft / 7));
  const clampedWeeks = Math.max(ROADMAP_MIN_WEEKS, Math.min(ROADMAP_MAX_WEEKS, rawWeeks));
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

export function domainCodeTag(domainId: DomainId): string {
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

export function buildWeeklySchedule(
  prefs: RoadmapPrefs,
  weakDomainIds: Set<string>,
  masteryMap: Map<string, LessonMastery>
): GeneratedWeek[] {
  const totalWeeks = Math.max(ROADMAP_MIN_WEEKS, Math.min(ROADMAP_MAX_WEEKS, Math.round(prefs.weeks)));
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
          href: '/exam',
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
        href: '/subnetting',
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
        href: '/labs',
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
        href: '/troubleshoot',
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
        href: '/flashcards',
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
          href: '/cheat-sheet',
        },
        {
          id: `fc-${penultimateWeek}`,
          kind: 'flashcards',
          label: 'Dọn sạch hàng đợi Flashcard SM-2',
          meta: 'Lặp lại ngắt quãng toàn bộ 5 Domain',
          href: '/flashcards',
        },
        {
          id: `ts-rev-${penultimateWeek}`,
          kind: 'troubleshoot',
          label: 'Tổng duyệt Ticket Tìm lỗi L2/L3/ACL',
          meta: 'Phản xạ đọc show output nhanh',
          href: '/troubleshoot',
        },
        {
          id: `exam-1-${penultimateWeek}`,
          kind: 'full-exam',
          label: 'Full Exam 120 phút — Đề số 1',
          meta: 'Chuẩn tỷ trọng 25/25/20/20/10%',
          href: '/exam',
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
          href: '/exam',
        },
        {
          id: `cs-final-${finalWeek}`,
          kind: 'cheat-sheet',
          label: 'Soát nhanh Cheat Sheet trước ngày thi',
          meta: 'Nhớ bảng v2.0 & Subnetting',
          href: '/cheat-sheet',
        },
        {
          id: `fc-final-${finalWeek}`,
          kind: 'flashcards',
          label: 'Flashcard SM-2 phiên cuối',
          meta: 'Giữ sắc bén bộ nhớ dài hạn',
          href: '/flashcards',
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
          href: '/cheat-sheet',
        },
        {
          id: `fc-${finalWeek}`,
          kind: 'flashcards',
          label: 'Ôn thẻ Flashcard SM-2',
          meta: 'Củng cố cổng, timer & lệnh CLI',
          href: '/flashcards',
        },
        {
          id: `exam-${finalWeek}`,
          kind: 'full-exam',
          label: '2–3 đề Full Exam 120 phút',
          meta: 'Đạt >= 85% tất cả 5 Domain',
          href: '/exam',
        },
      ],
    });
  }

  return weeks;
}
