# John Pennington's website

A plain HTML, CSS and JavaScript site. There is nothing to install or build: Vercel serves these files as they are.

- `index.html`: page text and sections
- `data.js`: albums, discography, videos, collaborators, past performances and rhythm patterns. Most updates happen here.
- `site.css`, `site.js`, `sound.js`: look, behavior and the generated instrument sounds
- `img/`, `media/`, `schedules/`: photos, audio, video and past schedules
- `vercel.json`: sends the old site's page addresses to the matching new sections. It also keeps search engines away from the temporary vercel.app address until the real domain is connected.

To see it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.
