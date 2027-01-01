// Shared by every score page
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const menu = $('menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Gallery: swipe or pick a small picture, and press the large one to read it full screen
const strip = $('strip'), pages = [...strip.querySelectorAll('img')];
// What each picture is called: its data-label if it has one, otherwise a cover followed by sample pages
const label = i => pages[i].dataset.label || (i ? `Sample page ${i} of ${pages.length - 1}` : 'Cover');
$('thumbs').innerHTML = pages.map((p, i) => `<button type="button" aria-label="Show ${label(i)}"><img src="${p.getAttribute('src')}" width="76" height="98" alt=""></button>`).join('');
const thumbs = [...$('thumbs').children];
const mark = () => { const now = Math.round(strip.scrollLeft / strip.clientWidth); thumbs.forEach((t, i) => t.setAttribute('aria-current', i === now)); };
const go = (i, how = calm ? 'auto' : 'smooth') => strip.scrollTo({ left: i * strip.clientWidth, behavior: how });
thumbs.forEach((t, i) => t.onclick = () => go(i));
strip.addEventListener('scroll', mark, { passive: true });
mark();

const viewer = $('viewer');
let at = 0;
function show(i) {
  at = i;
  $('vimg').src = pages[i].src; $('vimg').alt = pages[i].alt; $('vname').textContent = label(i);
  $('vprev').disabled = !i; $('vnext').disabled = i === pages.length - 1;
  document.querySelector('.vpage').scrollTop = 0;
}
const open = i => { show(i); viewer.showModal(); };
strip.querySelectorAll('button').forEach((b, i) => b.onclick = () => open(i));
$('look').onclick = () => open(pages[0].dataset.label ? 0 : 1);
$('vprev').onclick = () => show(at - 1); $('vnext').onclick = () => show(at + 1); $('vclose').onclick = () => viewer.close();
viewer.onkeydown = e => { const n = at + ({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0); if (n !== at && pages[n]) show(n); };
viewer.onclose = () => go(at, 'auto');

// Buy links go to the checkout address. Until there is one, they show the note under the button.
document.querySelectorAll('[data-buy]').forEach(a => a.onclick = e => {
  if (!a.getAttribute('href').startsWith('#')) return;
  e.preventDefault();
  $('checkout').classList.add('show');
  $('checkout').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
});

// The buy bar under the header appears whenever the main buy button is off screen or behind the header
const bar = $('buybar');
new IntersectionObserver(([e]) => { const on = !e.isIntersecting; bar.classList.toggle('show', on); bar.inert = !on; }, { rootMargin: '-60px 0px 0px' }).observe(document.querySelector('.buybox .buy'));

const film = $('film');
if (film) film.onclick = e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  film.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${film.dataset.youtube}?autoplay=1&playsinline=1&rel=0" title="${film.querySelector('strong').textContent}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
};

// Recording, on pages that have one. A second button in the buy bar appears once it has been played.
const track = $('track');
if (track) {
  const wave = $('wave'), seek = $('seek'), time = $('time'), total = +seek.max;
  const clock = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
  const buttons = document.querySelectorAll('[data-toggle-track]');
  wave.innerHTML = wave.dataset.wave.split(',').map(v => `<i style="height:${v}%"></i>`).join('');
  const bars = [...wave.children];
  const paint = () => {
    const now = track.currentTime;
    bars.forEach((b, i) => b.classList.toggle('on', now > 0 && i / bars.length <= now / total));
    seek.value = now; seek.setAttribute('aria-valuetext', clock(now));
    time.textContent = `${clock(now)} / ${clock(total)}`;
  };
  const play = () => track.play().catch(e => { if (e.name !== 'AbortError') time.textContent = 'The recording could not play'; });
  buttons.forEach(b => b.onclick = () => track.paused ? play() : track.pause());
  ['play', 'pause', 'ended'].forEach(n => track.addEventListener(n, () => {
    const on = !track.paused && !track.ended;
    buttons.forEach(b => { b.hidden = false; b.classList.toggle('playing', on); b.setAttribute('aria-label', on ? 'Pause the recording' : 'Play the recording'); });
  }));
  track.addEventListener('timeupdate', paint);
  seek.oninput = () => {
    const to = +seek.value;
    if (track.readyState) { track.currentTime = to; paint(); }
    else { track.addEventListener('loadedmetadata', () => { track.currentTime = to; paint(); }, { once: true }); track.load(); }
  };
}
}
