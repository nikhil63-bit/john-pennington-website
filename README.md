# John Pennington's website

A plain HTML, CSS and JavaScript site. There is nothing to install or build: Vercel serves these files as they are.

- `index.html`: page text and sections
- `data.js`: albums, discography, videos, collaborators and past performances. Most updates happen here.
- `site.css`, `site.js`: look and behavior
- `scores/`: one product page per score. `glass-facade.html` is a preview with placeholder details and doubles as the template; the note at its top says how to copy it. Never add full score PDFs, because this repository is public.
- `img/`, `media/`, `schedules/`: photos, audio, video and past schedules
- `api/inquiry.mjs`: emails the contact form to John through Resend. The address and key are settings in Vercel. Never put them in these files, because this repository is public.
- `vercel.json`: sends the old site's page addresses to the matching new sections. It also keeps search engines away from the temporary vercel.app address until the real domain is connected.

To see it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000. The form only sends on the live site.
