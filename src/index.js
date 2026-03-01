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

export default {
  async fetch(request, env) {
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
      return env.ASSETS.fetch(request);
    }

    // Try static assets for any other path
    try {
      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404) {
        return assetResponse;
      }
    } catch {}

    return json({ error: 'Not found' }, 404);
  },
};
