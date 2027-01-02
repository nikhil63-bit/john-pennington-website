# John Pennington's website

A plain HTML, CSS and JavaScript site. There is nothing to install. When Vercel publishes the site, it runs `build.mjs`, which writes the lists from `data.js` into the page so search engines can read them all.

- `index.html`: page text and sections
- `data.js`: albums, discography, videos, collaborators and past performances. Most updates happen here, and only here: the lists in the page and the search engine labels follow from it. For a new YouTube video, also add its upload date under `videoDates`.
- `site.css`, `site.js`: look and behavior
- `lists.js`: how each list from `data.js` looks on the page
- `build.mjs`: the publishing step. If it fails, Vercel keeps the current site up. Never commit the `index.html` it writes; the lists in the repository's copy stay empty.
- `scores/`: one product page per score. To add one, copy `four-directions.html`; the note at its top says what to change. Never add full score PDFs, because this repository is public.
- `img/`, `media/`, `schedules/`: photos, audio, video and past schedules
- `api/inquiry.mjs`: emails the contact form to John through Resend. The address and key are settings in Vercel. Never put them in these files, because this repository is public.
- `vercel.json`: sends the old site's page addresses to the matching new sections. It also keeps search engines away from the temporary vercel.app address until the real domain is connected.
- `wrangler.jsonc`, `cloudflare/`: let the same site run on Cloudflare. Its publishing step reads `vercel.json`, so redirects and headers are still edited only there. Vercel doesn't use these files.

To see it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000. The form only sends on the live site.
