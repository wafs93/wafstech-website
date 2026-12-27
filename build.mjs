// Builds the static site from src/. No dependencies: node build.mjs
// The contact address is in src/content.mjs. CONTACT_EMAIL overrides it if set.
// To show a founder photo, save it as assets/img/femi.webp (portrait, about 900 by 1125).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { projects } from './src/projects.mjs';
import { site, services, stack, steps, goals } from './src/content.mjs';

const email = process.env.CONTACT_EMAIL || site.email;
const by = s => projects.find(p => p.slug === s);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const bar = '<i class="bar" aria-hidden="true"></i>';
const W = ['M12 2l12 12-12 12L0 14z', 'M38 2l12 12-12 12-12-12z', 'M25 28l12 12-12 12-12-12z', 'M64 2l12 12-12 12-12-12z', 'M51 28l12 12-12 12-12-12z'];
const mark = `<svg viewBox="0 0 76 56" aria-hidden="true"><path fill="currentColor" d="${W.slice(0, 3).join('')}"/><path fill="#9d6bff" d="${W.slice(3).join('')}"/></svg>`;
const arrow = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16L16 4M6 4h10v10" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const mailLink = `<a href="mailto:${email}">${email}</a>`;

/* Pictures. Wide screens come in two sizes. */
const wide = (r, file, alt, extra = '', sizes = '(max-width:639px) 88vw, (max-width:1295px) 45vw, 560px') => `<img src="${r}assets/img/${file}.webp" srcset="${r}assets/img/${file}-s.webp 760w, ${r}assets/img/${file}.webp 1424w" sizes="${sizes}" alt="${esc(alt)}" width="1424" height="712" ${extra}>`;
const small = (r, file, alt, w = 384, h = 640, extra = '') => `<img src="${r}assets/img/${file}.webp" alt="${esc(alt)}" width="${w}" height="${h}" ${extra}>`;
const win = (r, file, alt, extra, sizes) => `<figure class="win">${bar}${wide(r, file, alt, extra, sizes)}</figure>`;
const phone = (r, file, alt, tall) => `<figure class="phone">${small(r, file, alt, tall ? 480 : 384, tall ? 800 : 640)}</figure>`;
const tint = p => `style="--g:${p.ground};--k:${p.ink}"`;

/* Diagrams */
const flow = list => `<ol class="flow">${list.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
const arch = `<div class="arch" role="group" aria-label="How Sunshoos Accounting is put together">
<div class="row"><div class="node"><b>Clients</b><span>Upload documents through a client page</span></div><div class="node"><b>Practice staff</b><span>Sign in to the dashboard and document inbox</span></div></div>
<div class="row one"><div class="node main"><b>The platform</b><span>React app</span><ul>${['Bank statement to P&amp;L', 'VAT return', 'Corporation tax', 'Payroll', 'Self assessment', 'Annual accounts', 'Confirmation statement', 'Company formation', 'Deadlines'].map(m => `<li>${m}</li>`).join('')}</ul></div></div>
<div class="row four"><div class="node ai"><b>OpenAI</b><span>Sorts transactions into categories</span></div><div class="node"><b>Python service</b><span>Works out every figure and writes the Excel and PDF files</span></div><div class="node"><b>Supabase</b><span>Keeps saved records and uploads</span></div><div class="node"><b>Companies House</b><span>Looks up company details</span></div></div></div>`;

const sorting = `<div class="sort"><div class="sheet"><b>Bank statement</b>${'<i></i>'.repeat(4)}</div><div class="sheet"><b>Sorted by AI</b><span>Sales</span><span>Travel</span><span>Supplies</span><span class="flag">Needs review</span></div></div>`;
function visual(p, r, extra, sizes) {
  if (p.diagram) return `<div class="vis dia" ${tint(p)}>${sorting}</div>`;
  if (p.phones) return `<div class="vis trio" ${tint(p)}>${p.phones.map((f, i) => phone(r, f, `${p.name}: screen ${i + 1} of 3`, true)).join('')}</div>`;
  return `<div class="vis" ${tint(p)}>${win(r, p.slug + (p.lead || ''), `${p.name}: ${p.captions}`, extra, sizes)}${p.phone ? phone(r, p.slug + '-m', `${p.name} on a phone`) : ''}</div>`;
}
const meta = p => `<p class="meta">${p.status} · ${p.category}</p>`;
const visit = p => (p.url && !p.offline ? p.url : '');
const links = p => `<p class="links"><a class="go" href="work/${p.slug}.html" aria-label="View project: ${p.name}">View project</a>${visit(p) ? `<a class="go" href="${p.url}" target="_blank" rel="noopener" aria-label="Visit site: ${p.name} (opens in a new tab)">Visit site${arrow}</a>` : ''}</p>`;
const card = (p, h = 'h3') => `<article class="proj" data-tags="${[p.own ? 'own' : 'client', ...p.tags].join(' ')}"><a class="cover" href="work/${p.slug}.html" tabindex="-1" aria-hidden="true">${visual(p, '', 'loading="lazy"')}</a>
<div class="txt">${meta(p)}<${h} class="name"><a href="work/${p.slug}.html">${p.name}</a></${h}><p>${p.short}</p>${links(p)}</div></article>`;

/* Page shell */
const items = [['Work', 'work.html'], ['Services', 'index.html#services'], ['About', 'index.html#about'], ['Process', 'index.html#process'], ['Contact', 'index.html#contact']];
const nav = (r, here) => `<a class="skip" href="#main">Skip to content</a><header class="top"><div class="in"><a class="logo" href="${r}index.html#top" aria-label="Wafs Tech home">${mark}<span>Wafs Tech</span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main">${items.map(([n, u]) => `<a href="${r}${u}"${here === n ? ' aria-current="page"' : ''}>${n}</a>`).join('')}<a class="btn" href="${r}index.html#contact">Start a project</a></nav></div></header>`;
const foot = r => `<footer><div class="in"><div><a class="logo" href="${r}index.html#top" aria-label="Wafs Tech, back to the homepage">${mark}<span>Wafs Tech</span></a><p><a href="${r}work.html">All work</a></p><p>${site.place}</p><p>${mailLink}</p><p>© ${new Date().getFullYear()} Wafs Tech</p></div></div></footer>`;

const page = ({ r = '', path, title, desc, body, ld, search, here, tail = '' }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="claude:search" content="${esc(search)}">
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${site.url}/${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Wafs Tech"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${site.url}/${path}"><meta property="og:image" content="${site.url}/assets/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0c0b0e">
<link rel="icon" href="${r}assets/icon.svg" type="image/svg+xml"><link rel="preload" href="${r}assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/site.css"><script type="application/ld+json">${JSON.stringify(ld)}</script></head>
<body>
${nav(r, here)}
<main id="main">${body}</main>
${foot(r)}
<script src="${r}assets/site.js" defer></script>${tail}
</body></html>
`;

/* Homepage */
const reel = ['lagoslandcheck', 'shelovediamonds', 'fit-for-purpose', 'wafstax', 'caring-souls'].map(by);
const homeWork = projects.filter(p => p.home);
const own = projects.filter(p => p.own).length;
const later = i => (i ? 'fetchpriority="low"' : 'class="on" fetchpriority="high"');
const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;

const chat = [['Customer', 'How much is delivery to Abeokuta?'], ['Agent', 'Checks your own price list, then replies.'], ['Agent', 'Passes anything it is unsure about to you.']];
const panels = {
  web: `<div class="pv" ${tint(by('vll-healthcare'))}>${win('', 'vll-healthcare', 'VLL Healthcare homepage', 'loading="lazy"')}${phone('', 'vll-healthcare-m', 'VLL Healthcare on a phone')}</div>`,
  shop: `<div class="pv shop" ${tint(by('shelovediamonds'))}>${win('', 'shelovediamonds-3', 'A SheLoveDiamonds product page', 'loading="lazy"')}</div>`,
  app: `<div class="pv app" ${tint(by('sunshoos-accounting'))}>${sorting}</div>`,
  ai: `<div class="pv ai" style="--g:#0b7a50;--k:#fff"><ol class="chat">${chat.map(([w, t]) => `<li class="${w.toLowerCase()}"><small>${w}</small>${t}</li>`).join('')}</ol></div>`,
  brand: `<div class="pv brand" style="--g:#e9e4da;--k:#17141c"><svg viewBox="-14 -12 104 80" role="img" aria-label="The Wafs Tech mark on its construction lines"><g fill="none" stroke="#6d1fff" stroke-width=".25">${[0, 12, 24, 26, 38, 50, 52, 64, 76].map(x => `<path d="M${x}-9v74"/>`).join('')}${[2, 14, 26, 28, 40, 52].map(y => `<path d="M-11 ${y}h98"/>`).join('')}</g><path fill="#17141c" d="${W.slice(0, 3).join('')}"/><path fill="#6d1fff" d="${W.slice(3).join('')}"/></svg></div>`,
};

const photo = existsSync('assets/img/femi.webp');
const home = `
<section class="hero dark" id="top"><canvas class="lattice" data-lattice aria-hidden="true"></canvas><div class="in">
<div class="intro"><h1>We build digital products that matter.</h1><p class="lead">Websites, software and AI solutions for ambitious businesses.</p>
<p class="acts"><a class="btn" href="#contact">Start a project</a><a class="btn line" href="work.html">See our work</a></p></div>
<div class="show"><a class="stage" id="stage" href="work/${reel[0].slug}.html" aria-label="View project: ${reel[0].name}"><figure class="win">${bar}<div>${reel.map((p, i) => wide('', p.slug, `${p.name} website`, later(i), '(max-width:820px) 92vw, 56vw')).join('')}</div></figure>
<figure class="phone"><div>${reel.map((p, i) => small('', p.slug + '-m', `${p.name} on a phone`, 384, 640, later(i))).join('')}</div></figure></a>
<div class="ctl"><a id="now" href="work/${reel[0].slug}.html" aria-label="View project: ${reel[0].name}">${reel[0].name}</a><span><button type="button" id="prev" aria-label="Previous project">${icon('<path d="M12.5 4l-6 6 6 6"/>')}</button><button type="button" id="play" aria-label="Pause the slideshow">${icon('<path class="pa" d="M7 4v12M13 4v12"/><path class="pl" d="M6 4l10 6-10 6z"/>')}</button><button type="button" id="next" aria-label="Next project">${icon('<path d="M7.5 4l6 6-6 6"/>')}</button></span></div></div>
<div class="reel" role="group" aria-label="Projects on show">${reel.map((p, i) => `<button type="button" aria-pressed="${!i}" data-href="work/${p.slug}.html">${p.name}</button>`).join('')}</div>
</div></section>

<section id="work" class="light"><div class="in"><div class="head"><h2>Selected work</h2><a class="go" href="work.html">All ${projects.length} projects</a></div>
<div class="cards">${homeWork.map(p => card(p)).join('\n')}</div></div></section>

<section id="services" class="dark"><div class="in"><div class="head"><h2>What we do</h2></div>
<div class="svc" id="svc"><div class="tabs" role="tablist" aria-label="Services" aria-orientation="vertical">${services.map(([k, n], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
<div class="panels">${services.map(([k, n, d, l], i) => `<div class="panel${i ? ' off' : ''}" id="p-${k}"><h3><button type="button" class="acc" aria-expanded="${!i}" aria-controls="c-${k}">${n}</button></h3><div class="pbody" id="c-${k}">${panels[k]}<div class="say"><p>${d}</p>${l ? `<a class="go" href="work/${l}.html">See ${by(l).name}</a>` : ''}</div></div></div>`).join('')}</div></div></div></section>

<section id="about" class="light"><div class="in founder${photo ? ' pic' : ''}"><h2>Meet the founder</h2>
${photo ? `<div class="portrait">${small('', 'femi', 'Femi Shonde, founder of Wafs Tech', 900, 1125, 'loading="lazy"')}</div>` : ''}<div class="bio"><p class="who"><b>Femi Shonde</b>Founder and CEO</p>
<p class="lead">Femi plans, designs and builds every project himself. You speak directly to the person doing the work, from first call to launch.</p>
<dl class="facts"><div><dt>Since 2020</dt><dd>Building for clients in Nigeria and the UK</dd></div><div><dt>CAC-registered</dt><dd>Based in Ogun State, Nigeria</dd></div><div><dt>${own} own products</dt><dd>Designed and built in-house</dd></div></dl></div></div></section>

<section id="process" class="light ruled"><div class="in"><h2>How we work</h2>
<ol class="steps">${steps.map(([n, d], i) => `<li><span class="n" aria-hidden="true">${i + 1}</span><h3>${n}</h3><p>${d}</p></li>`).join('')}</ol></div></section>

<section id="stack" class="light ruled"><div class="in"><h2>Our technology</h2><ul class="tools">${stack.map(([n]) => `<li>${n}</li>`).join('')}</ul></div></section>

<section id="shape" class="dark"><div class="in cols"><h2>What are you building?</h2>
<div><div id="ai" hidden><form id="idea"><label for="i-text">Describe your idea or problem<textarea id="i-text" maxlength="1500" placeholder="For example: I run a bakery and take orders on WhatsApp. I lose track of who has paid."></textarea></label>
<p class="fine">Your text is sent to OpenAI to write a first brief. We do not store it. Please leave out private details.</p>
<p class="acts"><button class="btn" id="i-go">Shape my idea</button></p><p id="i-note" role="status"></p></form><div id="out" tabindex="-1" hidden></div><p class="or">Or pick a goal</p></div>
<div class="goals" role="group" aria-label="Your goal">${goals.map(g => `<button type="button" data-kind="${g[1]}" data-tip="${esc(g[2])}" data-slug="${g[3]}" data-name="${by(g[3]).name}" aria-pressed="false">${g[0]}</button>`).join('')}</div>
<div id="tip" role="status"></div></div></div></section>

<section id="contact" class="dark ruled"><div class="in cols"><div class="reach"><h2>Let’s build something.</h2>${mailLink}<a href="tel:${site.tel}">${site.phone}</a><span>${site.place}</span></div>
<form id="brief" data-mail="${email}" novalidate><label for="b-name">Your name<input id="b-name" autocomplete="name" aria-describedby="e-name"></label><p class="err" id="e-name"></p>
<div id="b-mailrow" hidden><label for="b-mail">Your email<input id="b-mail" type="email" autocomplete="email" aria-describedby="e-email"></label><p class="err" id="e-email"></p></div>
<label for="b-kind">What you need<select id="b-kind">${['A website', 'An online shop', 'A web app', 'An AI agent', 'Brand design', 'Something else'].map(o => `<option>${o}</option>`).join('')}</select></label>
<label for="b-text">About the project<textarea id="b-text" placeholder="What it should do and when you need it" aria-describedby="e-text"></textarea></label><p class="err" id="e-text"></p>
<p class="trap" aria-hidden="true"><label for="b-website">Leave this empty<input id="b-website" tabindex="-1" autocomplete="off"></label></p>
<p class="acts"><button class="btn" id="b-send" type="button" hidden>Send enquiry</button><button class="btn" id="b-open">Open as email</button><button class="btn line" type="button" id="b-copy">Copy brief</button></p><p id="b-note" role="status"></p></form></div></section>`;

const org = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Wafs Tech', url: site.url, email, telephone: site.tel, description: site.description, founder: { '@type': 'Person', name: 'Femi Shonde', jobTitle: 'Founder and CEO' }, address: { '@type': 'PostalAddress', addressRegion: 'Ogun State', addressCountry: 'NG' }, areaServed: ['Nigeria', 'United Kingdom'] };
const studio = { '@type': 'Organization', name: 'Wafs Tech', url: site.url };

writeFileSync('index.html', page({ path: '', title: site.title, desc: site.description, body: home, ld: org, search: 'Company website for Wafs Tech, a software studio. Real websites and apps in browser and phone frames, a services explorer, the founder, a helper that shapes an idea into a brief, and an enquiry form. Near-black and warm white with one purple accent. Also a homepage, agency site or studio portfolio.', tail: '\n' + readFileSync('src/restore.html', 'utf8').trim() }));

/* All work */
const filters = [['all', 'All'], ['own', 'Our products'], ['client', 'Client work'], ['ai', 'Uses AI'], ['app', 'Apps'], ['web', 'Websites'], ['shop', 'Online shops']];
const count = k => (k === 'all' ? projects.length : projects.filter(p => p.tags.includes(k) || k === (p.own ? 'own' : 'client')).length);
writeFileSync('work.html', page({
  path: 'work.html', here: 'Work', title: 'Our work | Wafs Tech', desc: `All ${projects.length} projects from Wafs Tech: our own products, client work, and sites for charities and non-profits.`,
  search: `Portfolio page for a software studio with ${projects.length} projects. Visitors filter by own products, client work, AI, apps, websites and shops, then open a case study. Real screens on bold project colours. Also a gallery, case study list or work index.`,
  ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Our work', url: `${site.url}/work.html`, creator: studio, hasPart: projects.map(p => ({ '@type': 'CreativeWork', name: p.name, url: `${site.url}/work/${p.slug}.html` })) },
  body: `<section class="dark workhead"><div class="in"><h1>Our work</h1><p class="lead">${own} products of our own, and ${projects.length - own} projects for clients, charities and non-profits.</p></div></section>
<section class="light"><div class="in"><div class="filters" role="group" aria-label="Filter projects">${filters.map(([k, n], i) => `<button type="button" data-f="${k}" aria-pressed="${!i}">${n} <span>${count(k)}</span></button>`).join('')}</div><p id="shown" role="status">Showing all ${projects.length} projects</p>
<div class="cards three">${projects.map(p => card(p, 'h2')).join('\n')}</div></div></section>`,
}));

/* Case studies */
rmSync('work', { recursive: true, force: true });
mkdirSync('work');
const kindFor = p => (p.tags.includes('shop') ? 'An online shop' : p.tags.includes('web') ? 'A website' : p.tags.includes('ai') && p.own ? 'An AI agent' : 'A web app');
const techList = p => {
  const known = stack.filter(([n]) => p.tech.includes(n)), other = p.tech.filter(t => !known.some(([n]) => n === t));
  return (known.length ? `<ul class="tech">${known.map(([n, d]) => `<li><b>${n}</b>${d}</li>`).join('')}</ul>` : '') + (other.length ? `<ul class="tech also">${other.map(t => `<li>${t}</li>`).join('')}</ul>` : '');
};
projects.forEach((p, i) => {
  const next = projects[(i + 1) % projects.length], r = '../', gal = p.gallery || [];
  const body = `<article class="case"><header ${tint(p)}><div class="in"><p class="back"><a href="../work.html">All work</a></p>${meta(p)}<h1>${p.name}</h1><p class="lead">${p.intro}</p>${visit(p) ? `<a class="btn ink" href="${p.url}" target="_blank" rel="noopener">${p.label}${arrow}</a>` : ''}
<div class="full">${p.diagram ? `<div class="vis dia" ${tint(p)}>${arch}</div>` : visual({ ...p, lead: '' }, r, 'fetchpriority="high"', '(max-width:1039px) 92vw, 1040px')}</div></div></header>
<div class="light"><div class="in body">
<section><h2>The problem</h2><p class="lead">${p.problem}</p></section>
<section><h2>What we built</h2><ul>${p.built.map(b => `<li>${b}</li>`).join('')}</ul></section>
<section class="wideflow"><h2>${p.diagram ? 'From bank statement to return' : 'How it works'}</h2>${flow(p.flow)}</section>
${gal.length ? `<div class="gal ${p.tall ? 'tall' : ''} g${gal.length}">${gal.map(([f, c]) => `<figure ${tint(p)}><div>${p.tall ? phone(r, f, `${p.name}: ${c}`, true) : win(r, f, `${p.name}: ${c}`, 'loading="lazy"')}</div><figcaption>${c}</figcaption></figure>`).join('')}</div>` : ''}
<section><h2>The hard part</h2><p>${p.challenge}</p></section>
<section><h2>How we built it</h2><div><p>${p.how}</p>${techList(p)}</div></section>
<section><h2>Why it matters</h2><p class="lead">${p.value}</p></section>
${p.note ? `<p class="note">${p.note}</p>` : ''}</div></div>
<section class="ask dark"><div class="in"><h2>Need something like this?</h2><p class="acts"><a class="btn" href="../index.html#contact" data-start="${kindFor(p)}" data-like="${p.name}">Start a similar project</a><a class="btn line" href="../work.html">Back to all work</a></p>
<a class="next" href="${next.slug}.html"><small>Next project</small><b>${next.name}</b></a></div></section></article>`;
  writeFileSync(`work/${p.slug}.html`, page({ r, here: 'Work', path: `work/${p.slug}.html`, title: `${p.name} | Wafs Tech`, desc: p.intro, body, ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.name, description: p.intro, creator: studio, ...(visit(p) && { url: p.url }) }, search: `Case study for ${p.name} in a software studio's portfolio. ${p.intro} Shows the problem, what was built, a step diagram, real screens and the technical approach, in the project's own colours.` }));
});

/* Facts for the project consultant, so it never works from anything else */
writeFileSync('api/_facts.mjs', `// Written by build.mjs from src/. Do not edit.\nexport const facts = ${JSON.stringify({
  company: 'Wafs Tech is a CAC-registered technology studio in Ogun State, Nigeria, led by its founder Femi Shonde. It has worked with clients since 2020, in Nigeria and the UK.',
  kinds: ['A website', 'An online shop', 'A web app', 'An AI agent', 'Brand design', 'Something else'],
  services: services.map(([, n, d]) => `${n}: ${d}`), process: steps.map(([n, d]) => `${n}: ${d}`),
  projects: projects.map(p => ({ slug: p.slug, name: p.name, about: p.intro })),
}, null, 1)};\n`);

const urls = ['', 'work.html', ...projects.map(p => `work/${p.slug}.html`)];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site.url}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built the homepage, the work page and ${projects.length} case studies`);
