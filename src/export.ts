import {themePalettes, type FigureTheme, type ThemePalette} from './parts.js';
import {font, typeset} from './text.js';

export interface ExportSvgOptions {
  background?: string;
  /** Include figure title header and color legend footer inside the exported SVG/PNG (default: true). */
  includeChrome?: boolean;
}

function resolveCssVariablesInXml(xml: string, theme: FigureTheme): string {
  const pal: ThemePalette = themePalettes[theme] ?? themePalettes.textbook;
  // Note: dark-mode glyph groups declare inline textbook CSS variables so the dark-glyph SVG filter
  // inverts from textbook base colors; preserve textbook hex inside dark-glyph groups and theme hex elsewhere.
  if (theme === 'dark') {
    return xml.replace(/var\(--sci-([a-z]+),\s*([^)]+)\)/g, (_m, name: string, fallback: string) => {
      return fallback.trim();
    });
  }
  return xml.replace(/var\(--sci-([a-z]+),\s*([^)]+)\)/g, (_m, name: string, fallback: string) => {
    return (pal as Record<string, string>)[name] ?? fallback.trim();
  });
}

function parseOptions(bgOrOpts?: string | ExportSvgOptions): {background?: string; includeChrome: boolean} {
  if (typeof bgOrOpts === 'string') {
    return {background: bgOrOpts, includeChrome: true};
  }
  return {
    background: bgOrOpts?.background,
    includeChrome: bgOrOpts?.includeChrome ?? true,
  };
}

/**
 * Compute wrapping rows for legend items across `canvasWidth`.
 */
export function layoutLegendRows(
  items: {label: string; color: string}[],
  canvasWidth: number,
): {rows: {label: string; color: string; x: number; width: number}[][]; totalHeight: number} {
  if (!items.length) return {rows: [], totalHeight: 0};
  const maxRowW = Math.max(200, canvasWidth - 32);
  const measured = items.map(item => {
    const blk = typeset(item.label, maxRowW - 24, 13);
    const w = 16 + blk.width;
    return {label: blk.lines.join(' '), color: item.color, width: w};
  });

  const rows: {label: string; color: string; x: number; width: number}[][] = [];
  let cur: {label: string; color: string; x: number; width: number}[] = [];
  let curX = 16;
  for (const m of measured) {
    if (cur.length > 0 && curX + m.width > canvasWidth - 16) {
      rows.push(cur);
      cur = [];
      curX = 16;
    }
    cur.push({...m, x: curX});
    curX += m.width + 18;
  }
  if (cur.length) rows.push(cur);
  return {rows, totalHeight: rows.length * 22 + 12};
}

/**
 * Serialize a rendered ScientificFigure SVG element into a standalone UTF-8 SVG document
 * with explicit XML namespace, solid background, title header, and color legend footer.
 */
export function serializeFigureSvg(
  svg: SVGSVGElement,
  backgroundOrOptions?: string | ExportSvgOptions,
): string {
  const {background, includeChrome} = parseOptions(backgroundOrOptions);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const theme = (clone.getAttribute('data-sci-theme') as FigureTheme) || 'textbook';
  const pal = themePalettes[theme] ?? themePalettes.textbook;
  const resolvedBg = background !== undefined ? background : pal.bg;

  const titleText = includeChrome ? (clone.getAttribute('data-sci-title') ?? '').trim() : '';
  const rawLegend = includeChrome ? (clone.getAttribute('data-sci-legend') ?? '') : '';
  let legendItems: {label: string; color: string}[] = [];
  if (rawLegend) {
    try {
      const parsed = JSON.parse(rawLegend);
      if (Array.isArray(parsed)) legendItems = parsed;
    } catch {
      legendItems = [];
    }
  }

  clone.removeAttribute('style');
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('font-family', font);

  const vb = clone.getAttribute('viewBox')?.trim().split(/\s+/).map(Number);
  const vbX = vb && vb.length === 4 && Number.isFinite(vb[0]) ? vb[0] : 0;
  const vbY = vb && vb.length === 4 && Number.isFinite(vb[1]) ? vb[1] : 0;
  const baseW = vb && vb.length === 4 && Number.isFinite(vb[2]) ? vb[2] : Number(clone.getAttribute('width')) || 720;
  const baseH = vb && vb.length === 4 && Number.isFinite(vb[3]) ? vb[3] : Number(clone.getAttribute('height')) || 400;

  const titleBlock = titleText ? typeset(titleText, Math.max(220, baseW - 32), 16) : null;
  const topPad = titleBlock && titleBlock.height > 0 ? titleBlock.height + 20 : 0;
  const legendLayout = layoutLegendRows(legendItems, baseW);
  const botPad = legendLayout.totalHeight;

  const totalW = baseW;
  const totalH = baseH + topPad + botPad;

  clone.setAttribute('viewBox', `${vbX} ${vbY} ${totalW} ${totalH}`);
  clone.setAttribute('width', String(totalW));
  clone.setAttribute('height', String(totalH));

  if (typeof document !== 'undefined') {
    const ns = 'http://www.w3.org/2000/svg';
    if (topPad > 0) {
      const bodyGroup = document.createElementNS(ns, 'g');
      bodyGroup.setAttribute('transform', `translate(0 ${topPad})`);
      const toMove: ChildNode[] = [];
      clone.childNodes.forEach(node => {
        const tag = (node as Element).tagName?.toLowerCase();
        if (tag !== 'defs' && tag !== 'title') toMove.push(node);
      });
      toMove.forEach(node => bodyGroup.appendChild(node));
      clone.appendChild(bodyGroup);
    }

    if (titleBlock && titleBlock.lines.length > 0) {
      const titleEl = document.createElementNS(ns, 'text');
      titleEl.setAttribute('x', String(vbX + 16));
      titleEl.setAttribute('y', String(vbY + 12));
      titleEl.setAttribute('fill', pal.ink);
      titleEl.setAttribute('font-size', String(titleBlock.size));
      titleEl.setAttribute('font-weight', '700');
      titleBlock.lines.forEach((ln, idx) => {
        const tsp = document.createElementNS(ns, 'tspan');
        tsp.setAttribute('x', String(vbX + 16));
        tsp.setAttribute('y', String(vbY + 12 + idx * titleBlock.advance + titleBlock.size));
        tsp.textContent = ln;
        titleEl.appendChild(tsp);
      });
      clone.appendChild(titleEl);
    }

    if (legendLayout.rows.length > 0) {
      const legendGroup = document.createElementNS(ns, 'g');
      const baseLegendY = vbY + topPad + baseH + 6;
      legendLayout.rows.forEach((row, rIdx) => {
        const rowY = baseLegendY + rIdx * 22 + 12;
        row.forEach(item => {
          const dot = document.createElementNS(ns, 'circle');
          dot.setAttribute('cx', String(vbX + item.x + 5));
          dot.setAttribute('cy', String(rowY - 4));
          dot.setAttribute('r', '5');
          dot.setAttribute('fill', item.color);
          legendGroup.appendChild(dot);

          const lbl = document.createElementNS(ns, 'text');
          lbl.setAttribute('x', String(vbX + item.x + 15));
          lbl.setAttribute('y', String(rowY));
          lbl.setAttribute('fill', pal.ink);
          lbl.setAttribute('font-size', '13');
          lbl.setAttribute('font-weight', '500');
          lbl.textContent = item.label;
          legendGroup.appendChild(lbl);
        });
      });
      clone.appendChild(legendGroup);
    }

    if (resolvedBg && totalW > 0 && totalH > 0) {
      const bg = document.createElementNS(ns, 'rect');
      bg.setAttribute('x', String(vbX));
      bg.setAttribute('y', String(vbY));
      bg.setAttribute('width', String(totalW));
      bg.setAttribute('height', String(totalH));
      bg.setAttribute('fill', resolvedBg);
      clone.insertBefore(bg, clone.firstChild);
    }
  }

  const rawXml = new XMLSerializer().serializeToString(clone);
  const xml = resolveCssVariablesInXml(rawXml, theme);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
}

/** Create an image/svg+xml Blob for a rendered ScientificFigure SVG element. */
export function exportFigureSvg(
  svg: SVGSVGElement,
  backgroundOrOptions?: string | ExportSvgOptions,
): Blob {
  return new Blob([serializeFigureSvg(svg, backgroundOrOptions)], {type: 'image/svg+xml;charset=utf-8'});
}

/** Rasterize a rendered ScientificFigure SVG element (including title and legend) to a high-DPI PNG Blob. */
export async function exportFigurePng(
  svg: SVGSVGElement,
  scale = 2,
  backgroundOrOptions?: string | ExportSvgOptions,
): Promise<Blob> {
  if (typeof document === 'undefined') {
    throw new Error('exportFigurePng requires a browser DOM environment.');
  }
  const svgXml = serializeFigureSvg(svg, backgroundOrOptions);
  const vbMatch = svgXml.match(/viewBox="([^"]+)"/);
  const vb = vbMatch?.[1]?.trim().split(/\s+/).map(Number);
  const width = vb && vb.length === 4 && Number.isFinite(vb[2]) ? vb[2] : Number(svg.getAttribute('width')) || 720;
  const height = vb && vb.length === 4 && Number.isFinite(vb[3]) ? vb[3] : Number(svg.getAttribute('height')) || 400;
  const dpr = Math.max(1, Math.min(4, scale));
  const svgBlob = new Blob([svgXml], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load serialized SVG image.'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.scale(dpr, dpr);
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Failed to encode PNG blob.'))), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
