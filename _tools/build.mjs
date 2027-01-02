#!/usr/bin/env node
// 블로그를 만드는 도구. 글이나 테스트를 더하거나 고친 뒤 이것만 실행하면 돼요.
//
//   node _tools/build.mjs           홈, 글, 글 목록, 심심할 때, play.json, posts.json, sitemap.xml, rss.xml 만들기
//   node _tools/build.mjs --check   파일을 쓰지 않고 검사만 하기 (고칠 것이 있으면 끝에 이유를 보여 줘요)
//
// 재료는 _blog/ 에 있어요. 만들어진 index.html, play.html, post/*.html 은 직접 고치지 마세요(다음 실행 때 덮어써요).
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url), SITE = 'https://mongletest.com';
const CHECK = process.argv.includes('--check');
const at = (p) => new URL(p, ROOT), read = (p) => readFileSync(at(p), 'utf8'), json = (p) => JSON.parse(read(p));
const TODAY = process.env.MG_TODAY || new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const problems = [], notes = [];
const bad = (m) => problems.push(m);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ver = (f) => `${f}?v=${createHash('sha256').update(read(f)).digest('hex').slice(0, 8)}`;
const W = '일월화수목금토';
const kdate = (d) => `${+d.slice(0, 4)}년 ${+d.slice(5, 7)}월 ${+d.slice(8)}일`;
const mdw = (d) => `${+d.slice(5, 7)}월 ${+d.slice(8)}일 ${W[new Date(d + 'T00:00:00Z').getUTCDay()]}`;

/* ───────── 재료 읽기 ───────── */
const S = json('_blog/site.json'), I = json('_blog/icons.json'), PLAY = json('_blog/play.json'), DATES = json('_blog/dates.json');
const icon = (k) => { if (!I[k]) bad(`아이콘이 없어요: ${k} (_blog/icons.json)`); return I[k] || ''; };
const catOf = Object.fromEntries(S.cats.map((c) => [c.id, c]));

function parsePost(file) {
  const raw = read('_blog/posts/' + file), m = raw.match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/), slug = file.replace(/\.html$/, '');
  if (!m) { bad(`${file}: 맨 위에 <!-- 제목·날짜 정보 --> 가 없어요`); return null; }
  const p = { slug, f: `/post/${slug}.html`, body: m[2].trim(), own: true };
  for (const ln of m[1].split('\n')) { const i = ln.indexOf(':'); if (i > 0) p[ln.slice(0, i).trim()] = ln.slice(i + 1).trim(); }
  for (const k of ['title', 'short', 'desc', 'cat', 'icon', 'color', 'date', 'checked', 'play']) if (!p[k]) bad(`${file}: ${k} 가 비어 있어요`);
  p.h1 = p.h1 || p.title; p.updated = p.updated || p.date; p.rank = +(p.rank || 9);
  p.more = (p.more || '').split(',').map((x) => x.trim()).filter(Boolean);
  p.tiles = (p.tiles || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (!catOf[p.cat]) bad(`${file}: cat 은 ${S.cats.map((c) => c.id).join(', ')} 중 하나여야 해요`);
  if (p.title && p.title.length > 48) bad(`${file}: 제목이 길어요 (${p.title.length}자, 48자까지)`);
  if (p.desc && (p.desc.length < 50 || p.desc.length > 150)) bad(`${file}: desc 는 50~150자가 좋아요 (지금 ${p.desc.length}자)`);
  for (const k of ['date', 'updated', 'checked']) if (p[k] && (!/^\d{4}-\d\d-\d\d$/.test(p[k]) || p[k] > TODAY)) bad(`${file}: ${k} 날짜가 이상해요 (${p[k]})`);
  return p;
}
const posts = [
  ...readdirSync(at('_blog/posts')).filter((f) => f.endsWith('.html')).map(parsePost).filter(Boolean),
  ...json('_blog/external.json').map((p) => ({ rank: 9, more: [], tiles: [], ...p })),
].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.rank - b.rank));
const post = (s) => posts.find((p) => p.slug === s);

// 1분 테스트의 첫 질문: 글 안에서 바로 풀 수 있게 테스트 파일에서 읽어 와요.
const first = {};
for (const t of PLAY) {
  if (!existsSync(at(t.f))) { bad(`play.json에 있는 파일이 없어요: ${t.f}`); continue; }
  if (t.cat !== 'cute') continue;
  const m = read(t.f).match(/window\.TEST\s*=([\s\S]*?);?\s*<\/script>/);
  if (!m) { bad(`${t.f}: 테스트 데이터를 못 읽었어요`); continue; }
  const T = vm.runInNewContext('(' + m[1] + ')'), [q, o] = T.q[0];
  first[t.f] = { f: t.f, n: t.n, c: t.c, q, o: o.map((x) => x[0]) };
}

/* ───────── 조각 ───────── */
// 광고가 켜져 있으면(_tools/adsense_on.py) 만들어지는 페이지에도 같은 광고 코드를 넣어요.
const adBlock = (read('dessert.html').match(/<!-- adsense -->[\s\S]*?<!-- \/adsense -->/) || [''])[0].replace('src="ads.js', 'src="/ads.js');
const PLACE = '<!-- 애드센스 승인 후 구글이 준 코드를 여기에 붙여 넣으세요 -->';
const CSS = `<link rel="stylesheet" href="/${ver('blog.css')}">`, JS = `<script src="/${ver('blog.js')}" defer></script>`;
// 검색 엔진 소유 확인 코드: site.json의 verify에 넣으면 홈 head에만 들어가요. 확인 뒤에도 지우지 않기.
const VN = { google: 'google-site-verification', naver: 'naver-site-verification' };
const verify = Object.entries(S.verify || {}).filter(([k, v]) => VN[k] && v).map(([k, v]) => `\n<meta name="${VN[k]}" content="${esc(v)}">`).join('');
const head = ({ title, desc, path, img, type = 'website', ld = [], extra = '' }) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta name="robots" content="max-image-preview:large">${path === '/' ? verify : ''}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="몽글테스트">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/og/${img}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="몽글테스트 새 글" href="${SITE}/rss.xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/style.css?v=10">
${CSS}
${PLACE}${adBlock ? '\n' + adBlock : ''}
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121215" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icons/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="몽글테스트">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>\n`).join('')}${extra}<script src="/ga.js?v=2" async></script>
</head>`;
// 게시판 6개: 글 게시판(site.json의 cats)과 놀거리 게시판. 위쪽 메뉴와 홈 첫 화면이 같은 순서로 보여요
const BOARDS = [...S.cats.map((c) => ({ id: c.id, n: c.n, s: c.s, d: c.d, i: c.i, c: c.c, f: `/board/${c.id}.html` })), ...S.boards];
const top = (cur) => `<header class="b-top"><div class="b-in"><a class="b-logo" href="/">몽글테스트</a><nav class="b-nav" aria-label="게시판">${BOARDS.map((c) => `<a href="${c.f}"${cur === c.id ? ' aria-current="true"' : ''}>${c.n}</a>`).join('')}</nav></div></header>`;
const foot = `<footer class="b-foot"><div><b>몽글테스트</b>${BOARDS.map((c) => `<a href="${c.f}">${c.n}</a>`).join('')}<a href="/post/">글 전체 보기</a><a href="/about.html">몽글테스트 소개</a><a href="/contact.html">제작자에게 쪽지</a><a href="/privacy.html">개인정보 처리방침</a><a href="/rss.xml">새 글 받아 보기(RSS)</a></div></footer>`;
const row = (p) => `<li><a href="${p.f}"><b>${esc(p.short)}</b>${(Date.parse(TODAY) - Date.parse(p.date)) / 864e5 < 3 ? '<em>새 글</em>' : ''}<time datetime="${p.updated}">${+p.updated.slice(5, 7)}.${+p.updated.slice(8)}</time></a></li>`;
const bhead = (b) => `<div class="b-bh"><span class="ic" style="--c:${b.c}" aria-hidden="true">${icon(b.i)}</span><h2><a href="${b.f}">${b.n}</a></h2><a class="m" href="${b.f}" aria-label="${b.n} 더 보기">더 보기</a></div>`;
const item = (p, h = 'h3') => `<a class="b-item" href="${p.f}"><div><span class="k">${catOf[p.cat].n}</span><${h}>${esc(p.title)}</${h}><p>${esc(p.desc)}</p><time datetime="${p.updated}">${kdate(p.updated)}</time></div><span class="b-th" style="--c:${p.color}">${icon(p.icon)}</span></a>`;
const li = (p) => `<li data-cat="${p.cat}">${item(p)}</li>`;
const widget = (f, k = '읽다가 잠깐, 1분 테스트') => {
  const t = first[f];
  if (!t) { bad(`글 속 테스트를 못 찾았어요: ${f}`); return ''; }
  return `<aside class="pw" data-f="${t.f}" style="--c:${t.c}" aria-label="심심할 때 하는 1분 테스트"><span class="k">${k}</span><strong class="t">${esc(t.n)}</strong><p class="q">${esc(t.q)}</p><ul>${t.o.map((o, i) => `<li><a href="/${t.f}?a=${i}" rel="nofollow">${esc(o)}</a></li>`).join('')}</ul><div class="f"><span>고르면 2번 질문으로 이어져요</span><button type="button" data-shuffle hidden>다른 테스트</button></div></aside>`;
};
const mins = (t) => (t.cat === 'game' ? '매일 0시 새 문제' : t.min <= 1 ? '1분' : `${t.min}분쯤`);
const isNew = (t) => (Date.parse(TODAY) - Date.parse(t.add)) / 864e5 < 4;
const tile = (t) => `<li data-min="${t.min}" data-f="${t.f}"><a href="/${t.f}"><span class="pic" style="--c:${t.c}">${icon(t.i)}</span><b>${esc(t.n)}</b><small>${mins(t)}${isNew(t) ? ' <span class="b-new">새로 나옴</span>' : ''}</small></a></li>`;
const play = (f) => { const t = PLAY.find((x) => x.f === f); if (!t) bad(`play.json에 없는 놀거리예요: ${f}`); return t; };
const mini = (f, d) => { const t = play(f); return `<li><a href="/${t.f}"><span class="ic" style="--c:${t.c}">${icon(t.i)}</span><span><b>${esc(t.n)}</b><small>${d}</small></span><i aria-hidden="true">›</i></a></li>`; };
const blob = (c) => `<svg viewBox="20 20 140 105"><rect x="25" y="25" width="130" height="95" rx="40" fill="${c}" stroke="#2b1a17" stroke-width="6"/><circle cx="68" cy="68" r="7" fill="#2b1a17"/><circle cx="112" cy="68" r="7" fill="#2b1a17"/><path d="M78 84Q90 96 102 84" stroke="#2b1a17" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><circle cx="126" cy="84" r="8" fill="#ff6f9c" opacity=".5"/></svg>`;
const crumbs = (list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });

/* ───────── 글 ───────── */
const out = {};
function render(p) {
  let ids = [], b = p.body;
  b = b.replace(/<h2 id="([^"]*)"(?: data-t="([^"]*)")?>([\s\S]*?)<\/h2>/g, (_, id, k, t) => { ids.push([id, k || t.replace(/<[^>]+>/g, '')]); return `<h2 id="${id}">${t}</h2>`; });
  if (new Set(ids.map((x) => x[0])).size !== ids.length) bad(`${p.slug}: 소제목 id가 겹쳐요`);
  if (!/\{\{play\}\}/.test(b)) bad(`${p.slug}: 본문에 {{play}} (글 속 1분 테스트 자리)가 없어요`);
  if (!/<section class="b-src">[\s\S]*href="https:\/\//.test(b)) bad(`${p.slug}: 출처(<section class="b-src">)에 공식 링크가 없어요`);
  const toc = ids.length > 3 ? `<nav class="b-toc" aria-label="이 글의 순서">${ids.map(([id, t]) => `<a class="x" href="#${id}">${t}</a>`).join('')}</nav>` : '';
  b = b.replace('{{toc}}', toc).replace('{{play}}', () => widget(p.play)).replace(/\{\{ad\}\}/g, '<div class="ad"></div>');
  for (const m of b.matchAll(/([\s\S]{0,40})<div class="ad"><\/div>\s*([\s\S]{0,60})/g)) {
    if (!/<\/(p|ul|ol)>\s*$/.test(m[1])) bad(`${p.slug}: 광고 칸은 문단(p)이나 목록(ul) 바로 뒤에만 둘 수 있어요 → …${m[1].slice(-30)}`);
    if (/^<(aside|button|div class="b-(act|tool)|ul class="b-tiles)/.test(m[2])) bad(`${p.slug}: 광고 칸 바로 아래에 버튼이나 테스트가 있어요`);
  }
  const rest = posts.filter((x) => x !== p), rel = [...p.more.map((s) => { const x = post(s); if (!x) bad(`${p.slug}: more에 없는 글이에요 (${s})`); return x; }).filter(Boolean), ...rest.filter((x) => x.cat === p.cat), ...rest];
  const more = [...new Set(rel)].slice(0, 3);
  const tl = (p.tiles.length ? p.tiles : ['word.html', 'sudoku.html', 'namefit.html', 'mbti-quick.html']).map(play).filter(Boolean);
  const ld = [{
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.h1, description: p.desc, inLanguage: 'ko', mainEntityOfPage: SITE + p.f,
    datePublished: p.date + 'T12:00:00+09:00', dateModified: p.updated + 'T12:00:00+09:00', image: [`${SITE}/og/${p.slug}.jpg`],
    author: { '@type': 'Organization', name: '몽글테스트', url: SITE + '/' }, publisher: { '@type': 'Organization', name: '몽글테스트', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/icons/icon-512.png' } },
  }, crumbs([['몽글테스트', '/'], [catOf[p.cat].n, `/board/${p.cat}.html`], [p.short, p.f]])];
  return `${head({ title: p.title + ' | 몽글테스트', desc: p.desc, path: p.f, img: p.slug, type: 'article', ld })}
<body class="blog" data-short="${esc(p.short)}">
${top(p.cat)}
<main>
<article class="b-post">
<header>
<p class="b-crumb"><a href="/">홈</a><span aria-hidden="true">›</span><a href="/board/${p.cat}.html">${catOf[p.cat].n}</a></p>
<h1>${esc(p.h1)}</h1>
<p class="b-meta"><time datetime="${p.date}">${kdate(p.date)}</time> · 몽글테스트${p.updated !== p.date ? ` · ${kdate(p.updated)}에 고침` : ''}</p>
</header>
<div class="b-body">
${b}
</div>
<div class="b-act"><button type="button" data-share="${esc(p.share || p.h1)}">이 글 친구에게 보내기</button><p id="toast" role="status"></p></div>
<section class="b-end"><h2>심심하면 한 판</h2><p>로그인 없이 바로 할 수 있어요.</p><ul class="b-tiles">${tl.map(tile).join('')}</ul></section>
<section class="b-end"><h2>이어서 읽기</h2><ul class="b-list">${more.map(li).join('')}</ul></section>
</article>
</main>
${foot}
<script src="/share.js?v=1"></script>
${JS}
</body>
</html>
`;
}
for (const p of posts) {
  if (p.own) out[`post/${p.slug}.html`] = render(p);
  if (p.own && !existsSync(at(`og/${p.slug}.jpg`))) bad(`${p.slug}: 공유 이미지가 없어요 → python3 _tools/og_post.py ${p.slug}`);
}

/* ───────── 홈 ───────── */
const lead = (S.top.find((t) => t.until >= TODAY && post(t.slug)) || {}).slug, hero = post(lead) || posts.find((p) => !S.top.some((t) => t.slug === p.slug)) || posts[0]; // 정해 둔 글이 모두 지났으면 때가 지난 글은 빼고 새 글로
const list = posts.filter((p) => p !== hero);
const up = DATES.filter((x) => x.d >= TODAY).sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 9);
const HD = { title: '몽글테스트 - 생활 정보 블로그와 1분 심리테스트 모음', desc: '세금과 제도, 설 기차표, 공휴일과 음력 달력처럼 요즘 많이 찾는 생활 정보를 공식 발표로 확인해 게시판별로 정리해요. 심심할 때 하는 무료 테스트와 게임, 운세도 있어요.' };
out['index.html'] = `${head({ ...HD, path: '/', img: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: '몽글테스트', alternateName: ['몽글 테스트', 'mongletest'], url: SITE + '/', inLanguage: 'ko' }], extra: `<script>if(/^#(cute|mind|fortune|game)$/.test(location.hash))location.replace('/play.html'+location.hash)</script>\n` })}
<body class="blog">
${top('home')}
<main class="b-wrap">
<section class="b-hi"><h1>생활 정보 보고,<br>심심하면 테스트 한 판!</h1><p>세금·명절·달력 정보와 무료 테스트를 모아 둔 곳이에요. 보고 싶은 게시판을 눌러 주세요.</p></section>
<nav class="b-menu" aria-label="게시판 고르기">${BOARDS.map((b) => `<a href="${b.f}" style="--c:${b.c}">${icon(b.i)}<b>${b.n}</b><small>${b.s}</small></a>`).join('')}</nav>
<a class="b-now" href="${hero.f}" style="--c:${hero.color}"><span class="ic" aria-hidden="true">${icon(hero.icon)}</span><span><small>지금 필요한 글</small><b>${esc(hero.title)}</b></span></a>
<div class="b-bds">
${BOARDS.filter((b) => catOf[b.id]).map((b) => `<section class="b-bd">${bhead(b)}<ul class="b-rows">${posts.filter((p) => p.cat === b.id).sort((a, c) => (c === hero) - (a === hero)).slice(0, 6).map(row).join('')}</ul></section>`).join('\n')}
<section class="b-bd"><div class="b-bh"><span class="ic" style="--c:#d6336c" aria-hidden="true">${icon('bell')}</span><h2>다가오는 날</h2></div><ul class="b-up b-rows">${up.map((x) => { const p = post(x.to); if (!p) { bad(`dates.json: 없는 글이에요 (${x.to})`); return ''; } return `<li data-d="${x.d}"><a href="${p.f}"><b></b><span>${x.n}</span><small>${mdw(x.d)}</small></a></li>`; }).join('')}</ul></section>
</div>
<section class="b-bd b-wide">${bhead(BOARDS.find((b) => b.id === 'test'))}<ul class="b-tiles">${[...new Set([S.homePlay, 'memory.html', 'animal.html', 'travel.html', 'mbti-quick.html'])].slice(0, 4).map(play).map(tile).join('')}</ul></section>
<div class="b-bds">
<section class="b-bd">${bhead(BOARDS.find((b) => b.id === 'game'))}<ul class="b-mini">${mini('word.html', '비밀 단어 맞히기, 매일 새 문제')}${mini('sudoku.html', '숫자 퍼즐, 매일 새 문제')}</ul></section>
<section class="b-bd">${bhead(BOARDS.find((b) => b.id === 'fortune'))}<ul class="b-mini">${mini('newyear.html', '띠별 운세와 나의 2027년')}${mini('namefit.html', '획수로 보는 두 사람 궁합')}</ul></section>
</div>
<ul class="b-mini b-two"><li><a href="/card.html"><span class="ic" id="mcav" style="--c:var(--soft)"></span><span><b id="mct">내 몽글 카드</b><small id="mcp">해 본 결과를 모으고 캐릭터를 꾸며요</small></span><i aria-hidden="true">›</i></a></li><li><button type="button" data-app><span class="ic"><img src="/icons/icon-192.png" alt="" width="48" height="48"></span><span><b>앱처럼 설치하기</b><small>무료, 홈 화면에서 바로 열려요</small></span><i aria-hidden="true">›</i></button></li></ul>
<section class="b-about"><h2>몽글테스트는요</h2>
<p>요즘 많이 찾는 생활 정보를 짧게 정리해요. 날짜, 금액, 제도처럼 틀리면 곤란한 내용은 정부와 기관의 발표를 확인하고, 글 끝에 출처와 확인한 날짜를 적어 둬요. 틀린 곳을 발견하면 <a href="/contact.html">쪽지</a>로 알려 주세요. 확인해서 고칠게요.</p>
<p>읽다가 심심하면 1분 테스트와 두뇌 게임을 해 보세요. 회원가입 없이 모두 무료예요. 테스트 결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p>
<div class="ad"></div>
<p class="vc" id="vc" hidden style="justify-content:flex-start"><i aria-hidden="true"></i><span>오늘 <b data-t>0</b>명 방문 · 누적 <b data-a>0</b>번 이용</span></p>
</section>
</main>
${foot}
<script src="/avatar.js?v=1" defer></script>
${JS}
</body>
</html>
`;

/* ───────── 글 목록 ───────── */
out['post/index.html'] = `${head({ title: '글 전체 보기 - 생활 정보, 시즌·행사, 달력·나이 | 몽글테스트', desc: '몽글테스트에 올라온 글을 주제별로 모았어요. 제도와 세금 같은 생활 정보, 명절과 행사 일정, 공휴일과 나이표를 공식 발표로 확인해 정리했어요.', path: '/post/', img: 'home', ld: [crumbs([['몽글테스트', '/'], ['글 전체 보기', '/post/']])] })}
<body class="blog">
${top('list')}
<main class="b-wrap">
<h1 class="b-tag">글 전체 보기</h1>
<div class="b-chips">${S.cats.map((c) => `<a href="/board/${c.id}.html">${c.n}</a>`).join('')}</div>
${S.cats.map((c) => { const l = posts.filter((p) => p.cat === c.id); return l.length ? `<section class="b-grp" id="${c.id}"><div class="b-hd"><h2>${c.n}</h2><p>${c.d}</p></div><ul class="b-list">${l.map(li).join('')}</ul></section>` : ''; }).join('\n')}
</main>
${foot}
${JS}
</body>
</html>
`;

/* ───────── 게시판 (board/*.html) ───────── */
const board = (b, body, title, desc) => `${head({ title: title + ' | 몽글테스트', desc, path: b.f, img: catOf[b.id] ? 'home' : 'play', ld: [crumbs([['몽글테스트', '/'], [b.n, b.f]])] })}
<body class="blog">
${top(b.id)}
<main class="b-wrap">
<section class="b-bt" style="--c:${b.c}"><span aria-hidden="true">${icon(b.i)}</span><div><h1>${b.n}</h1><p>${b.d}</p></div></section>
${body}
</main>
${foot}
${JS}
</body>
</html>
`;
for (const b of BOARDS) {
  if (!b.f.startsWith('/board/')) continue;
  const c = catOf[b.id] || b, l = posts.filter((p) => p.cat === b.id).sort((x, y) => (y === hero) - (x === hero)), t = PLAY.filter((x) => x.cat === b.id);
  const rest = `<section class="b-bd b-wide">${bhead(BOARDS.find((x) => x.id === 'test'))}<ul class="b-tiles">${[S.homePlay, 'memory.html', 'animal.html', 'travel.html'].map(play).map(tile).join('')}</ul></section>`;
  out[b.f.slice(1)] = board(b, catOf[b.id] ? `<ul class="b-list b-one">${l.map(li).join('')}</ul>\n${existsSync(at(`_blog/board-${b.id}.html`)) ? read(`_blog/board-${b.id}.html`).trim() + '\n' : ''}${rest}` : `<ul class="b-tiles">${t.map(tile).join('')}</ul>\n${b.about || ''}\n${rest}`, c.title, c.desc);
}

/* ───────── 사이트 소개 (_blog/about.html) ───────── */
{
  const a = read('_blog/about.html').trim();
  out['about.html'] = `${head({ title: '몽글테스트 소개와 글 쓰는 원칙 | 몽글테스트', desc: '몽글테스트가 어떤 곳인지, 날짜와 금액을 어떻게 확인하고 글을 쓰는지, AI 도구 사용, 다루지 않는 주제, 광고 원칙, 틀린 곳 알려 주는 방법을 적었어요.', path: '/about.html', img: 'home', ld: [crumbs([['몽글테스트', '/'], ['소개', '/about.html']])] })}
<body class="blog">
${top('about')}
<main class="b-wrap" style="padding-top:26px"><article class="b-body" style="max-width:720px">
${a}
</article></main>
${foot}
${JS}
</body>
</html>
`;
}

/* ───────── 심심할 때 ───────── */
const G = [
  ['cute', '1분 테스트', '질문 10개면 끝나요. 친구 결과랑 비교하면 더 재밌어요'],
  ['mind', '성격 검사', '조금 더 진지하게 나를 알아보고 싶을 때'],
  ['fortune', '사주·운세·궁합', '태어난 날과 이름으로 재미로 보는 풀이'],
  ['game', '오늘의 두뇌 게임', '매일 0시에 새 문제가 나오고, 같은 문제로 순위를 겨뤄요'],
  ['make', '만들고 꾸미기', '내 이야기로 카드와 빙고판을 만들어요'],
];
const FLAG = ['animal.html', 'love.html', 'dessert.html', 'travel.html'];
const order = (id) => { const l = PLAY.filter((t) => t.cat === id); if (id !== 'cute') return l; return [...FLAG.map(play), ...l.filter((t) => !FLAG.includes(t.f)).sort((a, b) => (a.add < b.add ? 1 : -1))]; };
for (const t of PLAY) if (!G.some((g) => g[0] === t.cat)) bad(`play.json: cat 이 이상해요 (${t.f}: ${t.cat})`);
out['play.html'] = `${head({ title: '무료 심리테스트 모음 · 심심할 때 1분 테스트와 게임 | 몽글테스트', desc: `심심할 때 바로 할 수 있는 무료 테스트와 게임 ${PLAY.length}개. 1분 심리테스트, 매일 바뀌는 단어 맞히기와 스도쿠, 성격유형 검사, 사주와 이름 궁합까지 로그인 없이 해 보세요.`, path: '/play.html', img: 'play', ld: [crumbs([['몽글테스트', '/'], ['심심할 때', '/play.html']])] })}
<body class="blog">
${top('test')}
<main class="b-wrap">
<section class="b-ph"><div class="fs" aria-hidden="true">${['#9be7c4', '#ffb3c7', '#8fd0ff'].map(blob).join('')}</div><h1>무료 테스트 모음</h1><p>시간만 골라 주세요. 딱 그만큼 할 수 있는 테스트와 게임을 보여 드릴게요. 로그인도 설치도 필요 없어요.</p>
<div class="r" role="group" aria-label="시간 고르기"><button type="button" data-time="1" aria-pressed="false">1분만</button><button type="button" data-time="5" aria-pressed="false">5분쯤</button><button type="button" data-time="10" aria-pressed="false">10분 넘게</button></div>
<button type="button" class="any" data-any>아무거나 골라 줘</button></section>
${G.map(([id, n, d]) => `<section class="b-grp" id="${id}"><div class="b-hd"><h2>${n}</h2><p>${d}</p></div><ul class="b-tiles">${order(id).map(tile).join('')}</ul></section>`).join('\n')}
<section class="b-about"><h2>심심할 때 뭐 할지 고민된다면</h2>
<p>버스를 기다리는 1분이면 '나랑 닮은 동물은?' 같은 1분 테스트가 딱 좋아요. 질문 10개에 바로 떠오르는 답을 고르면 여섯 가지 결과 중 하나가 나오고, 결과 링크를 친구에게 보내면 둘의 결과를 비교해 줘요.</p>
<p>5분쯤 시간이 있다면 성격유형 약식 검사를, 머리를 쓰고 싶다면 오늘의 단어와 스도쿠 대결을 해 보세요. 두 게임은 매일 0시에 문제가 바뀌고 모두가 같은 문제를 풀어요.</p>
<p>테스트 결과와 운세는 재미로 보는 것이고 심리학적 진단이나 예언이 아니에요. 답변은 이 기기 안에서만 계산돼요.</p>
</section>
</main>
${foot}
${JS}
</body>
</html>
`;

/* ───────── 이미 있던 정보 페이지(공휴일·인사말·해돋이)에 메뉴와 놀거리 끼우기 ───────── */
const fill = (s, name, v, f) => { const re = new RegExp(`<!--b:${name}-->[\\s\\S]*?<!--/b:${name}-->`); if (!re.test(s)) { bad(`${f}: <!--b:${name}--> 자리가 없어요`); return s; } return s.replace(re, () => `<!--b:${name}-->${v}<!--/b:${name}-->`); };
for (const p of posts.filter((x) => !x.own)) {
  const f = p.f.slice(1); let s = read(f);
  s = fill(s, 'css', CSS, f); s = fill(s, 'top', top(p.cat), f); s = fill(s, 'play', widget(p.play), f); s = fill(s, 'js', JS, f);
  out[f] = s.replace(/<body([^>]*?)(?: data-short="[^"]*")?( style="[^"]*")?>/, (m, a, st) => `<body${a.replace(/ data-short="[^"]*"/, '')} data-short="${esc(p.short)}"${st || ''}>`);
}

/* ───────── 데이터 파일, sitemap, rss ───────── */
out['play.json'] = JSON.stringify(Object.values(first)) + '\n';
out['posts.json'] = JSON.stringify([hero, ...list].slice(0, 8).map((p) => ({ f: p.f, n: p.short }))) + '\n';
const sm = new Map([...read('sitemap.xml').matchAll(/<loc>https:\/\/mongletest\.com\/([^<]*)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?/g)].map((m) => [m[1], m[2] || TODAY]));
const newest = posts.reduce((a, p) => (p.updated > a ? p.updated : a), '2026-12-27');
sm.set('', newest); sm.set('post/', newest);
for (const t of PLAY) if (!sm.has(t.f)) sm.set(t.f, t.add);
sm.set('about.html', sm.get('about.html') || TODAY);
sm.set('play.html', PLAY.reduce((a, t) => (t.add > a ? t.add : a), '2026-12-27'));
for (const p of posts) sm.set(p.f.slice(1), p.updated);
for (const b of BOARDS) if (b.f.startsWith('/board/')) sm.set(b.f.slice(1), posts.filter((p) => p.cat === b.id).reduce((a, p) => (p.updated > a ? p.updated : a), '') || sm.get(b.f.slice(1)) || TODAY);
for (const k of [...sm.keys()]) if (/^post\/.+/.test(k) && !posts.some((p) => p.f === '/' + k)) sm.delete(k);
const seq = (k) => (k === '' ? 0 : k === 'post/' ? 1 : k === 'play.html' ? 2 : k.startsWith('post/') ? 3 : 4);
out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...sm].map((x, i) => [...x, i]).sort((a, b) => seq(a[0]) - seq(b[0]) || a[2] - b[2]).map(([k, d]) => `  <url><loc>${SITE}/${k}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`;
const rfc = (d) => new Date(d + 'T12:00:00+09:00').toUTCString().replace('GMT', '+0000');
out['rss.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>몽글테스트</title><link>${SITE}/</link><description>${esc(HD.desc)}</description><language>ko</language><atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${p.f}</link><guid isPermaLink="true">${SITE}${p.f}</guid><description>${esc(p.desc)}</description><category>${catOf[p.cat].n}</category><pubDate>${rfc(p.date)}</pubDate></item>`).join('\n')}\n</channel></rss>\n`;

/* ───────── 검사: 없는 파일로 가는 링크, 남은 표시 ───────── */
const has = (p) => { p = p.replace(/[?#].*$/, ''); if (p === '/' ) return true; const k = p.replace(/^\//, ''); return k in out || (k.endsWith('/') ? `${k}index.html` in out || existsSync(at(k + 'index.html')) : existsSync(at(k))); };
for (const [f, s] of Object.entries(out)) {
  if (!f.endsWith('.html')) continue;
  const h = s.replace(/(<script[^>]*>)[\s\S]*?<\/script>/g, '$1</script>');
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) { const u = m[1]; if (/^(https?:|#|mailto:|data:)/.test(u)) continue; if (!has(u.startsWith('/') ? u : '/' + (f.includes('/') ? f.replace(/[^/]+$/, '') : '') + u)) bad(`${f}: 없는 곳으로 가는 링크예요 → ${u}`); }
  for (const m of h.matchAll(/href="#([^"]+)"/g)) if (!h.includes(`id="${m[1]}"`)) bad(`${f}: 없는 소제목으로 가는 링크예요 → #${m[1]}`);
  if (/\{\{\w+\}\}/.test(s)) bad(`${f}: 바뀌지 않은 표시가 남았어요 → ${s.match(/\{\{\w+\}\}/)[0]}`);
}

let n = 0;
for (const [f, s] of Object.entries(out)) {
  const old = existsSync(at(f)) ? read(f) : null;
  if (old === s) continue;
  n++; notes.push((old === null ? '새로 ' : '바뀜 ') + f);
  if (!CHECK) { if (f.includes('/')) mkdirSync(at(f.replace(/\/[^/]*$/, '')), { recursive: true }); writeFileSync(at(f), s); }
}
for (const f of existsSync(at('post')) ? readdirSync(at('post')) : []) if (f.endsWith('.html') && !(`post/${f}` in out)) bad(`post/${f}: 원본(_blog/posts)이 없는 글이 남아 있어요`);
console.log(`${CHECK ? '[검사만] ' : ''}글 ${posts.length}개, 놀거리 ${PLAY.length}개 · 맨 위 글: ${hero.slug} · 파일 ${n}개 ${CHECK ? '바뀔 예정' : '저장'}`);
if (notes.length) console.log(notes.map((x) => '  ' + x).join('\n'));
if (problems.length) { console.log(`\n고칠 것 ${problems.length}개:\n` + problems.map((x) => ' - ' + x).join('\n')); process.exitCode = 1; }
