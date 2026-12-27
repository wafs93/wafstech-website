{
  const $ = id => document.getElementById(id), all = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Menu */
  const menu = document.querySelector('.menu'), nav = $('nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  matchMedia('(min-width:821px)').addEventListener('change', () => setMenu(false));

  /* The lattice: a field of small diamonds lit by a slow violet light. The five large diamonds of the logo show through it. */
  const MARK = [[12, 14], [38, 14], [25, 40], [64, 14], [51, 40]];
  for (const cv of all('canvas[data-lattice]')) {
    const mode = cv.dataset.lattice, g = cv.getContext('2d'), pts = [];
    let W = 0, H = 0, on = false, raf = 0, last = 0;
    const size = () => {
      const d = Math.min(1.5, devicePixelRatio || 1), step = mode === 'mark' ? Math.max(15, cv.clientWidth / 26) : 22;
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      const u = mode === 'mark' ? W * 0.82 / 76 : Math.min(W * 0.27, 470) / 76, ox = mode === 'mark' ? W * 0.09 : W - 76 * u - W * 0.03, oy = mode === 'mark' ? H * 0.2 : 26;
      pts.length = 0;
      for (let j = 0, y = 0; y < H + step; j++, y += step / 2) for (let x = j % 2 ? step / 2 : 0; x < W + step; x += step) {
        const i = mode === 'soft' || (mode === 'hero' && W < 821) ? -1 : MARK.findIndex(([a, b]) => Math.abs(x - ox - a * u) + Math.abs(y - oy - b * u) < 11.4 * u);
        pts.push([x, y, i]);
      }
      draw(last);
    };
    const draw = t => {
      last = t;
      g.clearRect(0, 0, W, H);
      const s = t / 1000, lx = W * (0.62 + 0.3 * Math.sin(s * 0.21)), ly = H * (0.32 + 0.26 * Math.cos(s * 0.27)), R = Math.max(W, H) * (mode === 'mark' ? 0.55 : 0.36), base = mode === 'mark' ? 0.09 : 0.05, r0 = mode === 'mark' ? W / 26 * 0.42 : 4;
      for (const [x, y, i] of pts) {
        const d = Math.hypot(x - lx, y - ly) / R, light = d < 1 ? (1 - d) * (1 - d) : 0;
        const turn = i < 0 ? 0 : 0.5 + 0.5 * Math.sin(s * 0.8 - i * 1.1);
        const a = base + light * 0.42 + (i < 0 ? 0 : (mode === 'mark' ? 0.42 : 0.1) + turn * (mode === 'mark' ? 0.4 : 0.16)), r = r0 * (i < 0 ? 0.5 + light * 0.5 : 0.85);
        g.fillStyle = i >= 3 || i < 0 ? `rgba(150,96,255,${a})` : `rgba(226,214,250,${a})`;
        g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill();
      }
    };
    const loop = t => { raf = 0; if (!on || document.hidden) return; if (t - last > 48) draw(t); raf = requestAnimationFrame(loop); };
    const go = () => { if (!still && on && !raf) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; go(); }); io.observe(cv);
    document.addEventListener('visibilitychange', go);
  }

  /* Hero showcase. It pauses on hover, on focus, off screen and when asked. */
  const stage = $('stage');
  if (stage) {
    const hero = document.querySelector('.hero'), btns = all('.reel button', hero), sets = all('figure div', stage).map(d => [...d.children]), play = $('play'), TIME = 5500;
    let now = 0, run = !still, held = false, seen = true, timer = 0;
    const tick = () => { clearTimeout(timer); const go = run && !held && seen && !document.hidden; hero.classList.toggle('auto', go); if (go) timer = setTimeout(() => show(now + 1), TIME); };
    const show = n => {
      const was = now; now = (n + btns.length) % btns.length;
      sets.forEach(s => s.forEach((im, j) => { im.classList.toggle('on', j === now); im.classList.toggle('was', j === was && was !== now); }));
      btns.forEach((b, j) => b.setAttribute('aria-pressed', j === now));
      const b = btns[now];
      for (const a of [stage, $('now')]) a.href = b.dataset.href;
      stage.setAttribute('aria-label', 'View project: ' + b.textContent);
      $('now').firstElementChild.textContent = b.textContent;
      tick();
    };
    const setRun = v => { run = v; play.classList.toggle('stopped', !v); play.setAttribute('aria-label', v ? 'Pause the slideshow' : 'Play the slideshow'); tick(); };
    btns.forEach((b, i) => b.addEventListener('click', () => { show(i); setRun(false); }));
    $('prev').addEventListener('click', () => { show(now - 1); setRun(false); });
    $('next').addEventListener('click', () => { show(now + 1); setRun(false); });
    play.addEventListener('click', () => setRun(!run));
    document.querySelector('.reel').addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); show(now + d); setRun(false); btns[now].focus(); }
    });
    const area = document.querySelector('.show');
    for (const [ev, v] of [['pointerenter', 1], ['pointerleave', 0], ['focusin', 1], ['focusout', 0]]) area.addEventListener(ev, e => { if (e.pointerType !== 'touch') { held = !!v; tick(); } });
    let x0 = null;
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) { e.preventDefault(); show(now + (d < 0 ? 1 : -1)); setRun(false); } });
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; tick(); }); io.observe(stage);
    document.addEventListener('visibilitychange', tick);
    setRun(run);
  }

  /* Services: tabs on wide screens, a plain list on phones */
  const svc = $('svc');
  if (svc) {
    const tabs = all('[role=tab]', svc), panels = all('.panel', svc);
    const pick = (i, focus) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; }); panels.forEach((p, j) => p.classList.toggle('off', j !== i)); if (focus) tabs[i].focus(); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => { const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); pick((to + tabs.length) % tabs.length, true); } });
    });
    const roles = () => { const w = matchMedia('(min-width:821px)').matches; panels.forEach((p, i) => { if (w) { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); } else { p.removeAttribute('role'); p.removeAttribute('aria-labelledby'); } }); };
    roles(); matchMedia('(min-width:821px)').addEventListener('change', roles);
  }

  /* Portfolio filters. The choice sits in the address, so a filtered view can be shared. */
  const fs = all('.filters button');
  if (fs.length) {
    const cards = all('.more .proj'), pat = ['a', 'b', 'b', 'a'];
    const apply = (k, push) => {
      const f = fs.find(b => b.dataset.f === k) || fs[0]; k = f.dataset.f;
      fs.forEach(b => b.setAttribute('aria-pressed', b === f));
      const vis = cards.filter(c => (c.hidden = k !== 'all' && !c.dataset.tags.split(' ').includes(k), !c.hidden));
      vis.forEach((c, i) => { c.classList.remove('a', 'b', 'c'); c.classList.add(vis.length % 2 && i === vis.length - 1 ? 'c' : pat[i % 4]); });
      $('shown').textContent = k === 'all' ? `Showing all ${cards.length} projects` : `Showing ${vis.length} of ${cards.length} projects`;
      if (push) history.replaceState(null, '', k === 'all' ? location.pathname : '#' + k);
    };
    fs.forEach(b => b.addEventListener('click', () => apply(b.dataset.f, true)));
    addEventListener('hashchange', () => apply(location.hash.slice(1)));
    apply(location.hash.slice(1));
  }

  /* "Start a similar project" carries the project type to the form */
  for (const a of all('[data-start]')) a.addEventListener('click', () => { try { sessionStorage.setItem('wafs-start', JSON.stringify([a.dataset.start, a.dataset.like])); } catch { /* storage is off */ } });

  /* Enquiry form */
  const form = $('brief');
  if (form) {
    const mail = form.dataset.mail, note = (t, bad) => { $('b-note').textContent = t; $('b-note').classList.toggle('bad', !!bad); };
    const val = id => $(id).value.trim();
    const set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); };
    const text = () => `Name: ${val('b-name')}\n${val('b-mail') ? `Email: ${val('b-mail')}\n` : ''}Project: ${$('b-kind').value}\n\n${val('b-text')}`;
    try {
      const s = JSON.parse(sessionStorage.getItem('wafs-start') || 'null'); sessionStorage.removeItem('wafs-start');
      if (s) { set('b-kind', s[0]); if (!val('b-text')) set('b-text', `I saw ${s[1]} and would like something similar. `); }
    } catch { /* storage is off */ }

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!$('b-send').hidden && document.activeElement?.tagName === 'INPUT') return send();
      location.href = `mailto:${mail}?subject=${encodeURIComponent('New project: ' + $('b-kind').value)}&body=${encodeURIComponent(text())}`;
      note(`If no email opened, copy the brief and send it to ${mail}.`);
    });
    $('b-copy').addEventListener('click', () => {
      const no = () => note('Copying was blocked. Please select the text and copy it.', true);
      try { navigator.clipboard.writeText(text()).then(() => note('Brief copied.'), no); } catch { no(); }
    });

    const errs = e => { let first; for (const [k, id] of [['name', 'b-name'], ['email', 'b-mail'], ['text', 'b-text']]) { const m = (e || {})[k] || ''; $('e-' + k).textContent = m; $(id).toggleAttribute('aria-invalid', false); if (m) { $(id).setAttribute('aria-invalid', 'true'); first ||= $(id); } } first?.focus(); return !first; };
    const post = async (url, data) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); let j = {}; try { j = await r.json(); } catch { /* not JSON */ } return { ok: r.ok, ...j }; };
    const send = async () => {
      if (!errs({ name: val('b-name') ? '' : 'Please add your name.', email: /^\S+@\S+\.\S{2,}$/.test(val('b-mail')) ? '' : 'Please add an email address we can reply to.', text: val('b-text').length >= 10 ? '' : 'Please tell us a little about the project.' })) return note('Please check the form.', true);
      const b = $('b-send'); b.disabled = true; b.textContent = 'Sending'; note('Sending your enquiry.');
      try {
        const r = await post('api/enquiry', { name: val('b-name'), email: val('b-mail'), kind: $('b-kind').value, text: val('b-text'), website: $('b-website').value });
        if (r.ok === true && !r.error) { form.reset(); note('Your enquiry was sent. We will reply to the email address you gave.'); }
        else { errs(r.errors); note(r.error || 'Your enquiry was not sent. Please use "Open as email".', true); }
      } catch { note('Your enquiry was not sent. Check your connection, or use "Open as email".', true); }
      b.disabled = false; b.textContent = 'Send enquiry';
    };
    $('b-send').addEventListener('click', send);

    /* Goals: fixed suggestions that always work */
    const gs = all('.goals button');
    const el = (tag, txt, cls) => { const n = document.createElement(tag); if (txt) n.textContent = txt; if (cls) n.className = cls; return n; };
    const link = (href, txt) => { const a = el('a', txt); a.href = href; return a; };
    gs.forEach(b => b.addEventListener('click', () => {
      gs.forEach(x => x.setAttribute('aria-pressed', x === b));
      set('b-kind', b.dataset.kind);
      const p = el('p', b.dataset.tip), q = el('p', '', 'acts');
      q.append(link(`work/${b.dataset.slug}.html`, `See ${b.dataset.name}`), link('#contact', 'Go to the form'));
      $('tip').replaceChildren(p, q);
    }));

    /* The AI brief and direct sending appear only when the server says they are ready */
    fetch('api/status').then(r => (r.ok ? r.json() : {})).catch(() => ({})).then(s => {
      if (s.consult === true) { $('ai').hidden = false; $('pick').hidden = true; }
      if (s.enquiry === true) { $('b-send').hidden = $('b-mailrow').hidden = false; $('b-open').classList.add('line'); }
    });
    $('idea').addEventListener('submit', async e => {
      e.preventDefault();
      const b = $('i-go'), n = $('i-note'), out = $('out'), idea = val('i-text');
      if (idea.length < 20) { n.textContent = 'Please write a little more, at least a sentence.'; $('i-text').focus(); return; }
      b.disabled = true; b.textContent = 'Shaping your idea'; n.textContent = 'This takes a few seconds.'; out.hidden = true;
      try {
        const r = await post('api/consult', { idea });
        if (!r.ok || r.error || !r.brief) throw new Error(r.error || '');
        const list = (h, xs) => { if (!xs?.length) return []; const u = el('ul'); xs.forEach(x => u.append(el('li', x))); return [el('h4', h), u]; };
        const use = el('button', 'Use this in my enquiry', 'btn'), like = el('p', '', 'acts');
        use.type = 'button';
        use.addEventListener('click', () => {
          set('b-kind', r.productType);
          set('b-text', [r.brief, r.features.length && 'Features to consider:\n' + r.features.map(x => '- ' + x).join('\n'), r.questions.length && 'To discuss:\n' + r.questions.map(x => '- ' + x).join('\n')].filter(Boolean).join('\n\n'));
          $('contact').scrollIntoView(); $('b-name').focus({ preventScroll: true });
        });
        (r.projects || []).forEach(p => like.append(link(`work/${p.slug}.html`, `See ${p.name}`)));
        out.replaceChildren(el('p', 'AI-generated suggestion. Please check it before you rely on it.', 'fine'), el('h3', r.productType), el('p', r.why), el('h4', 'Your brief'), el('p', r.brief), ...list('Features to consider', r.features), ...list('Questions to settle first', r.questions), ...(like.children.length ? [el('h4', 'Similar work'), like] : []), use);
        out.hidden = false; n.textContent = 'Your brief is ready.'; out.focus();
      } catch (err) { n.textContent = err.message && !/fetch|JSON/i.test(err.message) ? err.message : 'We could not write a brief just now. Pick a goal below or use the form.'; }
      b.disabled = false; b.textContent = 'Shape my idea';
    });
  }
}
