#!/usr/bin/env node
/**
 * Writes public/work/<slug>.md for every rewritten case study in src/content/cases/*.json,
 * so the Markdown twin always matches the page. Runs before `astro build`.
 * Cases still on the older format keep their hand-written twins.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'src/content/cases';
const site = 'https://shanegring.com';
for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
  const c = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const L = [];
  L.push(`[← All work](${site}/work/)`, '', `Case study · ${c.client}${c.tag ? ` · ${c.tag}` : ''}`, '');
  L.push(`# ${c.h1.pre}${c.h1.u}${c.h1.post}`, '', c.sub, '');
  if (c.stat) L.push(`**${c.stat.value}** ${c.stat.label}`, '');
  L.push(c.facts.map((x) => `**${x.label}:** ${x.value}`).join(' · '), '');
  L.push('## Where they were', '', `### ${c.before.heading}`, '');
  for (const i of c.before.items) L.push(`**${i.title}** ${i.body}`, '');
  L.push('## The calls we made', '', `### ${c.decisions.heading}`, '');
  c.decisions.items.forEach((d, n) => L.push(`${n + 1}. **${d.title}** Weighed: ${d.weighed} ${d.body}`));
  L.push('', '## What we built', '', `### ${c.system.heading}`, '');
  for (const s of c.system.nodes) L.push(`- **${s.title}** (${s.kicker.toLowerCase()}): ${s.body}`);
  L.push('', `## ${c.results.eyebrow}`, '', `### ${c.results.heading}`, '');
  for (const row of [{ chart: c.results.chart, stats: c.results.stats }, ...(c.results.more ?? [])]) {
    const ch = row.chart;
    if (ch?.series) {
      const fmt = (v) => v.toLocaleString('en-US');
      L.push(`${ch.title} (${ch.x[0]} to ${ch.x[ch.x.length - 1]}): ${ch.series.map((s) => `${s.label} ${s.values.map(fmt).join(', ')}`).join('; ')}.`, '');
    } else if (ch) {
      const kindLabel = (b) => (ch.legend?.find((l) => l.kind === (b.kind ?? 'after'))?.label);
      const twoKinds = new Set(ch.bars.map((b) => b.kind ?? 'after')).size > 1 && ch.legend;
      L.push(`${ch.title}: ${ch.bars.map((b) => { const n = b.v.toLocaleString('en-US'); const l = b.label && twoKinds ? `${b.label} (${kindLabel(b)})` : b.label; return l ? `${l} ${n}` : n; }).join(', ')}.`, '');
    }
    for (const s of row.stats ?? []) L.push(`- **${s.value}** ${s.label}`);
    L.push('');
  }
  L.push(c.results.source, '');
  if (c.quote) L.push(`> “${c.quote.text}”`, '>', `> ${c.quote.name}, ${c.quote.role}`, '');
  if (c.status) L.push('## Where it is now', '', c.status, '');
  L.push(`[Book a 30-minute call](https://cal.com/shane-gring/30min) · [${c.next.text.replace(/\s*→$/, '')}](${site}${c.next.href})`, '');
  writeFileSync(join('public/work', `${c.slug}.md`), L.join('\n'));
}
