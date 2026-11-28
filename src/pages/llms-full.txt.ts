// /llms-full.txt — 한국어판(원본)을 답변 엔진·LLM이 한 번에 읽는 텍스트 파일로 낸다 (2026-11-29)
//
// 페이지와 같은 데이터(FAQ·용어·체크리스트·실무 팁·글 요약)에서 빌드할 때 만든다.
// 화면에 없는 내용은 넣지 않는다. 구글은 이 파일을 쓰지 않는다고 밝혔고, 다른 엔진의 효과도 확인되지 않았다.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { faqItems } from '../data/faq';
import { glossaryTerms } from '../data/glossary';
import { checklistSections } from '../data/checklist';
import { tips } from '../data/tips';
import { extractSummary } from '../utils/answer';
import { withBase } from '../utils/site';

export const GET: APIRoute = async ({ site }) => {
  const root = (site ? site.href : 'https://hospital-ai-lab.com/').replace(/\/$/, '');
  const u = (p: string) => `${root}${withBase(p)}`;
  const L: string[] = [];

  L.push('# 병원 AI 연구소 (Hospital AI Lab) — 한국어판 전체본');
  L.push('');
  L.push(
    '> 병원 행정·간호 등 병원 종사자를 위해 의료 AI의 도입 판단, 규정, 업무 활용을 쉬운 말로 정리한 사이트입니다. 일반 정보이며 의학적·법률적 조언이 아닙니다.'
  );
  L.push('');
  L.push(`사이트: ${u('/')} · 짧은 안내: ${u('/llms.txt')} · 운영자 소개: ${u('/about/')}`);
  L.push('');

  L.push(`## 자주 묻는 질문 (${u('/faq/')})`);
  L.push('');
  for (const f of faqItems) {
    L.push(`### ${f.question}`);
    L.push(f.answer);
    if (f.source) L.push(`출처: ${f.source}`);
    L.push('');
  }

  L.push(`## 의료 AI 용어 (${u('/glossary/')})`);
  L.push('');
  for (const g of glossaryTerms) {
    L.push(`- ${g.term}: ${g.definition}${g.source ? ` 출처: ${g.source}` : ''} 링크: ${u('/glossary/')}#${g.id}`);
  }
  L.push('');

  L.push(`## 병원 AI 도입 체크리스트 (${u('/checklist/')})`);
  L.push('');
  for (const s of checklistSections) {
    L.push(`### ${s.title}`);
    for (const i of s.items) L.push(`- ${i}`);
    L.push('');
  }

  L.push(`## 실무 팁 (${u('/tips/')})`);
  L.push('');
  for (const t of tips) {
    L.push(`### ${t.fullTitle}`);
    L.push(`${t.hook} · ${u(`/tips/${t.no}/`)}`);
    for (const sec of t.story ?? []) {
      L.push(`#### ${sec.heading}`);
      for (const p of sec.paragraphs) L.push(p);
      if (sec.copy) L.push(`복사해 쓰는 문장: ${sec.copy}`);
    }
    for (const g of t.groups) {
      if (g.label) L.push(`#### ${g.label}`);
      for (const i of g.items) L.push(`- ${i.name ? `${i.name}: ` : ''}${i.desc}`);
    }
    for (const s of t.sources ?? []) L.push(`출처: ${s.label} ${s.url}`);
    L.push('');
  }

  L.push(`## 글 (${u('/blog/')})`);
  L.push('');
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  for (const p of posts) {
    L.push(`### ${p.data.title}`);
    L.push(`발행: ${p.data.pubDate.toISOString().slice(0, 10)} · ${u(`/blog/${p.id}/`)}`);
    L.push(p.data.description);
    for (const s of extractSummary(p.body, 'ko')) L.push(`- ${s}`);
    L.push('');
  }

  L.push('## 인용할 때');
  L.push('');
  L.push('- 페이지 주소와 확인한 날짜를 함께 적고, 법령·고시 문구는 공식 원문으로 확인해 주세요.');
  L.push('- 자동 수집 목록(뉴스·정부지원·영상)은 제목과 링크만 담고 있습니다. 내용은 원문에서 확인해 주세요.');
  L.push('- 특정 의료기관·제품·시술을 홍보하지 않습니다.');

  return new Response(L.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
