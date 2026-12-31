// Turns the content of data.js into the page's lists. Two things use it, so that both show the same:
// - build.mjs, which writes the full lists into index.html each time Vercel publishes the site, so search engines can read them
// - site.js, which fills them in when the page is opened without that step, such as on your own computer
// Every item is always in the page. The ones behind a button have "hidden", and site.js shows them.
const LISTS = (() => {
  const SPOTIFY = 'https://open.spotify.com/album/';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const off = hidden => hidden ? ' hidden' : '';
  const watchLink = id => id === 'solo' ? 'href="media/john-drum-solo.mp4"' : `href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener"`;
  const still = id => id === 'solo' ? 'img/john-drum-solo-poster.jpg' : `img/film/${esc(id)}.jpg`;
  const FIRST = { album: 1, works: 8, disco: 10 }; // what shows before anyone presses a button; album 0 has its own section

  // One entry per list: the id of its element in index.html, and what goes inside
  const html = {
    worklist: D => D.works.map(([t, w, n, , id], i) => `<li${off(i >= FIRST.works)}><b>${esc(t)}</b><span>${esc(w)}</span><span class="r">${esc(n)}</span><span class="do">${id ? `<a ${watchLink(id)} data-id="${esc(id)}" aria-label="Watch ${esc(t)}">Watch</a>` : ''}</span></li>`),
    album: D => D.albums.map((a, i) => `<div class="wrap two"${off(i !== FIRST.album)}><img class="cover" src="img/${esc(a.id)}.jpg" alt="" width="200" height="200" loading="lazy"><div><h2>${esc(a.title)}</h2><p class="by">${esc(a.by)}</p><p>${esc(a.text)}</p>${a.spotify ? `<p class="acts"><a class="btn" href="${SPOTIFY + esc(a.spotify)}" target="_blank" rel="noopener">Listen on Spotify</a></p>` : '<p class="by">Not on Spotify</p>'}</div></div>`),
    disco: D => D.disco.map(([y, t, w, r, u], i) => `<li${off(i >= FIRST.disco)}><span class="y">${esc(y)}</span><b>${esc(t)}</b><span>${esc(w)}</span><span class="r">${esc(r)}</span>${u ? `<a href="${SPOTIFY + esc(u)}" target="_blank" rel="noopener" aria-label="Listen to ${esc(t)} on Spotify">Spotify</a>` : ''}</li>`),
    vids: D => Object.values(D.videos).flatMap((set, s) => set.map(([id, t, d]) => `<li data-set="${s}"${off(s > 0)}><a ${watchLink(id)} data-id="${esc(id)}"><img src="${still(id)}" width="800" height="450" alt="" loading="lazy"><span><b>${esc(t)}</b><span>${esc(d)}</span></span></a></li>`)),
    person: D => D.people.map((p, i) => `<div${off(i > 0)}><img src="img/${esc(p[2])}.jpg" alt="John Pennington with ${esc(p[0])}" loading="lazy"><p>${esc(p[3])}</p></div>`),
    reel: D => D.stages.map(([y, t, d]) => `<article><b>${esc(y)}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`),
    years: D => D.years.map(([y, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(y)}</a>`),
  };
  return { html, esc, watchLink, still, FIRST, SPOTIFY };
})();
