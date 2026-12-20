import { BLUEPRINT_OBJECTIVES, type DomainId } from '../data/blueprint.ts';
import { isQuizAnswerCorrect, type QuizOptionId, type QuizQuestion } from '../data/exerciseTypes.ts';
import { todayIso, type PlacementResult } from './storage.ts';

export const PLACEMENT_QUOTA: ReadonlyArray<{ domainId: DomainId; count: number; shortLabel: string }> = [
  { domainId: 'stage-0', count: 4, shortLabel: 'GĐ 0 · Nền tảng' },
  { domainId: 'domain-1', count: 4, shortLabel: 'Domain 1 · Hạ tầng (25%)' },
  { domainId: 'domain-2', count: 3, shortLabel: 'Domain 2 · Switching (25%)' },
  { domainId: 'domain-3', count: 3, shortLabel: 'Domain 3 · Routing (20%)' },
  { domainId: 'domain-4', count: 3, shortLabel: 'Domain 4 · Dịch vụ & Bảo mật (20%)' },
  { domainId: 'domain-5', count: 3, shortLabel: 'Domain 5 · AI & NetOps (10%)' },
];

const V2_PRIORITY_SLUGS = [
  '5-1-vai-tro-agentic-ai-trong-netops',
  '5-2-thiet-ke-prompt-generative-ai-netops',
  '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
  '5-5-tu-dong-hoa-mang-voi-ansible',
  '4-7-bao-mat-layer-2-switch',
  '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
];

function getFirstLessonSlugForDomain(domainId: DomainId): string {
  const found = BLUEPRINT_OBJECTIVES.find((o) => o.domainId === domainId && o.lessonSlug);
  return found?.lessonSlug ?? '0-1-he-nhi-phan-thap-luc-phan';
}

export function evaluatePlacement(
  questions: QuizQuestion[],
  answers: Record<string, QuizOptionId | QuizOptionId[]>,
  today: string = todayIso()
): PlacementResult {
  const byDomain: Record<string, { correct: number; total: number }> = {};
  for (const { domainId } of PLACEMENT_QUOTA) {
    byDomain[domainId] = { correct: 0, total: 0 };
  }

  let totalCorrect = 0;
  for (const q of questions) {
    if (!byDomain[q.domainId]) byDomain[q.domainId] = { correct: 0, total: 0 };
    byDomain[q.domainId].total += 1;
    if (isQuizAnswerCorrect(q, answers[q.id])) {
      totalCorrect += 1;
      byDomain[q.domainId].correct += 1;
    }
  }

  const scorePercent =
    questions.length === 0 ? 0 : Math.round((totalCorrect / questions.length) * 100);

  const stage0Stats = byDomain['stage-0'] ?? { correct: 0, total: 0 };
  const stage0Pct =
    stage0Stats.total === 0 ? 0 : Math.round((stage0Stats.correct / stage0Stats.total) * 100);

  const officialDomainIds: DomainId[] = [
    'domain-1',
    'domain-2',
    'domain-3',
    'domain-4',
    'domain-5',
  ];

  // Collect weak domains: Stage 0 < 75%, Official Domains 1–5 < 70%
  const weakDomains: string[] = [];
  if (stage0Pct < 75) {
    weakDomains.push('stage-0');
  }
  const weakOfficialDomains: DomainId[] = [];
  for (const dId of officialDomainIds) {
    const st = byDomain[dId];
    if (st && st.total > 0) {
      const pct = Math.round((st.correct / st.total) * 100);
      if (pct < 70) {
        weakDomains.push(dId);
        weakOfficialDomains.push(dId);
      }
    }
  }

  let recommendedLevel: PlacementResult['recommendedLevel'];
  let recommendedStartSlug: string;

  if (stage0Pct < 75) {
    recommendedLevel = 'beginner';
    recommendedStartSlug = '0-1-he-nhi-phan-thap-luc-phan';
  } else if (scorePercent < 70) {
    recommendedLevel = 'intermediate';
    const firstWeakDomain = weakOfficialDomains[0] ?? 'domain-1';
    recommendedStartSlug = getFirstLessonSlugForDomain(firstWeakDomain);
  } else {
    recommendedLevel = 'review';
    if (weakOfficialDomains.length > 0) {
      recommendedStartSlug = getFirstLessonSlugForDomain(weakOfficialDomains[0]);
    } else {
      recommendedStartSlug = V2_PRIORITY_SLUGS[0];
    }
  }

  return {
    date: today,
    scorePercent,
    recommendedStartSlug,
    recommendedLevel,
    weakDomains,
    byDomain,
  };
}
