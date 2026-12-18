import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { BLUEPRINT_OBJECTIVES } from '@/data/blueprint';
import { GLOSSARY } from '@/data/glossary';
import { PRACTICAL_LABS } from '@/data/practicalLabs';
import { withBase } from '@/lib/url';

/**
 * Extracts compact, deduplicated searchable vocabulary from the entire lesson markdown
 * (stripping inline SVG diagrams & URLs so every technical term like "Bitwise", IOS commands,
 * and RFC names anywhere in a 15 KB lesson is indexed while keeping search-index.json lean).
 */
function extractFullLessonKeywords(body: string): string {
  const cleaned = body
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`*_#|>\[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const seen = new Set<string>();
  const words: string[] = [];
  for (const token of cleaned.split(' ')) {
    const clean = token.replace(/^[,.;:!?'"-]+|[,.;:!?'"-]+$/g, '');
    if (clean.length < 2 || clean.length > 42) continue;
    // Skip pure long random numeric/symbol noise while keeping ports (<=5 digits), IPs, and words
    if (/^\d{6,}$/.test(clean) || /^[^a-zA-ZÀ-ỹ0-9]+$/.test(clean)) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(clean);
  }
  return words.join(' ');
}

export const GET: APIRoute = async () => {
  const lessons = await getCollection('lessons');

  const docs = [
    ...lessons.map((l) => {
      const slug = l.id.split('/').pop()!.replace(/\.(md|mdx)$/, '');
      const fullKeywords = extractFullLessonKeywords(l.body ?? '');
      return {
        id: `lesson-${slug}`,
        type: 'lesson',
        code: l.data.objectiveCode,
        title: l.data.title,
        url: withBase(`/lessons/${slug}`),
        excerpt: l.data.summary,
        keywords: `${l.data.objectiveTitleEn} ${l.data.keyTerms.join(' ')} ${l.data.labTools.join(' ')} ${fullKeywords}`,
      };
    }),
    ...BLUEPRINT_OBJECTIVES.map((b) => ({
      id: `bp-${b.code}`,
      type: 'blueprint',
      code: b.code,
      title: b.vi,
      url: withBase(b.lessonSlug ? `/lessons/${b.lessonSlug}` : '/blueprint'),
      excerpt: b.en,
      keywords: `${b.lessonTitle} ${b.labSummary} ${(b.subItems ?? []).map((s) => `${s.code} ${s.en} ${s.vi}`).join(' ')}`,
    })),
    ...GLOSSARY.map((g, i) => ({
      id: `gloss-${i}`,
      type: 'glossary',
      code: g.objectiveCode,
      title: `${g.term} — ${g.viMeaning}`,
      url: withBase('/glossary'),
      excerpt: g.explanation,
      keywords: `${g.term} ${g.viMeaning} ${g.category}`,
    })),
    ...PRACTICAL_LABS.map((lab) => ({
      id: `lab-${lab.id}`,
      type: 'setup',
      code: lab.code,
      title: `[Optional] ${lab.title}`,
      url: withBase('/labs'),
      excerpt: lab.scenario,
      keywords: `${lab.objectiveCodes.join(' ')} ${lab.tools.join(' ')} ${lab.difficulty}`,
    })),
    {
      id: 'setup-pt',
      type: 'setup',
      title: 'Cài đặt Cisco Packet Tracer, Wireshark, PuTTY, Ansible, CML/GNS3',
      url: withBase('/setup'),
      excerpt: 'Hướng dẫn tải, cấu hình và xử lý lỗi thường gặp cho toàn bộ bộ công cụ lab CCNA.',
      keywords: 'packet tracer wireshark npcap putty tera term 9600 console ssh ansible wsl2 cml gns3 ipconfig ping tracert dig',
    },
  ];

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
