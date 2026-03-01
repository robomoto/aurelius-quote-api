import quotes from './quotes.json';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}

function html(body) {
  return new Response(body, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

function getRandomQuote(url) {
  let filtered = quotes;
  const author = url.searchParams.get('author');
  if (author) {
    filtered = quotes.filter(q => q.author.toLowerCase() === author.toLowerCase());
  }
  if (filtered.length === 0) {
    return json({ error: 'No quotes found' }, 404);
  }
  const quote = filtered[Math.floor(Math.random() * filtered.length)];
  return json({ quote });
}

function getAllQuotes(url) {
  let filtered = quotes;
  const author = url.searchParams.get('author');
  const source = url.searchParams.get('source');
  const section = url.searchParams.get('section');
  if (author) {
    filtered = filtered.filter(q => q.author.toLowerCase() === author.toLowerCase());
  }
  if (source) {
    filtered = filtered.filter(q => q.source.toLowerCase() === source.toLowerCase());
  }
  if (section) {
    filtered = filtered.filter(q => q.section.toLowerCase() === section.toLowerCase());
  }
  return json({ quotes: filtered, count: filtered.length });
}

function getQuoteById(id) {
  const quote = quotes.find(q => q.id === id);
  if (!quote) {
    return json({ error: 'Quote not found' }, 404);
  }
  return json({ quote });
}

function landingPage() {
  return html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Aurelius Quote API</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1a1a1a; background: #fafafa; }
    main { max-width: 640px; margin: 3rem auto; padding: 0 1.5rem; }
    h1 { font-size: 2rem; margin-bottom: 0.25rem; }
    .subtitle { color: #555; margin-bottom: 2rem; }
    h2 { font-size: 1.25rem; margin: 2rem 0 0.75rem; border-bottom: 1px solid #ddd; padding-bottom: 0.25rem; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { text-align: left; padding: 0.5rem 0.75rem; border-bottom: 1px solid #eee; }
    th { font-weight: 600; color: #333; }
    code { background: #f0f0f0; padding: 0.15em 0.35em; border-radius: 3px; font-size: 0.85em; }
    pre { background: #f0f0f0; padding: 1rem; border-radius: 6px; overflow-x: auto; font-size: 0.85rem; line-height: 1.5; }
    pre code { background: none; padding: 0; }
    button { background: #1a1a1a; color: #fff; border: none; padding: 0.6rem 1.25rem; border-radius: 6px; font-size: 0.95rem; cursor: pointer; transition: background 0.15s; }
    button:hover { background: #333; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    blockquote { margin-top: 1rem; padding: 1rem 1.25rem; background: #fff; border-left: 3px solid #1a1a1a; border-radius: 0 6px 6px 0; }
    blockquote p { font-style: italic; margin-bottom: 0.5rem; }
    blockquote footer { font-size: 0.85rem; color: #555; }
  </style>
</head>
<body>
  <main>
    <h1>Aurelius Quote API</h1>
    <p class="subtitle">Free API for Marcus Aurelius quotes from the Meditations. No auth required.</p>

    <section>
      <h2>Endpoints</h2>
      <table>
        <thead>
          <tr><th>Method</th><th>Path</th><th>Description</th></tr>
        </thead>
        <tbody>
          <tr><td><code>GET</code></td><td><code>/api/quote</code></td><td>Random quote. Optional <code>?author=</code> filter</td></tr>
          <tr><td><code>GET</code></td><td><code>/api/quotes</code></td><td>All quotes. Optional <code>?author=</code>, <code>?source=</code>, <code>?section=</code></td></tr>
          <tr><td><code>GET</code></td><td><code>/api/quote/:id</code></td><td>Quote by ID (1\u2013497)</td></tr>
        </tbody>
      </table>
    </section>

    <section>
      <h2>Example Response</h2>
      <pre><code>{
  "quote": {
    "id": 42,
    "text": "The happiness of your life depends upon the quality of your thoughts.",
    "author": "Marcus Aurelius",
    "source": "Meditations",
    "section": "Book 4",
    "language": "en",
    "originalLanguage": "el",
    "translator": "George Long"
  }
}</code></pre>
    </section>

    <section>
      <h2>Try It</h2>
      <button id="fetch-btn">Get a Random Quote</button>
      <blockquote id="quote-display" hidden>
        <p id="quote-text"></p>
        <footer id="quote-meta"></footer>
      </blockquote>
    </section>
  </main>

  <script>
    const btn = document.getElementById('fetch-btn');
    const display = document.getElementById('quote-display');
    const text = document.getElementById('quote-text');
    const meta = document.getElementById('quote-meta');

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'Loading\u2026';
      try {
        const res = await fetch('/api/quote');
        const data = await res.json();
        text.textContent = data.quote.text;
        meta.textContent = '\u2014 ' + data.quote.author + ', ' + data.quote.source + ', ' + data.quote.section;
        display.hidden = false;
      } catch (err) {
        text.textContent = 'Failed to fetch quote.';
        meta.textContent = '';
        display.hidden = false;
      }
      btn.disabled = false;
      btn.textContent = 'Get a Random Quote';
    });
  </script>
</body>
</html>`);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (request.method !== 'GET') {
      return json({ error: 'Method not allowed' }, 405);
    }

    if (pathname === '/api/quote') {
      return getRandomQuote(url);
    }

    if (pathname === '/api/quotes') {
      return getAllQuotes(url);
    }

    const idMatch = pathname.match(/^\/api\/quote\/(\d+)$/);
    if (idMatch) {
      return getQuoteById(parseInt(idMatch[1], 10));
    }

    if (pathname === '/' || pathname === '/index.html') {
      return landingPage();
    }

    return json({ error: 'Not found' }, 404);
  },
};
