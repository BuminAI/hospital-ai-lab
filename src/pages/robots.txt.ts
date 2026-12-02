import type { APIRoute } from 'astro';
import { BASE } from '../utils/site';
import { NOINDEX_EDITIONS } from '../utils/noindex-editions.mjs';

// robots.txt는 `public/robots.txt` 파일이 아니라 이 라우트가 만든다.
// (사이트 주소·base 경로를 astro.config의 site 값에서 그대로 가져오려고 이렇게 했다.
//  public/robots.txt를 따로 만들면 같은 경로를 두 곳에서 생성해 충돌한다 — 만들지 말 것.)
//
// 2026-07-27: AI 검색·에이전트 크롤러를 명시적으로 허용했다(오너 지시, SEO/GEO 작업).
// 와일드카드(*)만으로도 대부분 허용되지만, 일부 크롤러는 자기 이름이 명시된 그룹이
// 없으면 보수적으로 해석하므로 이름을 직접 적어 둔다.
//
// ⚠️ Disallow를 쓰지 않는 이유 (중요 — 되돌리지 말 것)
//   /login/ · /signup/ · /admin/ · /unsubscribe/ · /ai-apps/ 는 이미 페이지 자체에
//   `noindex, nofollow` 메타가 붙어 있다(BaseLayout의 noindex prop). 여기에 robots.txt
//   Disallow를 더하면 크롤러가 페이지를 아예 읽지 못해 **그 noindex 지시를 볼 수 없게** 된다.
//   그 경우 외부 링크만으로도 URL이 색인에 남을 수 있다(스니펫 없는 형태로).
//   색인에서 빼는 목적이라면 "크롤 허용 + noindex"가 정답이고, Disallow는 넣지 않는다.
//
// ✅ 유일한 예외: /press/mohw/ (2026-11-09, 서치 콘솔 '찾을 수 없음(404)' 대응)
//   보건복지부 보도자료 첨부파일(PDF·HWPX)이다. scripts/fetch-mohw-press.mjs가 최근 40건만
//   남기고 밀려난 게시물의 파일을 지우므로, 구글이 /gov-support/의 다운로드 링크를 따라가
//   색인 전에 파일이 사라지면 404로 집계된다. PDF·HWPX에는 noindex 메타를 넣을 수 없어
//   (헤더 제어 불가) 위 원칙이 성립하지 않는다 — 그래서 이 경로만 Disallow한다.
//   링크를 눌러 내려받는 사람에게는 영향이 없고, 보도자료 요약 본문은 /gov-support/ 페이지에 그대로 있다.
//
// ⚠️ 그룹 문법 주의
//   robots.txt의 Allow/Disallow는 **바로 위 User-agent 그룹에만** 적용된다. 규칙을
//   맨 아래 한 번만 적으면 마지막 그룹에만 걸린다. 그래서 아래처럼 그룹마다 규칙을
//   완전하게 생성한다(지금은 전부 `Allow: /`라 차이가 없지만, 나중에 규칙을 추가할 때
//   이 구조가 실수를 막아 준다).

// 명시 허용 크롤러. 주석은 누가 왜 필요한지 남긴 것이다.
const CRAWLERS: { group: string; agents: string[] }[] = [
  {
    group: '검색엔진',
    agents: [
      'Googlebot', // 구글
      'Bingbot', // 빙 — ChatGPT 검색이 빙 인덱스를 참조한다
      'Yeti', // 네이버
      'Daumoa', // 다음
    ],
  },
  {
    group: 'AI 검색·에이전트',
    agents: [
      'GPTBot', // OpenAI 수집
      'OAI-SearchBot', // ChatGPT 검색 색인
      'ChatGPT-User', // 사용자가 ChatGPT에서 링크를 열 때
      'ClaudeBot', // Anthropic 수집(학습)
      'Claude-SearchBot', // Anthropic 검색 결과 품질 개선 — Claude 검색·답변 노출에 직접 관여(2026-09-20 추가, Anthropic 공식 문서 확인)
      'Claude-User', // 사용자가 Claude에게 질문할 때 실시간 조회(2026-09-20 추가)
      'Claude-Web',
      'anthropic-ai',
      'PerplexityBot', // Perplexity 색인
      'Perplexity-User', // 사용자 질문에 답할 때 실시간 조회
      'Google-Extended', // Gemini 학습·근거 활용 (허용 = 학습 데이터 제공에 동의)
      'Applebot-Extended', // Apple Intelligence 학습
      'Amazonbot',
      'Applebot', // Apple 검색(Siri·Spotlight·Safari) — 2026-11-29 Apple 공식 문서 확인
      'meta-externalagent', // Meta AI
      'meta-webindexer', // Meta AI 답변의 인용·링크용 색인 (2026-11-29 Meta 공식 문서 확인)
      'meta-externalfetcher', // 사용자 요청에 따른 Meta의 실시간 조회
      'MistralAI-Index', // Mistral 검색 색인 (2026-11-29 Mistral 공식 문서 확인, 학습에는 쓰지 않는다고 밝힘)
      'MistralAI-User', // 사용자 질문에 답할 때 실시간 조회
      'DuckAssistBot', // DuckDuckGo의 AI 답변용 실시간 조회 (2026-11-29 DuckDuckGo 도움말 확인)
      'CCBot', // Common Crawl — 여러 LLM의 학습 데이터 파이프라인이 이걸 경유한다
      'Bytespider', // 바이트댄스(틱톡) AI
      'cohere-ai', // Cohere
      'Diffbot',
    ],
  },
];

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL(`${BASE}/sitemap-index.xml`, site);
  // 생성형 검색·답변 엔진용 사이트 안내(llms.txt 규약).
  // 다섯 언어판의 구성과 각 페이지의 수집처를 사람이 읽는 문장으로 적어 둔 파일이다.
  // ⚠️ 페이지를 새로 만들거나 수집처를 바꾸면 public/llms.txt 도 함께 고칠 것.
  const llmsURL = new URL(`${BASE}/llms.txt`, site);

  // 수시로 지워지는 첨부파일 경로(위 주석 참고). Allow보다 구체적인 Disallow가 우선한다.
  const block = (ua: string) => `User-agent: ${ua}\nAllow: /\nDisallow: /press/mohw/`;

  const sections = [
    block('*'),
    ...CRAWLERS.map(
      ({ group, agents }) => `# ── ${group} ──\n${agents.map(block).join('\n\n')}`
    ),
  ];

  const body =
    `${sections.join('\n\n')}\n\nSitemap: ${sitemapURL.href}\n` +
    // 언어판별 사이트맵(2026-11-14): 검색엔진이 언어판마다 색인 현황을 따로 보게 한다.
    // 색인에서 뺀 언어판(src/utils/noindex-editions.mjs)의 사이트맵은 적지 않는다(2026-12-02).
    ['ja', 'ru', 'id', 'tw', 'en', 'in', 'sg', 'ph', 'ae', 'ie', 'fr']
      .filter((l) => !NOINDEX_EDITIONS.includes(l))
      .map((l) => `Sitemap: ${new URL(`/${l}/sitemap-index.xml`, sitemapURL).href}\n`)
      .join('') +
    `\n# 사이트 구성 안내 (llms.txt)\nLLM-Content: ${llmsURL.href}\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
