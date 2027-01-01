/**
 * The field guide: one static HTML page per fallacy, plus an index, built from
 * the same data as the app. vite.config.ts writes these files into dist/ at
 * build time and serves them in dev. The pages load no JavaScript.
 *
 * Relative imports only: the Vite config loads this file before "@/" exists.
 */
import {
  HYPONYM_OF, confusionNotes, enhancedFallacies, enhancedQuestions, getAllCategories,
} from "../data/enhancedData";
import type { EnhancedFallacy } from "../data/types";
import { fallacySlug, guideUrl } from "../lib/slug";

const SITE = "https://spotthefallacy.com";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const firstSentence = (s: string) => s.match(/^.*?[.?!](?=\s|$)/)?.[0] ?? s;

const link = (name: string) => `<a href="${guideUrl(name)}">${esc(name)}</a>`;

function page(path: string, title: string, description: string, body: string): string {
  const head = { title: esc(title), description: esc(description), url: SITE + path };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${head.title}</title>
<meta name="description" content="${head.description}">
<link rel="canonical" href="${head.url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${head.title}">
<meta property="og:description" content="${head.description}">
<meta property="og:url" content="${head.url}">
<meta property="og:image" content="${SITE}/images/social-preview.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f5f3ed" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1525" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="stylesheet" href="/guide.css">
</head>
<body>
<header><a href="/">Spot The Fallacy</a> <a href="/fallacies/">Field guide</a></header>
<main>
${body}
</main>
<footer>Think something here is wrong? <a href="mailto:hello+spotthefallacy@miaggy.com">hello+spotthefallacy@miaggy.com</a></footer>
</body>
</html>
`;
}

function differences(f: EnhancedFallacy): string {
  const parent = HYPONYM_OF[f.name];
  const notes = f.confusedWith
    .filter(other => confusionNotes[f.name]?.[other])
    .map(other => `<dt>${link(other)}</dt><dd>${esc(confusionNotes[f.name][other])}</dd>`);
  const parts = [
    parent ? `<p>${esc(f.name)} is a specific kind of ${link(parent)}.</p>` : "",
    notes.length > 0 ? `<h2>Easily confused with</h2>\n<dl>${notes.join("\n")}</dl>` : "",
  ].filter(Boolean);
  return parts.length > 0 ? `<section class="card">${parts.join("\n")}</section>` : "";
}

function fallacyPage(f: EnhancedFallacy): string {
  const valid = enhancedQuestions.find(q => q.fallacy_name === f.name)?.validVersion ?? "";
  const aliases = f.aliases?.length ? `<p class="quiet">Also called ${esc(f.aliases.join(", "))}</p>` : "";
  return page(
    guideUrl(f.name),
    `${f.name}: what it is, with examples | Spot The Fallacy`,
    firstSentence(f.description),
    `<h1>${esc(f.name)}</h1>
${aliases}
<section class="card"><p class="lead">${esc(f.description)}</p>
<p class="aside">${esc(f.zinger ?? "")}</p></section>
<section class="card"><h2>What it sounds like</h2>
<ul class="quotes">${f.examples.map(e => `<li>${esc(e)}</li>`).join("\n")}</ul></section>
<div class="pair"><section class="card"><h2>The pattern</h2>
<ol>${f.pattern.map(s => `<li>${esc(s)}</li>`).join("\n")}</ol></section>
<section class="card"><h2>A sound version</h2>
<p>${esc(valid)}</p></section></div>
${differences(f)}
<p><a class="action" href="/?practice=${fallacySlug(f.name)}">Practice ${esc(f.name)}: 3 questions</a></p>`
  );
}

function indexPage(): string {
  const groups = getAllCategories().map(category => {
    const entries = enhancedFallacies
      .filter(f => f.category === category)
      .map(f => `<dt>${link(f.name)}</dt><dd>${esc(firstSentence(f.description))}</dd>`);
    return `<section class="card"><h2>${esc(category)}</h2>\n<dl>${entries.join("\n")}</dl></section>`;
  });
  return page(
    "/fallacies/",
    `${enhancedFallacies.length} logical fallacies, explained with examples | Spot The Fallacy`,
    `A plain-language guide to ${enhancedFallacies.length} logical fallacies: what each one sounds like, how it works, and what a sound version looks like.`,
    `<h1>A field guide to bad arguments</h1>
<p class="lead">${enhancedFallacies.length} ways to sound right and be wrong. Each page has examples, the pattern behind them, and what a sound version looks like.</p>
<p><a class="action" href="/">Practice on real questions</a></p>
${groups.join("\n")}`
  );
}

/** Every generated file, keyed by its path in dist/. */
export function guideFiles(): Record<string, string> {
  const files: Record<string, string> = { "fallacies/index.html": indexPage() };
  for (const f of enhancedFallacies) files[`fallacies/${fallacySlug(f.name)}/index.html`] = fallacyPage(f);
  const urls = ["/", "/fallacies/", ...enhancedFallacies.map(f => guideUrl(f.name))];
  files["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`;
  return files;
}
