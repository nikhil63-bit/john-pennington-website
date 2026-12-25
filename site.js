{
const $ = id => document.getElementById(id);
// A row of buttons where one is chosen
function choose(box, labels, onPick) {
  box.innerHTML = labels.map(l => `<button type="button" aria-pressed="false">${l}</button>`).join('');
  const all = [...box.children];
  const pick = i => { all.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); onPick(i); };
  all.forEach((b, i) => b.onclick = () => pick(i));
  pick(0);
  return pick;
}

// Menu
const menu = $('menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = e => e.target.closest('a') && setMenu(false);
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Film screen: a title card until someone presses play
let film = null;
const watchLink = id => id === 'solo' ? 'href="media/john-drum-solo.mp4"' : `href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"`;
const still = id => id === 'solo' ? 'img/john-drum-solo-poster.jpg' : `img/film/${id}.jpg`;
function markFilm() { document.querySelectorAll('#vids a').forEach(a => a.classList.toggle('current', a.dataset.id === film?.[0])); }
function showFilm(f, html) {
  film = f; $('screen').innerHTML = html;
  $('playing').innerHTML = `<b>${f[1]}</b> ${f[2]}${f[0] === 'solo' ? '' : ` <a ${watchLink(f[0])}>Open on YouTube</a>`}`;
  markFilm();
}
function showCard(f) {
  showFilm(f, `<a class="card" ${watchLink(f[0])} data-id="${f[0]}" aria-label="Play ${f[1]}"><img src="${still(f[0])}" alt="" loading="lazy"><i></i><strong>${f[1]}</strong></a>`);
}
function playFilm(f) {
  track.pause(); solo.pause(); stopRhythm();
  showFilm(f, f[0] === 'solo'
    ? '<video controls autoplay playsinline poster="img/john-drum-solo-poster.jpg" src="media/john-drum-solo.mp4" aria-label="John Pennington playing a frame drum solo"></video>'
    : `<iframe src="https://www.youtube-nocookie.com/embed/${f[0]}?autoplay=1&playsinline=1&rel=0" title="${f[1]}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`);
  const v = $('screen').firstElementChild; v.tabIndex = 0; v.focus({ preventScroll: true });
  if (f[0] === 'solo') v.onplay = () => { track.pause(); solo.pause(); stopRhythm(); };
  const box = $('screen').getBoundingClientRect();
  if (box.top < 60 || box.bottom > innerHeight) $('screen').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
}
// Other sounds stop the film: John's own film pauses, a YouTube one goes back to its card
function stopFilm() {
  const v = $('screen').firstElementChild;
  if (v.tagName === 'VIDEO') v.pause(); else if (v.tagName === 'IFRAME') showCard(film);
}

// Hero drum: starts and pauses John's own 34-second solo, with a ripple on each of his strokes
const drum = $('drum'), solo = $('solo'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let beat = 0;
function ripple() {
  if (calm.matches) return;
  const r = document.createElement('i'); drum.append(r); setTimeout(() => r.remove(), 600);
}
function followSolo() {
  if (solo.paused) return;
  let struck = false;
  while (DATA.strokes[beat] <= solo.currentTime) { beat++; struck = true; }
  if (struck) ripple();
  requestAnimationFrame(followSolo);
}
drum.onclick = () => {
  if (!solo.paused) return solo.pause();
  track.pause(); stopRhythm(); stopFilm();
  solo.play().catch(() => { $('hint').textContent = 'The solo could not play'; });
};
solo.addEventListener('play', () => {
  $('hint').textContent = 'Pause'; drum.setAttribute('aria-label', 'Pause John’s frame drum solo');
  beat = DATA.strokes.findIndex(t => t > solo.currentTime); if (beat < 0) beat = DATA.strokes.length;
  followSolo();
});
['pause', 'ended'].forEach(n => solo.addEventListener(n, () => {
  $('hint').textContent = solo.ended || !solo.currentTime ? 'Play drum solo' : 'Resume solo';
  drum.setAttribute('aria-label', 'Play John’s frame drum solo');
}));

// Track player
const track = $('track'), wave = $('wave'), seek = $('seek'), LEN = 107.8;
wave.innerHTML = DATA.wave.map(v => `<i style="height:${v}%"></i>`).join('');
const clock = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
function paint() {
  const p = track.currentTime / LEN;
  [...wave.children].forEach((b, i, a) => b.classList.toggle('on', p > 0 && i / a.length <= p));
  if (document.activeElement !== seek || !track.paused) seek.value = track.currentTime;
  $('time').textContent = `${clock(track.currentTime)} / 1:48`;
}
const playTrack = () => track.play().catch(() => { $('time').textContent = 'The track could not play'; });
document.querySelectorAll('[data-toggle-track]').forEach(b => b.onclick = () => track.paused ? (stopRhythm(), playTrack()) : track.pause());
['play', 'pause', 'ended'].forEach(n => track.addEventListener(n, () => {
  const on = !track.paused; if (on) $('bar').hidden = false;
  document.querySelectorAll('[data-toggle-track]').forEach(b => {
    b.classList.toggle('playing', on);
    b.setAttribute('aria-label', on ? 'Pause Samdhya' : 'Play Samdhya');
  });
}));
track.addEventListener('timeupdate', paint);
seek.oninput = () => { track.currentTime = +seek.value; paint(); };

// Rhythm ring
const ring = $('ring'), tempo = $('tempo');
let R, pattern, step = 0, nextAt = 0, timer = 0, beads = [];
const colors = ['', '#96693a', 'var(--acc)', '#fff'];
function drawRing() {
  const n = pattern.length;
  const at = (a, r) => [220 + r * Math.sin(a), 220 - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
  const teeth = Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30; return `M${at(a - .042, 146)}L${at(a, 133)}L${at(a + .042, 146)}Z`; }).join('');
  ring.innerHTML = `<g id="skin" role="button" tabindex="0" aria-label="Start or stop the rhythm"><circle cx="220" cy="220" r="152" fill="#8b6b42"/><circle cx="220" cy="220" r="147" fill="#f4ead9"/><path d="${teeth}" fill="#1d1a17"/><circle cx="220" cy="220" r="128" fill="#ecd3ad" stroke="#1d1a17" stroke-width="3"/><ellipse cx="196" cy="188" rx="82" ry="66" fill="#f3e0c0"/><path id="glyph" fill="#1d1a17"/></g>` +
    pattern.map((_, i) => { const [x, y] = at(i * 2 * Math.PI / n, 191).split(' '); return `<g class="step" role="button" tabindex="0" data-i="${i}"><circle cx="${x}" cy="${y}" r="30" fill="transparent"/><circle class="bead" cx="${x}" cy="${y}" r="17"/></g>`; }).join('');
  beads = [...ring.querySelectorAll('.step')]; beads.forEach((_, i) => drawBead(i)); glyph();
}
const glyph = () => $('glyph').setAttribute('d', timer ? 'M196 190h17v60h-17zM227 190h17v60h-17z' : 'M202 186v68l54-34z');
function drawBead(i) {
  const v = pattern[i];
  beads[i].querySelector('.bead').setAttribute('class', 'bead v' + v);
  beads[i].setAttribute('aria-label', `Step ${i + 1}: ${v ? R.voices[v - 1][0] : 'rest'}`);
}
const gap = () => 60 / tempo.value / R.perBeat;
function run() {
  while (nextAt < Sound.now() + .12) {
    const i = step, v = pattern[i], wait = Math.max(0, (nextAt - Sound.now()) * 1000);
    if (v) Sound.hit(R.voices[v - 1][1], nextAt);
    setTimeout(() => { if (!timer) return; beads.forEach((b, n) => b.classList.toggle('now', n === i)); if (v) { const s = $('skin'); s.classList.add('hit'); setTimeout(() => s.classList.remove('hit'), 70); } }, wait);
    nextAt += gap(); step = (step + 1) % pattern.length;
  }
}
function startRhythm() { track.pause(); solo.pause(); stopFilm(); Sound.start(); step = 0; nextAt = Sound.now() + .08; timer = setInterval(run, 30); run(); glyph(); }
function stopRhythm() { clearInterval(timer); timer = 0; beads.forEach(b => b.classList.remove('now')); if ($('glyph')) glyph(); }
function tapRing(e) {
  const s = e.target.closest('.step');
  if (s) { const i = +s.dataset.i; pattern[i] = (pattern[i] + 1) % (R.voices.length + 1); drawBead(i); if (pattern[i] && !timer) Sound.hit(R.voices[pattern[i] - 1][1]); }
  else if (e.target.closest('#skin')) timer ? stopRhythm() : startRhythm();
}
ring.onclick = tapRing;
ring.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapRing(e); } };
function loadRhythm(i) {
  R = DATA.rhythms[i]; pattern = [...R.pattern]; tempo.value = R.tempo; step = 0;
  $('rnote').innerHTML = `<strong>${R.name}</strong>${R.note}`;
  $('voices').innerHTML = R.voices.map((v, n) => `<li style="--v:${colors[n + 1]}">${v[0]}</li>`).join('');
  drawRing();
}
choose($('places'), DATA.rhythms.map(r => r.place), loadRhythm);
$('reset').onclick = () => { pattern = [...R.pattern]; tempo.value = R.tempo; step %= pattern.length; beads.forEach((_, i) => drawBead(i)); };
document.addEventListener('visibilitychange', () => document.hidden && stopRhythm());

// Albums
const SPOTIFY = 'https://open.spotify.com/album/';
const pickAlbum = choose($('shelf'), DATA.albums.map(a => `<img src="img/${a.id}.jpg" alt="${a.title}" width="200" height="200">`), i => {
  const a = DATA.albums[i]; $('stage').style.setProperty('--tint', a.color);
  $('album').innerHTML = `<img class="cover" src="img/${a.id}.jpg" alt="" width="200" height="200"><div><h2>${a.title}</h2><p class="by">${a.by}</p><p>${a.text}</p>${a.spotify ? `<p class="acts"><a class="btn" href="${SPOTIFY + a.spotify}" target="_blank" rel="noopener">Listen on Spotify</a></p>` : '<p class="by">Not on Spotify</p>'}</div>`;
});
pickAlbum(1); // the first album already has its own section

// Compositions
let group = -1, allWorks = false;
function listWorks() {
  const hits = DATA.works.filter(w => group < 0 || w[3] === group), top = 8, cut = !allWorks && hits.length > top;
  $('worklist').innerHTML = (cut ? hits.slice(0, top) : hits).map(([t, w, n, , id]) => `<li><b>${t}</b><span>${w}</span><span class="r">${n}</span><span class="do">${id ? `<a ${watchLink(id)} data-id="${id}" aria-label="Watch ${t}">Watch</a>` : ''}</span></li>`).join('');
  $('allworks').hidden = !cut;
}
choose($('wtabs'), ['All', ...DATA.workGroups], i => { group = i - 1; listWorks(); });
$('allworks').onclick = () => { allWorks = true; listWorks(); };

// Discography
let role = '', showAll = false;
function listDisco() {
  const q = $('find').value.trim().toLowerCase();
  const hits = DATA.disco.filter(d => (!role || (role === 'On Spotify' ? d[4] : d[3].includes(role))) && d.slice(0, 4).join(' ').toLowerCase().includes(q));
  const top = innerWidth < 760 ? 6 : 10, cut = !showAll && !q && !role && hits.length > top;
  $('count').textContent = hits.length ? `${hits.length} recording${hits.length === 1 ? '' : 's'}` : 'No recordings match. Try another word or role.';
  $('disco').innerHTML = (cut ? hits.slice(0, top) : hits).map(([y, t, w, r, u]) => `<li><span class="y">${y}</span><b>${t}</b><span>${w}</span><span class="r">${r}</span>${u ? `<a href="${SPOTIFY + u}" target="_blank" rel="noopener" aria-label="Listen to ${t} on Spotify">Spotify</a>` : ''}</li>`).join('');
  $('more').hidden = !cut;
}
choose($('roles'), ['All', 'On Spotify', ...DATA.roles], i => { role = ['', 'On Spotify', ...DATA.roles][i]; listDisco(); });
$('find').oninput = listDisco;
$('more').onclick = () => { showAll = true; listDisco(); };

// Videos
const sets = Object.entries(DATA.videos);
choose($('vtabs'), sets.map(s => s[0]), i => {
  $('vids').innerHTML = sets[i][1].map(([id, t, d]) => `<li><a ${watchLink(id)} data-id="${id}"><img src="${still(id)}" width="800" height="450" alt="" loading="lazy"><span><b>${t}</b><span>${d}</span></span></a></li>`).join('');
  markFilm();
});
showCard(sets[0][1][0]);
// Clicks play the film on this page; a modified click still opens a new tab
document.addEventListener('click', e => {
  const a = e.target.closest('[data-id]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = a.dataset.id;
  if (id !== 'solo' && !DATA.playYouTubeHere) return;
  e.preventDefault();
  playFilm(sets.flatMap(s => s[1]).find(v => v[0] === id));
});
track.addEventListener('play', () => { solo.pause(); stopFilm(); });

// Collaborators
choose($('names'), DATA.people.map(p => `${p[0]}<span>${p[1]}</span>`), i => {
  const p = DATA.people[i]; $('person').innerHTML = `<img src="img/${p[2]}.jpg" alt="John Pennington with ${p[0]}"><p>${p[3]}</p>`;
});

// Stages
const reel = $('reel');
reel.innerHTML = DATA.stages.map(([y, t, d]) => `<article><b>${y}</b><h3>${t}</h3><p>${d}</p></article>`).join('');
const slide = d => reel.scrollBy({ left: d * 324, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
$('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
reel.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(d); } };
$('years').innerHTML = DATA.years.map(([y, u]) => `<a href="${u}" target="_blank" rel="noopener">${y}</a>`).join('');

// Scroll motion: blocks below the fold rise in once, and the quote lights up word by word (in CSS)
const quote = document.querySelector('blockquote p');
quote.innerHTML = quote.textContent.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');
if (!calm.matches && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.forEach(({ isIntersecting, target: t }) => {
    if (!isIntersecting) return;
    seen.unobserve(t); t.classList.add('in'); setTimeout(() => t.classList.remove('rise', 'in'), 1300);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.release .wrap>*,.listen .wrap>*,.works .split,.rhythm .split>*,.shelf,.dhead,.watch h2,.watch figure,.people h2,.people .split>*,.reel,.about .split>*,.book .split>*').forEach(t => {
    if (t.getBoundingClientRect().top > innerHeight) { t.classList.add('rise'); seen.observe(t); }
  });
}

// Booking message
const form = $('form');
const message = () => `Hello John,\n\nI’m interested in ${form.kind.value} with you.${$('when').value ? `\nWhen and where: ${$('when').value}` : ''}${$('msg').value ? `\n\n${$('msg').value}` : ''}\n\n${$('who').value}`;
form.oninput = () => { $('mail').href = `mailto:?subject=${encodeURIComponent('Booking inquiry: ' + form.kind.value.replace(/^a /, ''))}&body=${encodeURIComponent(message())}`; };
form.oninput();
form.onsubmit = async e => {
  e.preventDefault();
  try { await navigator.clipboard.writeText(message()); $('sent').textContent = 'Copied. Paste it into an email to John.'; }
  catch { $('sent').textContent = 'Copying was blocked. Select your text and copy it instead.'; }
};
}
