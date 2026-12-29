#!/usr/bin/env node
// Usage: node board.mjs directions.json board.html
import {readFileSync, writeFileSync} from 'node:fs';

const [input, output = 'board.html'] = process.argv.slice(2);
const stop = (list) => { console.error(list.map((e) => `Error: ${e}`).join('\n')); process.exit(1); };
if (!input) stop(['usage: board.mjs directions.json board.html']);
let data;
try { data = JSON.parse(readFileSync(input, 'utf8')); } catch (e) { stop([`${input}: ${e.message}`]); }

const errors = [];
const warnings = [];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const ar = (data.lang ?? 'ar').startsWith('ar');
const T = ar
  ? {why: 'لماذا', color: 'الألوان', type: 'الخطوط', comp: 'التكوين', image: 'الصورة', motion: 'الحركة', voice: 'الصوت', yes: 'نعم', no: 'لا', use: 'التطبيقات'}
  : {why: 'Why', color: 'Color', type: 'Type', comp: 'Composition', image: 'Imagery', motion: 'Motion', voice: 'Voice', yes: 'Do', no: 'Avoid', use: 'Applied'};

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const list = Array.isArray(data.directions) ? data.directions : [];
if (!list.length) errors.push('"directions" is empty');
list.forEach((d, n) => {
  const at = `direction ${n + 1} (${d.name ?? 'unnamed'})`;
  for (const k of ['name', 'idea', 'colors', 'ground', 'ink', 'type', 'layouts']) if (!d[k]) errors.push(`${at}: missing "${k}"`);
  if (!Array.isArray(d.colors) || !d.type?.display?.family || !d.type?.text?.family) { errors.push(`${at}: needs colors, type.display.family and type.text.family`); return; }
  d.hex = {};
  for (const c of d.colors) {
    if (!/^#[0-9a-f]{6}$/i.test(c.hex ?? '')) errors.push(`${at}: color "${c.id}" needs a hex like #1A2B3C`);
    else d.hex[c.id] = c.hex;
  }
  const total = d.colors.reduce((s, c) => s + num(c.share), 0);
  if (Math.abs(total - 100) > 0.5) errors.push(`${at}: color shares total ${total}, not 100`);
  const known = (id, where) => { if (id && !d.hex[id]) errors.push(`${at}: ${where} uses unknown color "${id}"`); return d.hex[id]; };
  const [g, i] = [known(d.ground, 'ground'), known(d.ink, 'ink')];
  if (g && i && contrast(g, i) < 4.5) warnings.push(`${at}: ink on ground is ${contrast(g, i).toFixed(1)}:1, needs 4.5`);
  for (const l of d.layouts ?? []) {
    if (!/^\d+(\.\d+)?:\d+(\.\d+)?$/.test(l.ratio ?? '')) errors.push(`${at}: layout "${l.name}" needs a ratio like 9:16`);
    known(l.ground, `layout "${l.name}"`);
    for (const b of l.blocks ?? []) {
      if (!['text', 'rect', 'circle', 'path', 'image'].includes(b.kind)) errors.push(`${at}: layout "${l.name}" has unknown block "${b.kind}"`);
      const c = known(b.color, `layout "${l.name}"`);
      if (b.kind !== 'text') continue;
      const [fg, bg] = [c ?? i, known(b.on, `layout "${l.name}"`) ?? d.hex[l.ground] ?? g];
      const need = num(b.size, 5) >= 7 ? 3 : 4.5;
      if (fg && bg && contrast(fg, bg) < need) warnings.push(`${at}: "${String(b.text).slice(0, 24)}" in "${l.name}" is ${contrast(fg, bg).toFixed(1)}:1, needs ${need}`);
    }
  }
});
if (errors.length) stop(errors);

const face = (f, fallback = 'sans-serif') => `'${String(f.family).replace(/[^\p{L}\p{N} -]/gu, '')}', ${fallback}`;
const block = (d, b) => {
  const box = `left:${num(b.x)}%;top:${num(b.y)}%;width:${num(b.w, 100)}%;`;
  const turn = b.rotate ? `rotate:${num(b.rotate)}deg;` : '';
  const color = d.hex[b.color] ?? d.hex[d.ink];
  if (b.kind === 'text') {
    const f = b.face === 'text' ? d.type.text : d.type.display;
    const align = ['start', 'center', 'end'].includes(b.align) ? b.align : 'start';
    return `<p dir="auto" style="${box}${turn}color:${color};font:${num(f.weight, 400)} ${num(b.size, 5)}cqw/${b.face === 'text' ? 1.6 : 1.25} ${face(f)};text-align:${align}">${esc(b.text).replace(/\n/g, '<br>')}</p>`;
  }
  if (b.kind === 'circle') return `<i style="${box}aspect-ratio:1;border-radius:50%;background:${color}"></i>`;
  if (b.kind === 'rect') return `<i style="${box}${turn}height:${num(b.h, 10)}%;border-radius:${num(b.radius)}%;background:${color}"></i>`;
  if (b.kind === 'path') {
    const paint = b.stroke ? `fill="none" stroke="${color}" stroke-width="${num(b.stroke, 2)}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${color}"`;
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="${box}${turn}height:${num(b.h, 100)}%"><path d="${esc(b.d)}" ${paint}/></svg>`;
  }
  if (/^(https:\/\/|data:image\/(png|jpeg|webp|gif);)/.test(b.src ?? '')) return `<img alt="${esc(b.label)}" src="${esc(b.src)}" style="${box}height:${num(b.h, 100)}%">`;
  return `<span class="ph" style="${box}height:${num(b.h, 100)}%;background:${color};color:${lum(color) > 0.3 ? '#111' : '#fff'}">${esc(b.label)}</span>`;
};
const piece = (d, l) => {
  const [w, h] = l.ratio.split(':').map(Number);
  return `<figure style="--r:${w / h}"><div class="piece" dir="ltr" style="aspect-ratio:${w}/${h};background:${d.hex[l.ground ?? d.ground]}">${(l.blocks ?? []).map((b) => block(d, b)).join('')}</div><figcaption>${esc(l.name)}</figcaption></figure>`;
};
const palette = (d) => `<div class="palette">${d.colors.map((c) => `<div style="flex:${num(c.share)} 1 0;background:${c.hex}"></div>`).join('')}</div>
<ul class="keys">${d.colors.map((c) => `<li><i style="background:${c.hex}"></i><b>${esc(c.name ?? c.id)}</b> <bdi>${c.hex.toUpperCase()}</bdi> ${num(c.share)}%<br>${esc(c.job)}</li>`).join('')}</ul>`;
const items = (a) => `<ul>${(a ?? []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const part = (title, body) => (body ? `<section><h3>${title}</h3><div>${body}</div></section>` : '');
const para = (t) => (t ? `<p>${esc(t)}</p>` : '');

const view = (d, full) => {
  const {display, text} = d.type;
  const specimen = `<p class="sample">${esc(d.type.sample ?? d.idea)}</p><p>${esc(display.family)} ${num(display.weight, 400)}${display.note ? ` (${esc(display.note)})` : ''}<br>${esc(text.family)} ${num(text.weight, 400)}${text.note ? ` (${esc(text.note)})` : ''}</p>`;
  return `<article style="--g:${d.hex[d.ground]};--i:${d.hex[d.ink]};--d:${face(display)};--dw:${num(display.weight, 400)};--t:${face(text)}">
<header><h2>${esc(d.name)}</h2><p class="idea">${esc(d.idea)}</p></header>
<div class="pieces">${(full ? d.layouts : d.layouts.slice(0, 3)).map((l) => piece(d, l)).join('')}</div>
${part(T.why, para(d.why))}${part(T.color, palette(d))}${full ? part(T.type, specimen) + part(T.comp, para(d.composition)) + part(T.image, para(d.imagery)) + part(T.motion, para(d.motion)) + part(T.voice, d.voice?.length ? items(d.voice) : '') + part(T.yes, d.do?.length ? items(d.do) : '') + part(T.no, d.avoid?.length ? items(d.avoid) : '') : part(T.type, specimen)}
</article>`;
};

const families = [...new Map(list.flatMap((d) => [d.type.display, d.type.text]).map((f) => [f.family, new Set()]))];
for (const d of list) for (const f of [d.type.display, d.type.text]) families.find(([n]) => n === f.family)[1].add(num(f.weight, 400));
const links = families.map(([n, w]) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(n).replace(/%20/g, '+')}:wght@${[...w].sort((a, b) => a - b).join(';')}&amp;display=swap">`).join('\n');

const html = `<!DOCTYPE html>
<html lang="${esc(data.lang ?? 'ar')}" dir="${ar ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(data.project ?? 'Art direction')}</title>
${links}
<style>
*{box-sizing:border-box;margin:0}
body{background:#fff}
article{background:var(--g);color:var(--i);font:400 17px/1.75 var(--t);padding:clamp(28px,6vw,88px) clamp(18px,6vw,96px)}
header{max-width:1000px;margin-bottom:clamp(28px,5vw,64px)}
h2{font:400 18px/1.6 var(--t)}
.idea{font:var(--dw) clamp(34px,6vw,84px)/1.3 var(--d);text-wrap:balance}
.pieces{display:flex;flex-wrap:wrap;gap:clamp(16px,2.5vw,36px);align-items:flex-end;margin-bottom:clamp(28px,5vw,64px)}
figure{flex:var(--r) 1 calc(var(--r)*300px);max-width:calc(var(--r)*560px);min-width:min(100%,calc(var(--r)*260px))}
figcaption{font-size:14px;margin-top:8px}
.piece{position:relative;overflow:hidden;container-type:inline-size;outline:1px solid color-mix(in srgb,var(--i) 18%,transparent)}
.piece>*{position:absolute;display:block}.piece img{object-fit:cover}
.ph{display:grid!important;place-items:center;text-align:center;padding:6%;font-size:3.6cqw;line-height:1.5}
section{display:grid;grid-template-columns:minmax(90px,150px) minmax(0,1fr);gap:8px 32px;padding:22px 0;border-top:1px solid color-mix(in srgb,var(--i) 25%,transparent)}
section>div{max-width:900px}h3{font:400 17px/1.75 var(--t)}ul{padding-inline-start:20px}
.palette{display:flex;height:110px;outline:1px solid color-mix(in srgb,var(--i) 25%,transparent)}
.keys{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px 20px;margin-top:14px;font-size:15px;line-height:1.6}
.keys i{display:inline-block;width:12px;height:12px;margin-inline-end:7px;outline:1px solid color-mix(in srgb,var(--i) 40%,transparent)}
.sample{font:var(--dw) clamp(28px,4.4vw,56px)/1.35 var(--d);margin-bottom:10px}
@media(max-width:600px){section{grid-template-columns:1fr}}
@media print{article{break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head>
<body>${list.map((d) => view(d, list.length === 1)).join('\n')}</body></html>
`;
writeFileSync(output, html);
for (const w of warnings) console.warn(`Warning: ${w}`);
console.log(`${output}: ${list.length} direction(s), ${warnings.length} warning(s)`);
