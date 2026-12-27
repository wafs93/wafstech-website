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

  /* A quiet field of small diamonds behind the hero, lit by a slow violet light */
  for (const cv of all('canvas[data-lattice]')) {
    const g = cv.getContext('2d'), pts = [];
    let W = 0, H = 0, on = false, raf = 0, last = 0;
    const size = () => {
      const d = Math.min(1.5, devicePixelRatio || 1), step = 24;
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      pts.length = 0;
      for (let j = 0, y = 0; y < H + step; j++, y += step / 2) for (let x = j % 2 ? step / 2 : 0; x < W + step; x += step) pts.push([x, y]);
      draw(last);
    };
    const draw = t => {
      last = t;
      g.clearRect(0, 0, W, H);
      const s = t / 1000, lx = W * (0.7 + 0.2 * Math.sin(s * 0.21)), ly = H * (0.32 + 0.2 * Math.cos(s * 0.27)), R = Math.max(W, H) * 0.4;
      for (const [x, y] of pts) {
        const d = Math.hypot(x - lx, y - ly) / R, light = d < 1 ? (1 - d) * (1 - d) : 0, r = 1.6 + light;
        g.fillStyle = `rgba(150,96,255,${0.05 + light * 0.3})`;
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
      now = (n + btns.length) % btns.length;
      sets.forEach(s => s.forEach((im, j) => { im.classList.toggle('on', j === now); }));
      btns.forEach((b, j) => b.setAttribute('aria-pressed', j === now));
      const b = btns[now];
      for (const a of [stage, $('now')]) a.href = b.dataset.href;
      for (const a of [stage, $('now')]) a.setAttribute('aria-label', 'View project: ' + b.textContent);
      $('now').textContent = b.textContent;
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

  /* Services: tabs on wide screens, an accordion on phones. Both share one open panel. */
  const svc = $('svc');
  if (svc) {
    const tabs = all('[role=tab]', svc), panels = all('.panel', svc), accs = all('.acc', svc), wide = matchMedia('(min-width:821px)');
    let open = 0;
    const pick = (i, focus) => {
      open = i;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach((p, j) => { p.classList.toggle('off', j !== i); accs[j].setAttribute('aria-expanded', j === i); });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => { const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); pick((to + tabs.length) % tabs.length, true); } });
    });
    accs.forEach((b, i) => b.addEventListener('click', () => {
      const y = b.getBoundingClientRect().top;
      pick(open === i ? -1 : i);
      scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });
    }));
    const roles = () => { if (wide.matches && open < 0) pick(0); panels.forEach((p, i) => { if (wide.matches) { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); } else { p.removeAttribute('role'); p.removeAttribute('aria-labelledby'); } }); };
    roles(); wide.addEventListener('change', roles);
  }

  /* Portfolio filters. The choice sits in the address, so a filtered view can be shared. */
  const fs = all('.filters button');
  if (fs.length) {
    const cards = all('.cards .proj');
    const apply = (k, push) => {
      const f = fs.find(b => b.dataset.f === k) || fs[0]; k = f.dataset.f;
      fs.forEach(b => b.setAttribute('aria-pressed', b === f));
      const vis = cards.filter(c => (c.hidden = k !== 'all' && !c.dataset.tags.split(' ').includes(k), !c.hidden));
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
      if (s.consult === true) { $('ai').hidden = false; }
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
