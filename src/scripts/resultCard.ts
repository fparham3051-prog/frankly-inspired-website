// The forwardable results card (Dec 2026). The first thing on the check-up
// results page: the path, the gap that will break first, the short answer and
// the next step, sized to send to a board chair or funder. Three ways out:
// save it as an image, email it, or copy the text. Nothing is uploaded; the
// image is drawn in the visitor's own browser.

export interface CardData {
  pathName: string;      // "Build" | "Fund" | "Sustain" | ""
  pathFull: string;      // "Get ready for bigger money"
  gapLabel: string;
  gapPct: number;
  answer: string;        // shortAnswer()
  next: string;          // one line, see nextStep()
  date: string;          // "December 2, 2026"
}

const SITE = 'franklyinspired.associates';
const CHECKUP_URL = `https://${SITE}/assessment`;

export function nextStep(rec: 'diagnostic' | 'debrief' | 'self', pathName: string): string {
  if (rec === 'diagnostic') return `Next step: the ${pathName ? pathName + ' ' : ''}Diagnostic, to check the evidence and price the fix.`;
  if (rec === 'self') return 'Next step: the free 90-day step, then re-check in 90 days.';
  return 'Next step: a free 30-minute debrief to confirm the gap.';
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function cardHtml(d: CardData, primary?: { label: string; href: string; external: boolean }): string {
  const main = primary
    ? `<a class="btn btn-primary btn-small" href="${esc(primary.href)}"${primary.external ? ' target="_blank" rel="noopener"' : ''} data-card="main" data-track="card_main">${esc(primary.label)}</a>`
    : '';
  return `
    <div class="result-card" id="result-card-face">
      <p class="result-card-kicker">Free Check-up &middot; ${esc(d.date)}</p>
      ${d.pathName ? `<p class="result-card-path"><span>${esc(d.pathName)} path</span> ${esc(d.pathFull)}</p>` : ''}
      <p class="result-card-label">The gap that will break first</p>
      <p class="result-card-gap">${esc(d.gapLabel)} <span>${d.gapPct}%</span></p>
      <p class="result-card-answer">${esc(d.answer)}</p>
      <p class="result-card-next">${esc(d.next)}</p>
      <p class="result-card-foot">Frankly Inspired and Associates &middot; ${SITE}</p>
    </div>
    <div class="result-card-actions">
      ${main}
      <button type="button" class="btn btn-secondary btn-small" data-card="share" data-track="card_share">Share with my board</button>
      <button type="button" class="btn btn-ghost btn-small" data-card="image" data-track="card_image">Save as image</button>
      <button type="button" class="btn btn-ghost btn-small" data-card="copy" data-track="card_copy">Copy the summary</button>
      <span class="result-card-status" role="status" aria-live="polite"></span>
    </div>`;
}

export function cardText(d: CardData): string {
  return [
    `Our Frankly Inspired check-up (${d.date})`,
    d.pathName ? `Path: ${d.pathName}, ${d.pathFull.toLowerCase()}` : '',
    `The gap that will break first: ${d.gapLabel} (${d.gapPct}%)`,
    d.answer,
    d.next,
    '',
    `Free check-up, a first read in 30 seconds: ${CHECKUP_URL}`,
  ].filter((l, i) => l || i === 5).join('\n');
}

// Word-wraps text onto the canvas; returns the y below the last line.
function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number, maxLines = 4): number {
  const words = text.split(/\s+/);
  let line = '', lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      lines++;
      if (lines === maxLines) { ctx.fillText(line.replace(/\W*$/, '') + '…', x, y); return y + lineH; }
      ctx.fillText(line, x, y); y += lineH; line = words[i];
    } else line = test;
  }
  if (line) { ctx.fillText(line, x, y); y += lineH; }
  return y;
}

export async function cardPng(d: CardData): Promise<Blob | null> {
  const W = 1200, H = 675, P = 72;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  try { await (document as any).fonts?.ready; } catch { /* fonts optional */ }
  const serif = "'Playfair Display', Georgia, serif";
  const sans = "Inter, -apple-system, 'Segoe UI', sans-serif";

  ctx.fillStyle = '#11233D'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#B28E42'; ctx.fillRect(0, 0, 12, H);
  ctx.textBaseline = 'top';

  let y = P;
  ctx.fillStyle = '#cba869'; ctx.font = `600 22px ${sans}`;
  ctx.fillText(`FREE CHECK-UP  ·  ${d.date.toUpperCase()}`, P, y); y += 60;
  if (d.pathName) {
    ctx.fillStyle = '#FFFFFF'; ctx.font = `600 34px ${sans}`;
    ctx.fillText(`${d.pathName} path: ${d.pathFull}`, P, y); y += 84;
  }
  ctx.fillStyle = '#cba869'; ctx.font = `600 22px ${sans}`;
  ctx.fillText('THE GAP THAT WILL BREAK FIRST', P, y); y += 40;
  ctx.font = `700 68px ${serif}`;
  const pct = `  ${d.gapPct}%`;
  if (ctx.measureText(d.gapLabel + pct).width <= W - 2 * P) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillText(d.gapLabel, P, y);
    ctx.fillStyle = '#cba869'; ctx.fillText(pct, P + ctx.measureText(d.gapLabel).width, y);
    y += 96;
  } else {
    ctx.fillStyle = '#FFFFFF';
    y = wrap(ctx, `${d.gapLabel}  ${d.gapPct}%`, P, y, W - 2 * P, 76, 2) + 20;
  }
  ctx.fillStyle = '#dfe5ee'; ctx.font = `400 30px ${sans}`;
  y = wrap(ctx, d.answer, P, y, W - 2 * P, 42, 3) + 18;
  ctx.fillStyle = '#FFFFFF'; ctx.font = `600 30px ${sans}`;
  wrap(ctx, d.next, P, y, W - 2 * P, 42, 2);

  ctx.fillStyle = '#cba869'; ctx.font = `500 20px ${sans}`;
  ctx.fillText(`Frankly Inspired and Associates  ·  ${SITE}`, P, H - P + 10);
  return await new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
}

export function wireCard(root: HTMLElement, d: CardData) {
  const status = root.querySelector('.result-card-status') as HTMLElement | null;
  const say = (t: string) => { if (status) { status.textContent = t; setTimeout(() => { if (status.textContent === t) status.textContent = ''; }, 4000); } };
  const fileName = 'frankly-inspired-check-up.png';

  root.querySelector('[data-card="image"]')?.addEventListener('click', async () => {
    const blob = await cardPng(d);
    if (!blob) { say('Your browser could not draw the image.'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    say('Image saved.');
  });

  root.querySelector('[data-card="copy"]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cardText(d)); say('Copied. Paste it into an email or text.'); }
    catch { say('Copy did not work in this browser.'); }
  });

  root.querySelector('[data-card="share"]')?.addEventListener('click', async () => {
    const text = cardText(d);
    // Phones: the share sheet, with the image attached where it can be.
    const nav = navigator as Navigator & { canShare?: (data: any) => boolean };
    if (nav.share) {
      try {
        const blob = await cardPng(d);
        const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
        if (file && nav.canShare && nav.canShare({ files: [file] })) {
          await nav.share({ title: 'Our check-up results', text, files: [file] });
        } else {
          await nav.share({ title: 'Our check-up results', text });
        }
        return;
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return;
      }
    }
    // Laptops: an email draft in their own mail app.
    location.href = `mailto:?subject=${encodeURIComponent('Our nonprofit check-up results')}&body=${encodeURIComponent(text)}`;
  });
}
