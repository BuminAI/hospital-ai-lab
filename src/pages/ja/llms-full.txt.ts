// /ja/llms-full.txt — 日本語版を一つのテキストにまとめた版（2026-11-29）
//
// ページと同じデータ（用語・よくある質問・チェックリスト・年表・記事の要点）からビルド時に作る。
// 画面にない内容は入れない。
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { MILESTONES, SRC, CHECKED } from '../../data/ja/guides/milestones';
import { glossaryTermsJa } from '../../data/ja/glossary';
import { faqItemsJa } from '../../data/ja/faq';
import checklist from '../../data/ja/content/checklist.json';
import { extractSummary } from '../../utils/answer';
import { withBase } from '../../utils/site';

export const GET: APIRoute = async ({ site }) => {
  const root = (site ? site.href : 'https://hospital-ai-lab.com/').replace(/\/$/, '');
  const u = (p: string) => `${root}${withBase(p)}`;
  const L: string[] = [];

  L.push('# Hospital AI Lab（病院AI研究所）— 日本語版（全文版）');
  L.push('');
  L.push(
    '> 病院の事務・看護の立場から、医療AIの導入判断・提案書の確認・院内ルールづくりに役立つ情報をまとめた日本語版です。一般的な情報であり、法律・医療上の助言ではありません。'
  );
  L.push('');
  L.push(`サイト: ${u('/ja/')} · 短縮版: ${u('/ja/llms.txt')} · 年表の確認日: ${CHECKED}`);
  L.push('');

  L.push(`## よくある質問 (${u('/ja/faq/')})`);
  L.push('');
  for (const f of faqItemsJa) {
    L.push(`### ${f.question}`);
    L.push(f.answer);
    L.push(`出典: ${(f.sources ?? []).join(' ')}`);
    L.push('');
  }

  L.push(`## 用語集 (${u('/ja/glossary/')})`);
  L.push('');
  for (const g of glossaryTermsJa) {
    L.push(`- ${g.term}: ${g.definition} 出典: ${(g.sources ?? []).join(' ')} リンク: ${u('/ja/glossary/')}#${g.id}`);
  }
  L.push('');

  L.push(`## 導入チェックリスト (${u('/ja/checklist/')})`);
  L.push('');
  for (const s of (checklist as { sections: { heading: string; body: string; items: string[] }[] }).sections) {
    L.push(`### ${s.heading}`);
    if (s.body) L.push(s.body);
    for (const i of s.items ?? []) L.push(`- ${i}`);
    L.push('');
  }

  L.push(`## 医療DXの年表：実施済み (${u('/ja/dx-roadmap/')})`);
  L.push('');
  for (const m of MILESTONES.filter((x) => x.status === 'done').sort((a, b) => a.sort.localeCompare(b.sort))) {
    L.push(`- ${m.when} — ${m.title}。${m.body} 出典: ${SRC[m.src].url}`);
  }
  L.push('');

  L.push(`## 記事 (${u('/ja/blog/')})`);
  L.push('');
  const posts = (await getCollection('blogJa', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  for (const p of posts) {
    L.push(`### ${p.data.title}`);
    L.push(`公開: ${p.data.pubDate.toISOString().slice(0, 10)} · ${u(`/ja/blog/${p.id}/`)}`);
    L.push(p.data.description);
    for (const s of extractSummary(p.body, 'ja')) L.push(`- ${s}`);
    L.push('');
  }

  L.push('## 引用するときは');
  L.push('');
  L.push('- ページのURLと確認日を併記し、法令の文言は公式の原文で確認してください。');
  L.push('- 自動収集のニュース・補助金は見出しとリンクのみです。内容は元の資料で確認してください。');
  L.push('- 特定の病院・製品・治療の宣伝は行いません。');

  return new Response(L.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
