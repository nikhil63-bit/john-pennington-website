// Vercel runs this each time the site is published (see buildCommand in vercel.json). It writes every list from data.js
// into index.html, plus labels for search engines, so Google can read all of it without pressing "Show more".
// data.js stays the only place to edit. Don't commit the index.html this produces.
// If something is missing, it stops, and the site that is already live stays up.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const { DATA, LISTS } = vm.runInNewContext(`${read('data.js')}\n${read('lists.js')}\n;({ DATA, LISTS })`);
let page = read('index.html');
const swap = (what, find, make) => {
  const parts = page.match(new RegExp(find, 'g')) || [];
  if (parts.length !== 1) throw new Error(`index.html should have ${what} exactly once, but it has ${parts.length}`);
  page = page.replace(new RegExp(find), make);
};

for (const [id, make] of Object.entries(LISTS.html)) {
  swap(`an empty element with id="${id}"`, `(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)(</\\2>)`, (_, open, tag, close) => open + make(DATA).join('') + close);
}

// Labels for search engines. They only repeat what visitors can see on the page.
const SITE = 'https://www.johnpenningtonmusic.com/', john = { '@id': SITE + '#john' };
// 'With A and B, 2006' was made by John, A and B; 'Animas Ensemble, 2025' by that group, with John taking part
function album(a) {
  const [, made, year] = a.by.match(/^(.*?)(?:, (\d{4}))?$/), joint = made.startsWith('With ');
  const group = name => ({ '@type': 'MusicGroup', name });
  return {
    '@type': 'MusicAlbum', name: a.title, description: a.text, image: `${SITE}img/${a.id}.jpg`, datePublished: year,
    byArtist: joint ? [john, ...made.slice(5).split(' and ').map(group)] : group(made), contributor: joint ? undefined : john,
    url: a.spotify ? LISTS.SPOTIFY + a.spotify : undefined,
  };
}
const work = ([name, instruments, note]) => ({ '@type': 'MusicComposition', name, description: [instruments, note].filter(Boolean).join('. '), composer: john });
const video = ([id, name, description]) => ({
  '@type': 'VideoObject', name, description, thumbnailUrl: SITE + LISTS.still(id), uploadDate: DATA.videoDates[id],
  ...(id === 'solo' ? { contentUrl: SITE + 'media/john-drum-solo.mp4' } : { url: 'https://www.youtube.com/watch?v=' + id, embedUrl: 'https://www.youtube.com/embed/' + id }),
});
// Some videos are in two collections. Google rejects a video label without a date, so those are left out.
const videos = new Map(Object.values(DATA.videos).flat().map(v => [v[0], v]));
swap('the search engine labels', '(<script type="application/ld\\+json">)([\\s\\S]*?)(</script>)', (_, open, json, close) => {
  const { '@context': context, ...person } = JSON.parse(json);
  const graph = [person, ...DATA.albums.map(album), ...DATA.works.map(work), ...[...videos.values()].filter(v => DATA.videoDates[v[0]]).map(video)];
  return `${open}\n${JSON.stringify({ '@context': context, '@graph': graph }).replace(/</g, '\\u003c')}\n${close}`;
});

writeFileSync(new URL('index.html', import.meta.url), page);
console.log(`index.html now holds ${DATA.works.length} works, ${DATA.albums.length} albums, ${DATA.disco.length} recordings, ${videos.size} videos and ${DATA.people.length} collaborators`);
