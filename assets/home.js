/* Home page scenes. No libraries, no cookies, no storage, no requests except the page's own videos.
   Scrolling moves one clock, `t`, counted in screen heights from the top of the pinned scene:
   phones gather into one, the phone swipes through the games from sunrise to night, then shows the app. */
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('clip-path', 'inset(0 round 1px)')) return;

  const $ = (s, from = document) => from.querySelector(s);
  const $$ = (s, from = document) => [...from.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const ease = (k) => k * k * (3 - 2 * k);
  const out = (k) => 1 - (1 - k) ** 3;

  root.classList.add('scenic');

  const day = $('.day'), hero = $('.hero'), rig = $('.rig'), phone = $('.phone'), feed = $('.feed'), status = $('.status');
  const header = $('.site-header'), nav = $('.site-nav');
  const time = $('.status .time'), ridge = $('.ridge'), soon = $('.soon'), app = $('.app'), hold = $('.hold');
  const games = $$('.game'), steps = $$('.step'), moves = $$('.move'), about = $('.about');
  const cards = [...games, ...steps].map((li) => feed.appendChild($('.screen', li)));
  const videos = [...cards, ...moves].map((c) => $('video', c));
  day.before(hold);
  videos.forEach((v) => { v.controls = false; });
  cards.forEach((c, i) => { c.style.zIndex = String(50 - i); });

  /* The timetable, in screen heights */
  const GATHER = 1, SOON = [0.95, 1.95], FIRST = 2.35, GAME = 0.9, SWIPE = 0.34, STEP = 0.85;
  const LAST = FIRST + (games.length - 1) * GAME;
  const APP = LAST + GAME * 0.5 + 0.1;
  const END = APP + 0.35 + steps.length * STEP;
  root.style.setProperty('--len', String(END + 1));
  const cut = (i) => (i < games.length ? FIRST + (i - 0.5) * GAME : i === games.length ? APP + 0.12 : APP + 0.35 + (i - games.length) * STEP);

  /* One sky for each part of the day */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const sky = (at, top, low, sun, x, y, r, far, near, high, stars, fg, clock) =>
    ({ at, top: hex(top), low: hex(low), sun: hex(sun), pos: [x, y, r, stars], far: hex(far), near: hex(near), high: [high], fg, clock });
  const CREAM = '#fff4e6';
  const at = (i) => FIRST + i * GAME;
  const SKIES = [
    sky(0, '#7f2a1b', '#ee8344', '#f9bd58', 0.885, 0.52, 0.13, '#f3b98d', '#fdf3e7', 0.2, 0, CREAM, 395),
    sky(0.95, '#7fa9de', '#ffdcb8', '#fff3d2', 0.8, 0.62, 0.1, '#ccd6ee', '#fdf7f0', 0.2, 0, '#17234a', 410),
    sky(at(0) + 0.2, '#7fa9de', '#ffdcb8', '#fff3d2', 0.77, 0.7, 0.09, '#ccd6ee', '#fdf7f0', 0.2, 0, '#17234a', 412),
    sky(at(1), '#e6c283', '#fdf3df', '#fffdf2', 0.84, 0.78, 0.08, '#86ab93', '#28543f', 0.19, 0, '#14301f', 510),
    sky(at(2), '#4fb4dc', '#d3f4ee', '#fffce6', 0.66, 0.86, 0.07, '#45b9b6', '#0b7073', 0.19, 0, '#05303f', 615),
    sky(at(3), '#9ad8f0', '#f5f4cf', '#fffbe0', 0.5, 0.95, 0.07, '#bcd587', '#86b254', 0.18, 0, '#1c3315', 810),
    sky(at(4), '#5fa6e8', '#dff0f6', '#fffbe4', 0.36, 0.86, 0.07, '#3f7d5c', '#8a4d26', 0.18, 0, '#0c2340', 930),
    sky(at(5), '#f0b257', '#ffe7ad', '#fff6d8', 0.3, 0.72, 0.08, '#a9b45c', '#4a722f', 0.18, 0, '#3b1d0c', 1060),
    sky(at(6), '#3a1f56', '#c8533d', '#ffc979', 0.1, 0.3, 0.1, '#7a3058', '#2c193f', 0.18, 0, CREAM, 1175),
    sky(at(7), '#050a1d', '#1c3b63', '#ff9a6b', 0, -0.4, 0.1, '#14382f', '#08190f', 0.17, 1, CREAM, 1400),
    sky(APP + 0.4, '#04060f', '#18204a', '#ff9a6b', 0, -0.4, 0.1, '#141a3d', '#090c1f', 0.13, 1, CREAM, 1410),
    sky(END + 1, '#04060f', '#18204a', '#ff9a6b', 1, -0.4, 0.15, '#141a3d', '#090c1f', 0.1, 1, CREAM, 1410),
  ];
  const DAWN = [
    sky(0, '#04060f', '#18204a', '#f9bd58', 0.76, -0.4, 0.15, '#141a3d', '#090c1f', 0.1, 1, CREAM, 0),
    sky(0.45, '#2a1240', '#b4472a', '#f9bd58', 0.76, -0.1, 0.15, '#6a2436', '#3a1226', 0.12, 0.35, CREAM, 0),
    sky(1, '#7f2a1b', '#ee8344', '#f9bd58', 0.76, 0.46, 0.15, '#f3b98d', '#fdf3e7', 0.2, 0, CREAM, 0),
  ];
  const blend = (list, v) => {
    let i = 0;
    while (i < list.length - 2 && v > list[i + 1].at) i++;
    const a = list[i], b = list[i + 1], k = ease(span(v, a.at, b.at)), o = { fg: (k < 0.5 ? a : b).fg, clock: mix(a.clock, b.clock, k) };
    for (const n of ['top', 'low', 'sun', 'pos', 'far', 'near', 'high']) o[n] = a[n].map((x, j) => mix(x, b[n][j], k));
    return o;
  };

  /* Paints the sky, sun, stars and hills. Drawn only when something moved. */
  const paint = (() => {
    const canvas = $('#sky'), gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return (s) => { const c = (v) => `rgb(${v.map((x) => Math.round(x * 255)).join(' ')})`; document.body.style.background = `linear-gradient(${c(s.top)}, ${c(s.low)}) fixed`; };
    const FRAG = `precision highp float;
uniform vec2 size; uniform vec3 top, low, sun, far, near; uniform vec4 pos; uniform float high, slide;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hill(float x) { return .62 * sin(x * 1.9 + .5) + .24 * sin(x * 3.7 + 2.1); }
void main() {
  vec2 uv = gl_FragCoord.xy / size; float wide = size.x / size.y; vec2 p = vec2(uv.x * wide, uv.y), s = vec2(pos.x * wide, pos.y);
  float d = distance(p, s), r = pos.z, px = 1.5 / size.y;
  vec3 c = mix(low, top, smoothstep(.08, 1., uv.y));
  c = mix(c, sun, .5 * exp(-d * 3.2) * smoothstep(-.35, .1, pos.y));
  c = mix(c, sun, smoothstep(r + px, r - px, d));
  vec2 g = p * 34., cell = floor(g); float h = hash(cell);
  vec2 q = fract(g) - .5 - (vec2(hash(cell + 7.), hash(cell + 13.)) - .5) * .7;
  c += pos.w * step(.8, h) * smoothstep(.075 * h, 0., length(q)) * smoothstep(.15, .7, uv.y) * vec3(.9, .92, 1.);
  float n = clamp(wide, .5, 1.), m = distance(p, vec2(.925 * wide, .75 + .08 * n)); c = mix(c, vec3(1., .96, .9), smoothstep(.045 * n + px, .045 * n - px, m) * smoothstep(.6, 1., pos.w)); c += .16 * pos.w * exp(-m * 7.) * vec3(.8, .85, 1.);
  float a = high * 1.35 + high * .42 * hill(p.x * .9 + 2.4 + slide * .5), b = high * .75 + high * .5 * hill(p.x * 1.15 + slide);
  c = mix(c, mix(far, low, .25 * uv.y / max(a, .01)), smoothstep(a + px, a - px, uv.y));
  c = mix(c, near * (1. - .08 * (1. - uv.y / max(b, .01))), smoothstep(b + px, b - px, uv.y));
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
}`;
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const u = {};
    for (const n of ['size', 'top', 'low', 'sun', 'far', 'near', 'pos', 'high', 'slide']) u[n] = gl.getUniformLocation(program, n);
    return (s, slide) => {
      const k = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u.size, w, h); gl.uniform1f(u.slide, slide); gl.uniform1f(u.high, s.high[0]); gl.uniform4fv(u.pos, s.pos);
      for (const n of ['top', 'low', 'sun', 'far', 'near']) gl.uniform3fv(u[n], s[n]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  })();

  /* Sizes, and the width of type that makes each half of a name fill its side */
  let vw = 0, vh = 0, low = 0, pw = 0, ph = 0, py = 0, narrow = false, dayTop = 0, aboutTop = 0, total = 0;
  const names = games.map((g) => ({ el: g, l: $('.l', g), r: $('.r', g), wl: 100, wr: 100 }));
  const fit = (el, want) => {
    let a = 50, b = 150;
    for (let i = 0; i < 8; i++) { const m = (a + b) / 2; el.style.setProperty('--w', `${m}%`); if (el.offsetWidth > want) b = m; else a = m; }
    return a;
  };
  const measure = () => {
    vw = root.clientWidth; vh = $('.pin').clientHeight; narrow = matchMedia('(max-width: 860px) and (orientation: portrait), (max-width: 560px)').matches;
    ph = narrow ? Math.min(vh - 66 - 66 - 164, (vw - 90) * 2.174) : Math.min(vh * 0.8, 860);
    pw = ph * 402 / 874;
    py = narrow ? 66 + Math.min(vw * 0.17, 84) : (vh - ph) / 2 + Math.min(26, vh * 0.025);
    const gap = pw / 2 + Math.max(26, vw * 0.026), side = Math.min(vw / 2 - gap - Math.max(22, vw * 0.028), 560);
    for (const [n, v] of [['--pw', pw], ['--ph', ph], ['--py', py], ['--gap', gap], ['--side', side]]) root.style.setProperty(n, `${v}px`);
    for (const n of names) {
      const room = narrow ? vw - 40 : side;
      let size = narrow ? Math.min(vw * 0.16, 76) : Math.min(side * 0.36, vh * 0.2);
      const put = () => n.el.style.setProperty('--fs', `${size}px`);
      put();
      const least = (el) => { el.style.setProperty('--w', '52%'); return el.offsetWidth; };
      const tight = narrow ? least(n.l) + least(n.r) + size * 0.2 : Math.max(least(n.l), least(n.r));
      if (tight > room) { size *= room / tight * 0.98; put(); }
      if (narrow) {
        const l = least(n.l), r = least(n.r), free = room - size * 0.2;
        n.wl = fit(n.l, free * l / (l + r)); n.wr = fit(n.r, free * r / (l + r));
      } else { n.wl = fit(n.l, room); n.wr = fit(n.r, room); }
    }
    for (const m of moves) {
      const word = $('.word', m), room = $('.verb', m).clientWidth;
      const was = m.style.getPropertyValue('--see');
      let size = narrow ? vh * 0.17 : vh * 0.5;
      m.style.setProperty('--see', '1'); m.style.setProperty('--fs', `${size}px`); word.style.setProperty('--w', '54%');
      if (word.offsetWidth > room) m.style.setProperty('--fs', `${size *= room / word.offsetWidth * 0.98}px`);
      word.style.setProperty('--w', `${fit(word, room)}%`);
      m.style.setProperty('--see', was || '0');
    }
    const acts = $('.actions', hero); low = acts.offsetTop + acts.offsetHeight;
    SKIES[0].pos = narrow ? [0.5, Math.min(0.33, 0.83 - (low - 24) / vh), 0.17, 0] : [0.885, 0.52, 0.13, 0];
    dayTop = day.offsetTop; aboutTop = about.offsetTop; total = root.scrollHeight;
    dirty = true;
  };

  /* Videos play only while they can be seen, and load just before that */
  let still = false;
  const wanted = new Map();
  const play = (i, near, seen) => {
    const v = videos[i], was = wanted.get(i);
    if (near && v.preload === 'none') v.preload = 'auto';
    const now = seen && !still && !document.hidden;
    if (now === was) return;
    wanted.set(i, now);
    if (now && i >= games.length) v.currentTime = 0;
    if (now) v.play().catch(() => wanted.delete(i)); else v.pause();
  };

  /* On a phone the words sit on the nearest hill, so their colour is chosen against it */
  const light = (c) => { const [r, g, b] = c.map((v) => (v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const onHill = (c) => (light(c) < 0.2 ? CREAM : '#171a26');

  /* The taps and swipes made while the app was filmed: [seconds, across, down], drawn as a fingertip */
  const TOUCHES = {
    'app-swipe': [[[2.52,0.935,0.749],[2.57,0.934,0.719],[2.63,0.932,0.644],[2.69,0.928,0.538],[2.75,0.924,0.425],[2.81,0.92,0.326],[2.81,0.92,0.326]],[[5.35,0.935,0.749],[5.41,0.934,0.719],[5.47,0.931,0.64],[5.53,0.928,0.533],[5.59,0.924,0.421],[5.64,0.92,0.326],[5.64,0.92,0.326]]],
    'app-round-end': [[[11.4,0.497,0.818],[11.49,0.497,0.818]]],
    'app-library': [[[0.55,0.08,0.108],[0.63,0.08,0.108]],[[1.89,0.383,0.312],[1.97,0.383,0.312]],[[2.67,0.726,0.824],[2.73,0.724,0.757],[2.79,0.722,0.698],[2.85,0.72,0.647],[2.91,0.719,0.606],[2.97,0.718,0.572],[3.03,0.717,0.549],[3.09,0.716,0.538],[3.1,0.716,0.538]],[[4.05,0.274,0.675],[4.14,0.274,0.675]]],
  };
  const tips = steps.map((li, i) => {
    const el = document.createElement('i');
    el.className = 'tip';
    cards[games.length + i].append(el);
    return { el, video: videos[games.length + i], strokes: TOUCHES[li.dataset.key] ?? [] };
  });
  const point = () => {
    for (const { el, video, strokes } of tips) {
      if (video.paused) continue;
      const t = video.currentTime, s = strokes.find((p) => t > p[0][0] - 0.22 && t < p.at(-1)[0] + 0.2);
      el.classList.toggle('on', !!s);
      if (!s) continue;
      let i = 0;
      while (i < s.length - 2 && t > s[i + 1][0]) i++;
      const a = s[i], b = s[i + 1], k = span(t, a[0], b[0]);
      el.style.left = `${mix(a[1], b[1], k) * 100}%`; el.style.top = `${mix(a[2], b[2], k) * 100}%`;
      el.classList.toggle('down', t >= s[0][0] && t <= s.at(-1)[0]);
    }
    requestAnimationFrame(point);
  };
  if (tips.length) point();

  const show = (el, k) => { el.style.visibility = k > 0.004 ? 'visible' : 'hidden'; el.style.opacity = k.toFixed(3); };
  /* where each card stands in the opening fan: 0 is the middle, and a card that is not named waits out of sight */
  const FAN = { 'snow-stampede': 0, 'flat-over-crest': 1, 'sorting-office': -1, 'hold-my-wave': 2, 'coast-home': -2, 'slice-the-silk': 3, 'app-library': -3 };
  const order = [...games, ...steps].map((li) => FAN[li.dataset.key]);
  const DARK = ['sorting-office', 'doodle-choo']; /* games with a bright top, where the phone's clock is dark */
  let shownFg = '', born = 0;

  const draw = (t, y, now) => {
    /* sky */
    const q = clamp((y + vh - aboutTop) / Math.max(1, total - aboutTop));
    const s = q > 0 ? blend(DAWN, q) : blend(SKIES, t);
    if (narrow) s.high[0] *= 1.2;
    paint(s, t * 0.16);
    if (s.fg !== shownFg) { shownFg = s.fg; document.body.style.setProperty('--fg', s.fg); }
    if (narrow) document.body.style.setProperty('--ground', onHill(s.near));
    const past = y - (dayTop + (END + 1) * vh - vh);
    header.style.transform = past > 0 ? `translateY(${-Math.min(past, 200)}px)` : '';
    header.style.visibility = past > 200 ? 'hidden' : '';
    nav.style.cssText = narrow ? `opacity:${1 - span(t, 0.05, 0.3)};visibility:${t > 0.3 ? 'hidden' : 'visible'}` : '';

    if (t < END + 1.05) {
      /* hero */
      const away = span(t, 0.08, 0.5);
      hero.style.transform = `translateY(${(-t * vh * 0.35).toFixed(1)}px)`;
      show(hero, 1 - away);
      ridge.style.transform = `translateY(${(ease(span(t, 0.05, 0.85)) * 112).toFixed(2)}%)`;

      /* which card is on the phone's screen */
      let f = 0;
      for (let i = 1; i < cards.length; i++) f += ease(span(t, cut(i) - SWIPE / 2, cut(i) + SWIPE / 2));
      const g = span(t, 0.04, GATHER), shut = g >= 1;
      feed.classList.toggle('shut', shut);
      const rise = clamp((now - born) / 1500);
      cards.forEach((c, i) => {
        if (shut) {
          const d = i - f, on = Math.abs(d) < 0.999;
          c.style.visibility = on ? 'visible' : 'hidden';
          c.style.transform = `translate3d(0, ${(d * 100).toFixed(2)}%, 0)`;
          play(i, Math.abs(d) < 1.6, on && t < END + 1);
          return;
        }
        const k = order[i];
        if (k === undefined || (narrow && Math.abs(k) > 2)) { c.style.visibility = 'hidden'; play(i, false, false); return; }
        const e = ease(span(g, Math.abs(k) * 0.05, 0.8 + Math.abs(k) * 0.05)), up = out(clamp(rise * 1.5 - Math.abs(k) * 0.14));
        const small = narrow ? 0.74 : 0.8;
        const x = k * pw * (narrow ? 0.72 : Math.min(0.94, (vw * 0.5) / (pw * 3.1)));
        const drop = Math.max(vh * 0.62, low + 26) - py - ph * (1 - small) / 2 + k * k * ph * 0.028 + (1 - up) * vh * 0.5;
        c.style.visibility = 'visible';
        c.style.transform = `translate3d(${mix(x, 0, e).toFixed(1)}px, ${mix(drop, 0, e).toFixed(1)}px, 0) rotate(${(k * 6.5 * (1 - e)).toFixed(2)}deg) scale(${mix(small, 1, e).toFixed(4)})`;
        play(i, Math.abs(k) <= (narrow ? 0 : 1), Math.abs(k) <= (narrow ? 0 : 1));
      });
      const inApp = ease(span(t, APP - 0.12, APP + 0.3));
      phone.style.opacity = shut ? '1' : '0';
      status.style.opacity = shut ? (1 - span(f, games.length - 0.6, games.length - 0.3)).toFixed(2) : '0';
      status.style.color = DARK.includes(games[Math.round(f)]?.dataset.key) ? '#1c2233' : '#fff';
      const m = Math.round(s.clock), hour = Math.floor(m / 60) % 12 || 12;
      const label = `${hour}:${String(m % 60).padStart(2, '0')}`;
      if (time.textContent !== label) time.textContent = label;
      const swing = Math.sin((f % 1) * Math.PI);
      rig.style.transform = narrow
        ? `perspective(1600px) rotateX(${(swing * 5).toFixed(2)}deg) scale(${(1 - 0.13 * ease(span(t, 0.7, 0.95)) * (1 - ease(span(t, SOON[1] - 0.1, SOON[1] + 0.2)))).toFixed(4)})`
        : `perspective(2000px) translateX(${(inApp * -Math.min(vw * 0.2, 330)).toFixed(1)}px) rotateY(${(inApp * mix(20, 6, span(t, APP, END))).toFixed(2)}deg) rotateX(${(swing * 6).toFixed(2)}deg)`;

      /* words beside the phone */
      show(soon, ease(span(t, SOON[0] - 0.2, SOON[0])) * (1 - ease(span(t, SOON[1] - 0.2, SOON[1]))));
      games.forEach((el, i) => {
        const a = i ? cut(i) : SOON[1] + 0.12, b = cut(i + 1) - (i === games.length - 1 ? 0.12 : 0);
        const come = span(t, a - 0.1, a + 0.2), go = span(t, b - 0.2, b - 0.02), k = ease(come) * (1 - ease(go));
        show(el, k);
        if (k <= 0) return;
        const n = names[i], open = out(come) * (1 - 0.55 * ease(go));
        n.l.style.setProperty('--w', `${mix(50, n.wl, open).toFixed(1)}%`);
        n.r.style.setProperty('--w', `${mix(50, n.wr, open).toFixed(1)}%`);
      });
      show(app, ease(span(t, APP + 0.05, APP + 0.35)));
      steps.forEach((el, i) => {
        const a = cut(games.length + i), b = i === steps.length - 1 ? END : cut(games.length + i + 1), on = t >= (i ? a : 0) && (t < b || i === steps.length - 1);
        el.classList.toggle('on', on);
        if (narrow) el.style.opacity = on ? '1' : '0'; else el.style.opacity = '';
        el.style.setProperty('--done', span(t, a, b).toFixed(3));
      });
    }

    /* each word does its move as it arrives, and its clip plays until the next one covers it */
    let shown = t < END + 1;
    moves.forEach((el, i) => {
      const top = el.getBoundingClientRect().top, end = top + el.offsetHeight - (i < moves.length - 1 ? vh : 0), seen = top < vh && end > vh * 0.08;
      if (seen) { shown = true; el.style.setProperty('--see', ease(clamp((vh * 0.5 - top) / (vh * 0.8))).toFixed(4)); }
      play(cards.length + i, top < vh * 2.5 && end > -vh, seen);
    });
    hold.style.visibility = shown ? '' : 'hidden';
    root.classList.toggle('moving', moves[0].getBoundingClientRect().top < vh * 0.12);
  };

  let dirty = true, cur = -1, frame = 0;
  const touch = matchMedia('(pointer: coarse)').matches;
  const tick = (now) => {
    frame = 0;
    born ||= now;
    const y = scrollY, want = (y - dayTop) / vh;
    const jump = cur < 0 || Math.abs(want - cur) > 2.5;
    cur = jump ? want : cur + (want - cur) * (touch ? 0.42 : 0.17);
    if (Math.abs(want - cur) < 0.0004) cur = want;
    draw(Math.max(0, cur), y, now);
    dirty = false;
    if (cur !== want || now - born < 1700) wake();
  };
  const wake = () => { frame ||= requestAnimationFrame(tick); };

  const setStill = (v) => {
    still = v;
    hold.setAttribute('aria-pressed', String(v)); $('span', hold).textContent = v ? 'Play video' : 'Pause video';
    wake();
  };
  hold.hidden = false;
  hold.addEventListener('click', () => setStill(!still));

  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { measure(); wake(); });
  document.addEventListener('visibilitychange', wake);
  measure(); wake();
  document.fonts.ready.then(() => { measure(); wake(); });
  addEventListener('load', () => { measure(); wake(); });
})();
