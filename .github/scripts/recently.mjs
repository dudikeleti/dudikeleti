// Rewrites the "Recently" list in the README: the latest blog post, the latest DumpMiner release,
// and the latest merged pull requests in dd-trace-dotnet. Exits without touching the file if any
// source fails, so a bad fetch never empties the section.
// Usage: node .github/scripts/recently.mjs README.md
import { readFileSync, writeFileSync } from 'node:fs';

const readme = process.argv[2] ?? 'README.md';
const START = '<!-- recently:start -->';
const END = '<!-- recently:end -->';
const PULLS = 3;

const headers = {
  accept: 'application/vnd.github+json',
  'user-agent': 'dudikeleti-readme-recently',
  ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function get(url, asText = false) {
  const res = await fetch(url, { headers: url.includes('api.github.com') ? headers : {} });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return asText ? res.text() : res.json();
}

// Markdown link text: no brackets that end the link early, no angle brackets read as HTML.
const text = (s) => s.replace(/[[\]]/g, (c) => `\\${c}`).replace(/</g, '&lt;').replace(/>/g, '&gt;');

// "[Debugger] DEBUG-6463 Begin async span probes…" -> "Begin async span probes…"
const cleanTitle = (t) =>
  t.replace(/^(\s*\[[^\]]+\]\s*)+/, '').replace(/^[A-Z][A-Z0-9]+-\d+\s*:?\s*/, '').replace(/\s*\(#\d+\)$/, '').trim().replace(/^./, (c) => c.toUpperCase());

const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function decodeXml(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

async function latestPost() {
  const xml = await get('https://dudikeleti.dev/rss.xml', true);
  const item = xml.match(/<item>([\s\S]*?)<\/item>/)?.[1];
  const field = (name) => item?.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1];
  const title = field('title'), link = field('link'), date = field('pubDate');
  if (!title || !link || !date) throw new Error('rss.xml: no item with a title, link and date');
  return { date: new Date(date).toISOString(), line: `Wrote [${text(decodeXml(title))}](${decodeXml(link)})` };
}

async function latestRelease() {
  const r = await get('https://api.github.com/repos/dudikeleti/DumpMiner/releases/latest');
  return { date: r.published_at, line: `Released [DumpMiner ${text(r.tag_name.replace(/^v/, ''))}](${r.html_url})` };
}

async function latestPulls() {
  const q = encodeURIComponent('repo:DataDog/dd-trace-dotnet is:pr is:merged author:dudikeleti');
  const r = await get(`https://api.github.com/search/issues?q=${q}&sort=updated&order=desc&per_page=30`);
  return r.items
    .filter((i) => i.pull_request?.merged_at)
    .sort((a, b) => b.pull_request.merged_at.localeCompare(a.pull_request.merged_at))
    .slice(0, PULLS)
    .map((i) => ({
      date: i.pull_request.merged_at,
      line: `Merged [${text(cleanTitle(i.title))}](${i.html_url}) in dd-trace-dotnet`,
    }));
}

const entries = [await latestPost(), await latestRelease(), ...(await latestPulls())]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((e) => `- ${e.line} · ${day(e.date)}`);

const src = readFileSync(readme, 'utf8');
const from = src.indexOf(START), to = src.indexOf(END);
if (from < 0 || to < from) throw new Error(`${readme}: markers ${START} and ${END} not found`);
const next = `${src.slice(0, from + START.length)}\n${entries.join('\n')}\n${src.slice(to)}`;
if (next !== src) writeFileSync(readme, next);
console.log(next === src ? 'No change' : `Updated:\n${entries.join('\n')}`);
