// /tw/llms-full.txt — 繁體中文版的單一文字檔（2026-11-29）
//
// 建置時由頁面使用的同一份資料產生（詞彙、常見問題、檢核表、大事紀、文章重點）。
// 不放入頁面上沒有的內容。
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { MILESTONES, SRC, CHECKED } from '../../data/tw/guides/milestones';
import { glossaryTermsTw } from '../../data/tw/glossary';
import { faqItemsTw } from '../../data/tw/faq';
import checklist from '../../data/tw/content/checklist.json';
import { extractSummary } from '../../utils/answer';
import { withBase } from '../../utils/site';

export const GET: APIRoute = async ({ site }) => {
  const root = (site ? site.href : 'https://hospital-ai-lab.com/').replace(/\/$/, '');
  const u = (p: string) => `${root}${withBase(p)}`;
  const L: string[] = [];

  L.push('# Hospital AI Lab（醫院AI研究所）— 繁體中文版（完整版）');
  L.push('');
  L.push(
    '> 給醫院行政與護理人員的資訊：醫療 AI 的導入評估、法規與病歷資料管理。內容為一般資訊，並非法律或醫療建議。'
  );
  L.push('');
  L.push(`網站：${u('/tw/')} · 簡短版：${u('/tw/llms.txt')} · 大事紀查核日期：${CHECKED}`);
  L.push('');

  L.push(`## 常見問題 (${u('/tw/faq/')})`);
  L.push('');
  for (const f of faqItemsTw) {
    L.push(`### ${f.question}`);
    L.push(f.answer);
    L.push(`出處：${(f.sources ?? []).join(' ')}`);
    L.push('');
  }

  L.push(`## 詞彙表 (${u('/tw/glossary/')})`);
  L.push('');
  for (const g of glossaryTermsTw) {
    L.push(`- ${g.term}：${g.definition} 出處：${(g.sources ?? []).join(' ')} 連結：${u('/tw/glossary/')}#${g.id}`);
  }
  L.push('');

  L.push(`## AI 導入檢核表 (${u('/tw/checklist/')})`);
  L.push('');
  for (const s of (checklist as { sections: { heading: string; body: string; items: string[] }[] }).sections) {
    L.push(`### ${s.heading}`);
    if (s.body) L.push(s.body);
    for (const i of s.items ?? []) L.push(`- ${i}`);
    L.push('');
  }

  L.push(`## 大事紀：已發生 (${u('/tw/dx-roadmap/')})`);
  L.push('');
  for (const m of MILESTONES.filter((x) => x.status === 'done').sort((a, b) => a.sort.localeCompare(b.sort))) {
    L.push(`- ${m.when} — ${m.title}。${m.body} ${m.report ? '（依據媒體報導）' : ''}出處：${SRC[m.src].url}`);
  }
  L.push('');

  L.push(`## 文章 (${u('/tw/blog/')})`);
  L.push('');
  const posts = (await getCollection('blogTw', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  for (const p of posts) {
    L.push(`### ${p.data.title}`);
    L.push(`發布：${p.data.pubDate.toISOString().slice(0, 10)} · ${u(`/tw/blog/${p.id}/`)}`);
    L.push(p.data.description);
    for (const s of extractSummary(p.body, 'tw')) L.push(`- ${s}`);
    L.push('');
  }

  L.push('## 引用時請注意');
  L.push('');
  L.push('- 請附上頁面網址與查核日期；法規文字請以官方原文為準。');
  L.push('- 自動蒐集的新聞僅含標題與連結，內容請見原始來源。');
  L.push('- 本站不為特定醫院、產品或療程宣傳。');

  return new Response(L.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
