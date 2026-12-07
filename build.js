// Curiously Social site builder.
// Edit src/site.html (the one source), then run:  npm install && node build.js
// It writes a real page for every section and every experience, each with its own
// title, description, canonical link and structured data, plus sitemap.xml.
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const SITE = 'https://curiouslysocial.com';
const SRC = fs.readFileSync(path.join(__dirname, 'src/site.html'), 'utf8');
const TODAY = new Date().toISOString().slice(0, 10);

// ---------- 1. one time transforms of the source ----------
const ROUTES = { home: '/', about: '/#about', how: '/#how', events: '/experiences/', membership: '/membership/', story: '/our-story/', apply: '/apply/', faq: '/faq/', privacy: '/privacy/', refunds: '/refunds/', terms: '/terms/' };
function mustReplace(s, from, to) {
  if (!s.includes(from)) throw new Error('Source changed, could not find: ' + from.slice(0, 80));
  return s.split(from).join(to);
}
let src = SRC;
src = src.replace(/href="#event-([a-z0-9-]+)"/g, 'href="/experiences/$1/"');
src = mustReplace(src, 'href="#event-${e.id}"', 'href="/experiences/${e.id}/"');
src = src.replace(/href="#([a-z]+)"/g, (m, k) => (ROUTES[k] ? `href="${ROUTES[k]}"` : m));
src = src.replace(/(["'(])img\//g, '$1/img/');
src = mustReplace(src, 'const $=s=>document.querySelector(s);', 'const $=s=>document.querySelector(s)||document.createElement("div");');
src = mustReplace(src, 'bindKit($("#epCta"));document.title=e.t+" | Curiously Social";', 'bindKit($("#epCta"));');
const rStart = src.indexOf('/* routing */');
const rEndMark = 'window.addEventListener("hashchange",route);route();';
const rEnd = src.indexOf(rEndMark) + rEndMark.length;
if (rStart < 0 || rEnd < rEndMark.length) throw new Error('routing block not found');
src = src.slice(0, rStart) + `/* page setup: every page is its own file now */
const P=document.body.dataset.page,EID=document.body.dataset.event;
const OLD=${JSON.stringify(ROUTES)};
if(P==="home"&&location.hash){const h=location.hash.slice(1);if(h.startsWith("event-")&&EV.some(x=>"event-"+x.id===h))location.replace("/experiences/"+h.slice(6)+"/");else if(OLD[h]&&!OLD[h].startsWith("/#")&&h!=="home")location.replace(OLD[h]);}
if(EID){const e=EV.find(x=>x.id===EID);if(e)showEvent(e);}
$("#fab").hidden=P==="apply";
$("#menu").onclick=()=>{const o=$("#nl").classList.toggle("open");$("#menu").setAttribute("aria-expanded",o)};` + src.slice(rEnd);

// ---------- 2. split into page blocks ----------
const blockRe = /<div data-page="([a-z]+)"( hidden)?>/g;
const starts = [];
let m;
while ((m = blockRe.exec(src))) starts.push({ name: m[1], at: m.index, open: m[0] });
const tailMark = '\n<style>\n.kf{';
const tailAt = src.indexOf(tailMark);
if (tailAt < 0) throw new Error('end of pages not found');
const prefix = src.slice(0, starts[0].at);
const suffix = src.slice(tailAt);
const blocks = {};
starts.forEach((b, i) => {
  const end = i + 1 < starts.length ? starts[i + 1].at : tailAt;
  blocks[b.name] = src.slice(b.at, end).replace(b.open, `<div data-page="${b.name}">`);
});

// ---------- 3. events and shared structured data ----------
const evCode = src.slice(src.indexOf('const EV=['), src.indexOf('const MON='));
const EV = new Function(evCode + 'return EV;')();
const ldMatch = src.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
const graph = JSON.parse(ldMatch[1].replace(/<\\\//g, '</'))['@graph'];
const byType = t => graph.find(g => g['@type'] === t);
const ORG = byType('Organization'), WEB = byType('WebSite'), FAQ = byType('FAQPage'), EVENT = byType('Event');

const clip = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,.;:]$/, '') + '.');
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] })) });

const PAGES = [
  { key: 'home', block: 'home', url: '/', title: 'Sacramento Social Club for Women in Midlife | Curiously Social',
    desc: 'Make new friends in Sacramento. A private members community for women in midlife, with intimate dinners, workshops and wellness experiences.', ld: [] },
  { key: 'events', block: 'events', url: '/experiences/', title: "Women's Events and Experiences in Sacramento | Curiously Social",
    desc: 'Things to do in Sacramento for women in midlife: workshops, wellness mornings, intimate dinners and nights out. Guests welcome at select experiences.', ld: [crumbs([['Home', '/'], ['Experiences', '/experiences/']])] },
  { key: 'membership', block: 'membership', url: '/membership/', title: 'Membership Pricing | Curiously Social Sacramento',
    desc: "Curiously Social memberships for women in midlife in the Sacramento area: Curious $80, Social $160 and Inner Circle $240 a month. See what's included.", ld: [crumbs([['Home', '/'], ['Membership', '/membership/']])] },
  { key: 'story', block: 'story', url: '/our-story/', title: 'Our Story | Curiously Social, Sacramento',
    desc: 'Why Shereen Darwish started Curiously Social: a move, an empty house, one friend in town and breast cancer. A community for women in midlife.', ld: [crumbs([['Home', '/'], ['Our story', '/our-story/']])] },
  { key: 'apply', block: 'apply', url: '/apply/', title: 'Apply to Join | Curiously Social Sacramento',
    desc: 'Apply to join Curiously Social, a private community for women in midlife in Sacramento and surrounding areas. Free to apply, about 3 minutes.', ld: [crumbs([['Home', '/'], ['Apply', '/apply/']])] },
  { key: 'faq', block: 'faq', url: '/faq/', title: 'Making Friends in Sacramento: FAQ | Curiously Social',
    desc: "Why making friends as an adult is so hard, how to meet women in Sacramento, and how Curiously Social works. Answers to the questions women ask us most.", ld: [FAQ, crumbs([['Home', '/'], ['FAQ', '/faq/']])] },
  { key: 'privacy', block: 'privacy', url: '/privacy/', title: 'Privacy Policy | Curiously Social', desc: 'How Curiously Social collects, uses and protects your information.', ld: [] },
  { key: 'refunds', block: 'refunds', url: '/refunds/', title: 'Refund and Cancellation Policy | Curiously Social', desc: 'Refunds and cancellations for Curiously Social guest tickets, member reservations and memberships.', ld: [] },
  { key: 'terms', block: 'terms', url: '/terms/', title: 'Membership Terms and Code of Conduct | Curiously Social', desc: 'Membership terms and the code of conduct for the Curiously Social community.', ld: [] },
];
const EVENT_TITLES = {
  'the-2027-edit': 'Vision Board Workshop, Sacramento Area | The 2027 Edit',
  'galentines-dinner': "Galentine's Dinner in Sacramento | Curiously Social",
};
for (const e of EV) {
  const url = `/experiences/${e.id}/`;
  const ld = [crumbs([['Home', '/'], ['Experiences', '/experiences/'], [e.t, url]])];
  if (e.date && EVENT && e.id === 'the-2027-edit') ld.unshift({ ...EVENT, url: SITE + url });
  const where = e.place ? ` at ${e.place}` : ' in the Sacramento area';
  PAGES.push({ key: 'event-' + e.id, block: 'event', event: e.id, url,
    title: EVENT_TITLES[e.id] || clip(`${e.t} for Women in Sacramento | Curiously Social`, 70),
    desc: clip(`${(e.sub || e.line).replace(/\.$/, '')}${where}. ${e.when ? e.when + '. ' : ''}A Curiously Social experience for women in midlife.`, 158), ld, img: e.img });
}

// ---------- 4. render each page ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function head(html, p) {
  const ldAll = { '@context': 'https://schema.org', '@graph': [ORG, WEB, ...p.ld] };
  const ogImg = p.img ? SITE + p.img : SITE + '/img/share-coffee.jpg';
  const sets = [
    [/<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)}</title>`],
    [/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`],
    [/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}${p.url}">`],
    [/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}${p.url}">`],
    [/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.key === 'home' ? 'Curiously Social | A Social Club for Women in Sacramento' : p.title)}">`],
    [/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`],
    [/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(p.key === 'home' ? 'Curiously Social | A Social Club for Women in Sacramento' : p.title)}">`],
    [/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(p.desc)}">`],
    [/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${ogImg}">`],
    [/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${ogImg}">`],
    [/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${JSON.stringify(ldAll, null, 1).replace(/<\//g, '<\\/')}\n</script>`],
  ];
  for (const [re, to] of sets) { if (!re.test(html)) throw new Error('head tag missing: ' + re); html = html.replace(re, () => to); }
  if (!p.img) html = html.replace(/<meta property="og:image:width"[^>]*><meta property="og:image:height"[^>]*>/, m => m);
  else html = html.replace(/<meta property="og:image:width"[^>]*><meta property="og:image:height"[^>]*>\n?/, '');
  return html;
}
function render(p) {
  let block = blocks[p.block];
  if (p.key !== 'home') block = block.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/, (m, a, t) => `<h1${a} class="ph1">${t}</h1>`);
  let html = prefix + block + suffix;
  html = html.replace('<body>', `<body data-page="${p.block}"${p.event ? ` data-event="${p.event}"` : ''}>`);
  html = html.replace('</head>', '<style>.ph1{font-size:clamp(26px,3.4vw,40px)}</style>\n</head>');
  html = head(html, p);
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(html, { url: SITE + p.url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  const d = dom.window.document;
  if (errors.length) throw new Error(p.url + ' script error: ' + errors.join(' | '));
  d.querySelectorAll('.nl a,.mnav a').forEach(a => { if (a.getAttribute('href') === p.url && p.url !== '/') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  d.querySelectorAll('script#luma-checkout').forEach(s => s.remove());
  const out = '<!DOCTYPE html>\n' + d.documentElement.outerHTML + '\n';
  dom.window.close();
  return out;
}
const written = [];
for (const p of PAGES) {
  const file = path.join(__dirname, p.url === '/' ? 'index.html' : p.url.replace(/^\//, '') + 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, render(p));
  written.push(p.url);
}

// ---------- 5. sitemap ----------
const noIndex = ['/privacy/', '/refunds/', '/terms/'];
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  written.filter(u => !noIndex.includes(u)).map(u => ` <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n') +
  `\n <url><loc>${SITE}/llms.txt</loc><lastmod>${TODAY}</lastmod></url>\n</urlset>\n`);
console.log('Built ' + written.length + ' pages:\n' + written.join('\n'));
