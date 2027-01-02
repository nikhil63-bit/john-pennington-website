// Cloudflare serves the files in dist/ by itself, except for two things this file handles:
// the contact form, which goes to the same code Vercel uses, and parts of audio and video files.
import { POST } from '../api/inquiry.mjs';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/inquiry') return inquiry(request);
    const file = await env.ASSETS.fetch(request);
    return pathname.startsWith('/media/') ? part(request, file) : file;
  },
};

function inquiry(request) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const headers = new Headers(request.headers);
  headers.set('x-real-ip', request.headers.get('cf-connecting-ip') ?? ''); // Vercel's name for the visitor's address
  return POST(new Request(request, { headers }));
}

// Safari only plays audio and video from a server that can send part of a file, and seeking needs it in every browser.
// Cloudflare's file server always answers with the whole file, so this cuts out the part that was asked for.
async function part(request, file) {
  if (file.status !== 200) return file;
  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  const [, from, to] = request.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  const ifRange = request.headers.get('if-range');
  if (request.method !== 'GET' || !(from || to) || (from && to && +to < +from) || (ifRange && ifRange !== headers.get('etag'))) {
    return new Response(file.body, { status: 200, headers });
  }
  const bytes = await file.arrayBuffer(), size = bytes.byteLength; // the largest file here is under 2 MB
  const start = from ? +from : Math.max(0, size - to), end = from && to ? Math.min(+to, size - 1) : size - 1;
  headers.delete('Content-Length'); // the response sets its own
  if (start >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
