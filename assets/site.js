{
  const $ = id => document.getElementById(id), menu = document.querySelector('.menu'), nav = $('nav');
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

  // Hero showcase: moves on by itself until the visitor picks a project
  const stage = $('stage');
  if (stage) {
    const hero = document.querySelector('.hero'), btns = [...hero.querySelectorAll('.reel button')];
    const sets = [...stage.querySelectorAll('figure div')].map(d => [...d.children]);
    let now = 0, auto = !matchMedia('(prefers-reduced-motion:reduce)').matches, seen = true;
    const show = i => {
      now = i;
      sets.forEach(s => s.forEach((im, j) => { im.classList.toggle('on', j === i); if (j === i) im.loading = 'eager'; }));
      btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    };
    if (auto) hero.classList.add('auto');
    btns.forEach((b, i) => b.addEventListener('click', () => { auto = false; hero.classList.remove('auto'); show(i); }));
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; });
    io.observe(stage);
    setInterval(() => { if (auto && seen && !document.hidden) show((now + 1) % btns.length); }, 5000);
  }

  // Project brief
  const form = $('brief');
  if (form) {
    const mail = form.dataset.mail, note = t => { $('b-note').textContent = t; };
    const text = () => `Name: ${$('b-name').value.trim()}\nProject: ${$('b-kind').value}\n\n${$('b-text').value.trim()}`;
    form.addEventListener('submit', e => {
      e.preventDefault();
      location.href = `mailto:${mail}?subject=${encodeURIComponent('New project: ' + $('b-kind').value)}&body=${encodeURIComponent(text())}`;
      note(`If no email opened, copy the brief and send it to us${mail ? ' at ' + mail : ''}.`);
    });
    $('b-copy').addEventListener('click', () => {
      const no = () => note('Copying was blocked. Please select the text and copy it.');
      try { navigator.clipboard.writeText(text()).then(() => note('Brief copied.'), no); } catch { no(); }
    });
    const goals = [...document.querySelectorAll('.goals button')];
    goals.forEach(b => b.addEventListener('click', () => {
      goals.forEach(x => x.setAttribute('aria-pressed', x === b));
      $('b-kind').value = b.dataset.kind;
      $('b-kind').dispatchEvent(new Event('input', { bubbles: true }));
      const a = document.createElement('a');
      a.href = `work/${b.dataset.slug}.html`;
      a.textContent = `See ${b.dataset.name}`;
      $('tip').replaceChildren(b.dataset.tip + ' ', a);
    }));
  }
}
