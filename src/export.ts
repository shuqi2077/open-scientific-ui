const DEFAULT_BG = '#ffffff';

/**
 * Serialize a rendered ScientificFigure SVG element into a standalone UTF-8 SVG document
 * with explicit XML namespace and solid background so it renders cleanly in slides and editors.
 */
export function serializeFigureSvg(svg: SVGSVGElement, background = DEFAULT_BG): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const vb = clone.getAttribute('viewBox')?.trim().split(/\s+/).map(Number);
  const w = vb && vb.length === 4 && Number.isFinite(vb[2]) ? vb[2] : Number(clone.getAttribute('width')) || 0;
  const h = vb && vb.length === 4 && Number.isFinite(vb[3]) ? vb[3] : Number(clone.getAttribute('height')) || 0;
  if (background && w > 0 && h > 0 && typeof document !== 'undefined') {
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', String(vb?.[0] ?? 0));
    bg.setAttribute('y', String(vb?.[1] ?? 0));
    bg.setAttribute('width', String(w));
    bg.setAttribute('height', String(h));
    bg.setAttribute('fill', background);
    clone.insertBefore(bg, clone.firstChild);
  }
  const xml = new XMLSerializer().serializeToString(clone);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
}

/** Create an image/svg+xml Blob for a rendered ScientificFigure SVG element. */
export function exportFigureSvg(svg: SVGSVGElement, background = DEFAULT_BG): Blob {
  return new Blob([serializeFigureSvg(svg, background)], {type: 'image/svg+xml;charset=utf-8'});
}

/** Rasterize a rendered ScientificFigure SVG element to a high-DPI PNG Blob. */
export async function exportFigurePng(
  svg: SVGSVGElement,
  scale = 2,
  background = DEFAULT_BG,
): Promise<Blob> {
  if (typeof document === 'undefined') {
    throw new Error('exportFigurePng requires a browser DOM environment.');
  }
  const vb = svg.getAttribute('viewBox')?.trim().split(/\s+/).map(Number);
  const width = vb && vb.length === 4 && Number.isFinite(vb[2]) ? vb[2] : Number(svg.getAttribute('width')) || 720;
  const height = vb && vb.length === 4 && Number.isFinite(vb[3]) ? vb[3] : Number(svg.getAttribute('height')) || 400;
  const dpr = Math.max(1, Math.min(4, scale));
  const svgBlob = exportFigureSvg(svg, background);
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
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Failed to encode PNG blob.')), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
