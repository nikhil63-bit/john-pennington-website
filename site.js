{
const $ = id => document.getElementById(id);
// The published page already holds every list (see build.mjs). Anywhere else, fill them in now.
for (const id in LISTS.html) if (!$(id).firstElementChild) $(id).innerHTML = LISTS.html[id](DATA).join('');
const { esc, watchLink, still } = LISTS;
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
  track.pause(); solo.pause();
  showFilm(f, f[0] === 'solo'
    ? '<video controls autoplay playsinline poster="img/john-drum-solo-poster.jpg" src="media/john-drum-solo.mp4" aria-label="John Pennington playing a frame drum solo"></video>'
    : `<iframe src="https://www.youtube-nocookie.com/embed/${f[0]}?autoplay=1&playsinline=1&rel=0" title="${f[1]}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`);
  const v = $('screen').firstElementChild; v.tabIndex = 0; v.focus({ preventScroll: true });
  if (f[0] === 'solo') v.onplay = () => { track.pause(); solo.pause(); };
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
  track.pause(); stopFilm();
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
document.querySelectorAll('[data-toggle-track]').forEach(b => b.onclick = () => track.paused ? playTrack() : track.pause());
['play', 'pause', 'ended'].forEach(n => track.addEventListener(n, () => {
  const on = !track.paused; if (on) $('bar').hidden = false;
  document.querySelectorAll('[data-toggle-track]').forEach(b => {
    b.classList.toggle('playing', on);
    b.setAttribute('aria-label', on ? 'Pause Samdhya' : 'Play Samdhya');
  });
}));
track.addEventListener('timeupdate', paint);
seek.oninput = () => { track.currentTime = +seek.value; paint(); };

// Albums
const pickAlbum = choose($('shelf'), DATA.albums.map(a => `<img src="img/${a.id}.jpg" alt="${esc(a.title)}" width="200" height="200">`), i => {
  $('stage').style.setProperty('--tint', DATA.albums[i].color);
  [...$('album').children].forEach((el, n) => el.hidden = n !== i);
});
pickAlbum(LISTS.FIRST.album); // the first album already has its own section

// Compositions
let group = -1, allWorks = false;
const showOnly = (list, picked) => [...list.children].forEach((li, i) => li.hidden = !picked.has(i));
const indexes = (rows, match) => rows.flatMap((r, i) => match(r) ? [i] : []);
function listWorks() {
  const hits = indexes(DATA.works, w => group < 0 || w[3] === group), top = LISTS.FIRST.works, cut = !allWorks && hits.length > top;
  showOnly($('worklist'), new Set(cut ? hits.slice(0, top) : hits));
  $('allworks').hidden = !cut;
}
choose($('wtabs'), ['All', ...DATA.workGroups], i => { group = i - 1; listWorks(); });
$('allworks').onclick = () => { allWorks = true; listWorks(); };

// Discography
let role = '', showAll = false;
function listDisco() {
  const q = $('find').value.trim().toLowerCase();
  const hits = indexes(DATA.disco, d => (!role || (role === 'On Spotify' ? d[4] : d[3].includes(role))) && d.slice(0, 4).join(' ').toLowerCase().includes(q));
  const top = innerWidth < 760 ? 6 : LISTS.FIRST.disco, cut = !showAll && !q && !role && hits.length > top;
  $('count').textContent = hits.length ? `${hits.length} recording${hits.length === 1 ? '' : 's'}` : 'No recordings match. Try another word or role.';
  showOnly($('disco'), new Set(cut ? hits.slice(0, top) : hits));
  $('more').hidden = !cut;
}
choose($('roles'), ['All', 'On Spotify', ...DATA.roles], i => { role = ['', 'On Spotify', ...DATA.roles][i]; listDisco(); });
$('find').oninput = listDisco;
$('more').onclick = () => { showAll = true; listDisco(); };

// Videos
const sets = Object.entries(DATA.videos);
choose($('vtabs'), sets.map(s => s[0]), i => {
  [...$('vids').children].forEach(li => li.hidden = +li.dataset.set !== i);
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
  [...$('person').children].forEach((el, n) => el.hidden = n !== i);
  $('person').children[i].querySelector('img').loading = 'eager';
});

// Stages
const reel = $('reel');
const slide = d => reel.scrollBy({ left: d * 324, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
$('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
reel.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(d); } };

// Scroll motion: blocks below the fold rise in once, and the quote lights up word by word (in CSS)
const quote = document.querySelector('blockquote p');
quote.innerHTML = quote.textContent.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');
if (!calm.matches && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.forEach(({ isIntersecting, target: t }) => {
    if (!isIntersecting) return;
    seen.unobserve(t); t.classList.add('in'); setTimeout(() => t.classList.remove('rise', 'in'), 1300);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.release .wrap>*,.listen .wrap>*,.works .split,.shelf,.dhead,.watch h2,.watch figure,.people h2,.people .split>*,.reel,.about .split>*,.book .split>*').forEach(t => {
    if (t.getBoundingClientRect().top > innerHeight) { t.classList.add('rise'); seen.observe(t); }
  });
}

// Inquiry form: api/inquiry.mjs emails it to John
const form = $('form'), opened = Date.now();
form.onsubmit = async e => {
  e.preventDefault();
  const send = $('send'), say = t => { $('sent').textContent = t; };
  if (send.disabled) return;
  if (!DATA.sendInquiries) return say('This is a preview, so nothing was sent.');
  send.disabled = true; send.textContent = 'Sending…'; say('');
  try {
    const r = await fetch('/api/inquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(20000),
      body: JSON.stringify({ kind: form.kind.value, name: $('who').value, email: $('email').value, when: $('when').value,
        message: $('msg').value, website: $('website').value, seconds: (Date.now() - opened) / 1000 }),
    });
    if (r.ok) { form.reset(); say('Thank you. Your inquiry is on its way to John.'); }
    else if (r.status === 400) { say((await r.json()).error); }
    else say(r.status === 429 ? 'Too many messages just now. Please try again in a few minutes.' : 'That didn’t send. Your message is still here, so please try again in a few minutes.');
  } catch { say('That didn’t send. Check your connection and try again. Your message is still here.'); }
  send.disabled = false; send.textContent = 'Send inquiry';
};
}
