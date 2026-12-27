// Builds the static site from src/. No dependencies: node build.mjs
// The contact address comes from the CONTACT_EMAIL environment variable.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { projects } from './src/projects.mjs';
import { site, services, stack, steps, goals } from './src/content.mjs';

const email = process.env.CONTACT_EMAIL || '';
if (!email && process.env.VERCEL_ENV === 'production') throw new Error('Set CONTACT_EMAIL in the Vercel project settings before going live.');

const by = s => projects.find(p => p.slug === s);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const bar = '<i class="bar" aria-hidden="true"></i>';
const mark = '<svg viewBox="0 0 76 56" aria-hidden="true"><path fill="currentColor" d="M12 2l12 12-12 12L0 14zM38 2l12 12-12 12-12-12zM25 28l12 12-12 12-12-12z"/><path fill="#9d6bff" d="M64 2l12 12-12 12-12-12zM51 28l12 12-12 12-12-12z"/></svg>';
const arrow = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16L16 4M6 4h10v10" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const mailLink = email ? `<a href="mailto:${email}">${email}</a>` : '';

const img = (r, file, alt, w = 1424, h = 712, extra = 'loading="lazy"') => `<img src="${r}assets/img/${file}.webp" alt="${esc(alt)}" width="${w}" height="${h}" ${extra}>`;
const shot = (p, r, n = '') => `<figure class="win">${bar}${img(r, p.slug + n, `${p.name}: ${p.captions[n ? 1 : 0]}`)}</figure>`;
const phone = (p, r) => (p.phone ? `<figure class="phone">${img(r, p.slug + '-m', `${p.name} on a phone`, 384, 640)}</figure>` : '');

function visual(p, r) {
  const style = `style="--g:${p.ground};--k:${p.ink}"`;
  if (p.modules) return `<div class="vis type" ${style}><ul>${p.modules.map(m => `<li>${m}</li>`).join('')}</ul></div>`;
  if (p.art) return `<div class="vis art" ${style}>${img(r, p.slug, `${p.name}: ${p.captions[0]}`, 768, 384)}${phone(p, r)}</div>`;
  return `<div class="vis" ${style}>${shot(p, r, p.lead ? '-' + p.lead : '')}${phone(p, r)}</div>`;
}
const links = p => `<p class="links"><a href="work/${p.slug}.html">View project</a>${p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${p.label.includes('.') ? 'Visit website' : p.label}${arrow}</a>` : ''}</p>`;
const card = (p, cls) => `<article class="proj ${cls}"><a class="cover" href="work/${p.slug}.html" tabindex="-1" aria-hidden="true">${visual(p, '')}</a>
<div class="txt"><p class="meta"><span>${p.category}</span><span>${p.status}</span></p><h3><a href="work/${p.slug}.html">${p.name}</a></h3><p>${p.intro}</p>${links(p)}</div></article>`;

const nav = r => `<a class="skip" href="#main">Skip to content</a><header class="top"><div class="in"><a class="logo" href="${r}index.html#top" aria-label="Wafs Tech home">${mark}<span>Wafs Tech</span></a>
<button class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main">${['Work', 'Services', 'About', 'Process', 'Contact'].map(n => `<a href="${r}index.html#${n.toLowerCase()}">${n}</a>`).join('')}<a class="btn" href="${r}index.html#contact">Start a project</a></nav></div></header>`;
const foot = r => `<footer><div class="in"><a class="logo" href="${r}index.html#top" aria-label="Back to the top of the homepage">${mark}<span>Wafs Tech</span></a><p>${site.place}</p>${mailLink && `<p>${mailLink}</p>`}<p>© ${new Date().getFullYear()} Wafs Tech</p></div></footer>`;

const page = ({ r = '', path, title, desc, body, ld, search, tail = '' }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="claude:search" content="${esc(search)}">
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${site.url}/${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Wafs Tech"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${site.url}/${path}"><meta property="og:image" content="${site.url}/assets/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0c0b0e">
<link rel="icon" href="${r}assets/icon.svg" type="image/svg+xml"><link rel="preload" href="${r}assets/fonts/funnel.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/site.css"><script type="application/ld+json">${JSON.stringify(ld)}</script></head>
<body>
${nav(r)}
<main id="main">${body}</main>
${foot(r)}
<script src="${r}assets/site.js"></script>${tail}
</body></html>
`;

const reel = ['lagoslandcheck', 'shelovediamonds', 'fit-for-purpose', 'wafstax', 'caring-souls'].map(by);
const big = projects.filter(p => p.featured), more = projects.filter(p => !p.featured);
const spans = ['a', 'b', 'b', 'a', 'c'];

const home = `
<section class="hero dark" id="top"><div class="in">
<h1>Good ideas deserve <span>better technology.</span></h1>
<div class="intro"><p>Wafs Tech designs and builds websites, web apps and AI agents for businesses in Nigeria and the UK, and runs products of its own.</p>
<p class="acts"><a class="btn" href="#contact">Start a project</a><a class="btn line" href="#work">Explore our work</a></p>
<div class="reel" role="group" aria-label="Choose a project to preview">${reel.map((p, i) => `<button type="button" aria-pressed="${!i}">${p.name}</button>`).join('')}</div></div>
<div class="stage" id="stage"><figure class="win">${bar}<div>${reel.map((p, i) => img('', p.slug, `${p.name} website`, 1424, 712, i ? 'loading="lazy"' : 'class="on" fetchpriority="high"')).join('')}</div></figure>
<figure class="phone"><div>${reel.map((p, i) => img('', p.slug + '-m', `${p.name} on a phone`, 384, 640, i ? 'loading="lazy"' : 'class="on"')).join('')}</div></figure></div>
</div></section>

<section id="work" class="light"><div class="in"><div class="head"><h2>Selected work</h2><p>Our own products, client work, and sites for charities and the public. The screens are from the real websites and apps.</p></div>
${big.map(p => card(p, p.featured)).join('\n')}
<div class="more">${more.map((p, i) => card(p, spans[i])).join('\n')}</div></div></section>

<section id="services" class="dark"><div class="in"><h2>From the first idea to the finished product</h2>
<ol class="svc">${services.map(([n, d, s], i) => `<li><span class="n">0${i + 1}</span><h3>${n}</h3><div><p>${d}</p>${s ? `<a href="work/${s}.html">See ${by(s).name}</a>` : ''}</div></li>`).join('')}</ol></div></section>

<section id="about" class="founder"><div class="in"><h2>You work with the person who builds it.</h2>
<div class="cols"><div><p class="lead">Wafs Tech is led by Femi Shonde, the developer who plans, designs and builds your project. You speak to him directly from the first call to launch.</p><p>Nothing gets lost between what you asked for and what gets built, because the person listening is the person writing the code.</p></div>
<dl><div><dt>Since 2020</dt><dd>Building websites and software for clients</dd></div><div><dt>University of Ilorin</dt><dd>Studied Computer Science Education</dd></div><div><dt>CAC-registered</dt><dd>A registered Nigerian company, based in Ogun State</dd></div></dl></div></div></section>

<section id="stack" class="light"><div class="in"><div class="head"><h2>What we build with, and why</h2><p>Six tools we use often, and what each one does for your business.</p></div>
<ul class="stack">${stack.map(([n, d, u]) => `<li><h3>${n}</h3><p>${d}</p><small>Used in ${u}</small></li>`).join('')}</ul></div></section>

<section id="process" class="light tint"><div class="in"><h2>How a project runs</h2>
<ol class="steps">${steps.map(([n, d], i) => `<li><span class="n">0${i + 1}</span><h3>${n}</h3><p>${d}</p></li>`).join('')}</ol></div></section>

<section id="contact" class="dark"><div class="in"><h2>Let’s build something worth remembering.</h2>
<div class="cols"><div><h3>Not sure what you need?</h3><p>Pick your goal for a starting point. It also sets the first answer in the form.</p>
<div class="goals" role="group" aria-label="Your goal">${goals.map(g => `<button type="button" data-kind="${g[1]}" data-tip="${esc(g[2])}" data-slug="${g[3]}" data-name="${by(g[3]).name}" aria-pressed="false">${g[0]}</button>`).join('')}</div>
<p id="tip" role="status"></p>
<div class="reach">${mailLink}<a href="tel:${site.tel}">${site.phone}</a><span>${site.place}</span></div></div>
<form id="brief" data-mail="${email}"><label for="b-name">Your name<input id="b-name" autocomplete="name"></label>
<label for="b-kind">What you need<select id="b-kind">${['A website', 'An online shop', 'A web app', 'An AI agent', 'Brand design', 'Something else'].map(o => `<option>${o}</option>`).join('')}</select></label>
<label for="b-text">About the project<textarea id="b-text" placeholder="What it should do, who it is for, and when you need it"></textarea></label>
<p class="acts"><button class="btn">Open as email</button><button class="btn line" type="button" id="b-copy">Copy brief</button></p><p id="b-note" role="status"></p></form></div></div></section>`;

const org = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Wafs Tech', url: site.url, ...(email && { email }), telephone: site.tel, description: site.description, founder: { '@type': 'Person', name: 'Femi Shonde', alumniOf: 'University of Ilorin' }, address: { '@type': 'PostalAddress', addressRegion: 'Ogun State', addressCountry: 'NG' }, areaServed: ['Nigeria', 'United Kingdom'] };

writeFileSync('index.html', page({ path: '', title: site.title, desc: site.description, body: home, ld: org, search: 'Company website for Wafs Tech, a software studio. A portfolio of real websites and apps in browser and phone frames, with services, the founder, the process and a project brief that opens as an email. Near-black and warm white with electric purple. Also a homepage, agency site or studio portfolio.', tail: '\n' + readFileSync('src/restore.html', 'utf8').trim() }));

rmSync('work', { recursive: true, force: true });
mkdirSync('work');
projects.forEach((p, i) => {
  const next = projects[(i + 1) % projects.length], r = '../';
  const body = `<article class="case"><header class="dark"><div class="in"><p class="meta"><span>${p.category}</span><span>${p.status}</span></p><h1>${p.name}</h1><p class="lead">${p.intro}</p>${p.url ? `<a class="btn" href="${p.url}" target="_blank" rel="noopener">${p.label}${arrow}</a>` : ''}</div></header>
<div class="full">${visual({ ...p, lead: 0 }, r)}</div>
<div class="light"><div class="in body"><section><h2>The problem</h2><p class="lead">${p.problem}</p></section>
<section><h2>What we built</h2><ul>${p.built.map(b => `<li>${b}</li>`).join('')}</ul></section>
<section><h2>Built with</h2><p class="lead">${p.tech.join(', ')}</p></section>${p.note ? `<p class="note">${p.note}</p>` : ''}
${p.second ? `<div class="vis solo" style="--g:${p.ground};--k:${p.ink}">${shot(p, r, '-2')}<p>${p.captions[1]}</p></div>` : ''}</div></div>
<a class="next dark" href="${next.slug}.html"><span class="in"><small>Next project</small><b>${next.name}</b></span></a></article>`;
  writeFileSync(`work/${p.slug}.html`, page({ r, path: `work/${p.slug}.html`, title: `${p.name} | Wafs Tech`, desc: p.intro, body, ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.name, description: p.intro, creator: { '@type': 'Organization', name: 'Wafs Tech', url: site.url }, ...(p.url && { url: p.url }) }, search: `Project page for ${p.name} in a software studio's portfolio. ${p.intro} Shows the problem, what was built and the tools used, on near-black and warm white. Also a case study.` }));
});

const urls = ['', ...projects.map(p => `work/${p.slug}.html`)];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site.url}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built the homepage and ${projects.length} project pages${email ? '' : ' (no CONTACT_EMAIL set)'}`);
