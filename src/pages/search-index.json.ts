import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { BLUEPRINT_OBJECTIVES } from '@/data/blueprint';
import { GLOSSARY } from '@/data/glossary';
import { PRACTICAL_LABS } from '@/data/practicalLabs';
import { PACKET_SCENARIOS } from '@/data/packetScenarios';
import { CLI_CHEAT_CATEGORIES } from '@/data/cheatSheet';
import { withBase } from '@/lib/url';

/**
 * Extracts compact, deduplicated searchable vocabulary from the entire lesson markdown
 * (stripping inline SVG diagrams & URLs so every technical term like "Bitwise", IOS commands,
 * and RFC names anywhere in a lesson is indexed while keeping search-index.json lean).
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
    if (/^\d{6,}$/.test(clean) || /^[^a-zA-ZÀ-ỹ0-9]+$/.test(clean)) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(clean);
  }
  return words.join(' ');
}

// Uses Astro's own heading slugs so section URLs always match the rendered ids.
function extractH2Sections(
  headings: { depth: number; slug: string; text: string }[],
  slug: string,
  code: string,
  lessonTitle: string
) {
  const out: {
    id: string;
    type: 'section';
    code: string;
    title: string;
    url: string;
    excerpt: string;
    keywords: string;
  }[] = [];
  let idx = 0;
  for (const h of headings) {
    if (h.depth !== 2) continue;
    const heading = h.text.trim();
    const numMatch = heading.match(/^(\d+)\.\s/);
    // 5-6 live in the Lab tab and 7 in Practice, hidden when the lesson opens on Theory; 8-9 are summary/sources
    if (numMatch && ['5', '6', '7', '8', '9'].includes(numMatch[1])) continue;
    const anchor = h.slug;
    out.push({
      id: `sec-${slug}-${idx++}`,
      type: 'section',
      code,
      title: `${heading}`,
      url: withBase(`/lessons/${slug}#${anchor}`),
      excerpt: `Mục trong bài ${code}: ${lessonTitle}`,
      keywords: `${heading} ${lessonTitle} ${code}`,
    });
  }
  return out;
}

export const GET: APIRoute = async () => {
  const lessons = await getCollection('lessons');

  const sectionDocs = (
    await Promise.all(
      lessons.map(async (l) => {
        const slug = l.id.split('/').pop()!.replace(/\.(md|mdx)$/, '');
        const { headings } = await render(l);
        return extractH2Sections(headings, slug, l.data.objectiveCode, l.data.title);
      })
    )
  ).flat();

  const cliDocs = CLI_CHEAT_CATEGORIES.flatMap((cat) =>
    cat.commands.map((c, idx) => ({
      id: `cli-${cat.id}-${idx}`,
      type: 'cli' as const,
      code: c.domainCode,
      title: c.cmd,
      url: withBase('/cheat-sheet'),
      excerpt: `[${c.mode}] ${c.purpose}`,
      keywords: `${c.cmd} ${c.mode} ${c.purpose} ${cat.title} ${c.domainCode}`,
    }))
  );

  const docs = [
    ...lessons.map((l) => {
      const slug = l.id.split('/').pop()!.replace(/\.(md|mdx)$/, '');
      const fullKeywords = extractFullLessonKeywords(l.body ?? '');
      return {
        id: `lesson-${slug}`,
        type: 'lesson' as const,
        code: l.data.objectiveCode,
        title: l.data.title,
        url: withBase(`/lessons/${slug}`),
        excerpt: l.data.summary,
        keywords: `${l.data.objectiveTitleEn} ${l.data.keyTerms.join(' ')} ${l.data.labTools.join(' ')} ${fullKeywords}`,
      };
    }),
    ...BLUEPRINT_OBJECTIVES.map((b) => ({
      id: `bp-${b.code}`,
      type: 'blueprint' as const,
      code: b.code,
      title: b.vi,
      url: withBase(b.lessonSlug ? `/lessons/${b.lessonSlug}` : '/blueprint'),
      excerpt: b.en,
      keywords: `${b.lessonTitle} ${b.labSummary} ${(b.subItems ?? []).map((s) => `${s.code} ${s.en} ${s.vi}`).join(' ')}`,
    })),
    ...GLOSSARY.map((g, i) => ({
      id: `gloss-${i}`,
      type: 'glossary' as const,
      code: g.objectiveCode,
      title: `${g.term} — ${g.viMeaning}`,
      url: withBase(g.lessonSlug ? `/lessons/${g.lessonSlug}` : '/glossary'),
      excerpt: g.explanation,
      keywords: `${g.term} ${g.viMeaning} ${g.category} ${g.objectiveCode}`,
    })),
    ...PACKET_SCENARIOS.map((sc) => ({
      id: `sim-${sc.id}`,
      type: 'lab' as const,
      code: sc.objectiveRef,
      title: `[Mô phỏng] ${sc.title}`,
      url: withBase(`/labs?scenario=${encodeURIComponent(sc.id)}#simulator`),
      excerpt: sc.subtitle,
      keywords: `${sc.title} ${sc.subtitle} ${sc.objectiveRef} ${sc.difficulty ?? ''} packet tracer simulator lab`,
    })),
    ...PRACTICAL_LABS.map((lab) => ({
      id: `lab-${lab.id}`,
      type: 'lab' as const,
      code: lab.code,
      title: `[Dự án] ${lab.title}`,
      url: withBase('/labs#projects'),
      excerpt: lab.scenario,
      keywords: `${lab.objectiveCodes.join(' ')} ${lab.tools.join(' ')} ${lab.difficulty} ${lab.topologySummary}`,
    })),
    ...cliDocs,
    ...sectionDocs,
    {
      id: 'page-roadmap',
      type: 'setup' as const,
      title: 'Lộ trình học CCNA 200-301 v2.0 tùy biến theo ngày thi',
      url: withBase('/roadmap'),
      excerpt: 'Tự sinh kế hoạch học theo tuần, số giờ rảnh, trình độ và gắn mốc Mini-test / Mock Exam.',
      keywords: 'roadmap lo trinh tuan hoc ngay thi ke hoach on thi',
    },
    {
      id: 'page-placement',
      type: 'setup' as const,
      title: 'Bài Đánh giá đầu vào CCNA 200-301 v2.0 (Placement Test 20 câu)',
      url: withBase('/placement'),
      excerpt: 'Kiểm tra nhanh 20 câu phủ GĐ 0 và 5 Domain để chọn đúng bài xuất phát.',
      keywords: 'placement test danh gia dau vao kiem tra trinh do',
    },
    {
      id: 'page-troubleshoot',
      type: 'lab' as const,
      title: 'Hub Tìm lỗi 6 tầng CCNA 200-301 v2.0 (L1 → Multi-fault)',
      url: withBase('/troubleshoot'),
      excerpt: '42 tình huống đọc output show thực tế kèm Chú thích cột và gợi ý 3 tầng.',
      keywords: 'troubleshoot tim loi sua loi show output chu thich cot 6 tang',
    },
    {
      id: 'page-cheatsheet',
      type: 'cli' as const,
      title: 'Master CLI Cheat Sheet 12 nhóm & 8 Bảng số liệu phòng thi (In A4)',
      url: withBase('/cheat-sheet'),
      excerpt: 'Tra cứu nhanh lệnh IOS XE, Ansible, Host CLI, Ports, AD, Timers, Multicast, Syslog, Subnetting.',
      keywords: 'cheat sheet in pdf bang so lieu port ad timers multicast syslog poe wildcard',
    },
    {
      id: 'setup-pt',
      type: 'setup' as const,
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
