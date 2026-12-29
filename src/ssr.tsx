import {isValidElement, type ReactNode} from 'react';
import {
  createPartMap, domainCatalog, loadDomains, preloadFigure,
  type Domain,
} from './core.js';
import {
  resolveToneHex, themePalettes, toneColors,
  type ConnectorTone, type FigurePart, type FigureTheme, type ScientificFigureSpec,
} from './parts.js';
import {position, scene} from './scene.js';
import {font, typeset} from './text.js';
import {Caption, offsetPolyline, RegionChrome, route} from './Figure.js';
import {layoutLegendRows} from './export.js';

const PRESERVE_CAMEL_ATTRS = new Set([
  'viewBox', 'preserveAspectRatio', 'markerUnits', 'markerWidth', 'markerHeight',
  'refX', 'refY', 'patternUnits', 'gradientUnits', 'gradientTransform', 'spreadMethod',
  'clipPathUnits', 'maskUnits', 'filterUnits', 'primitiveUnits', 'stdDeviation',
  'baseFrequency', 'numOctaves', 'surfaceScale', 'specularConstant', 'specularExponent',
  'limitingConeAngle', 'tableValues', ' targetX', 'targetY', 'kernelMatrix',
]);

function toSvgAttrName(prop: string): string {
  if (prop === 'className') return 'class';
  if (PRESERVE_CAMEL_ATTRS.has(prop) || prop.startsWith('data-') || prop.startsWith('aria-')) return prop;
  return prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveVars(str: string, theme: FigureTheme, insideDarkGlyph: boolean): string {
  const pal = insideDarkGlyph
    ? themePalettes.textbook
    : (themePalettes[theme] ?? themePalettes.textbook);
  return str.replace(/var\(--sci-([a-z]+),\s*([^)]+)\)/g, (_m, name: string, fallback: string) => {
    return (pal as Record<string, string>)[name] ?? fallback.trim();
  });
}

function renderJsxToSvgXml(node: ReactNode, theme: FigureTheme, insideDarkGlyph = false): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return escapeXml(String(node));
  if (Array.isArray(node)) return node.map(n => renderJsxToSvgXml(n, theme, insideDarkGlyph)).join('');
  if (!isValidElement(node)) return '';

  const {type, props} = node as {type: any; props: Record<string, any>};
  if (typeof type === 'symbol') {
    // React.Fragment
    return renderJsxToSvgXml(props?.children, theme, insideDarkGlyph);
  }
  if (typeof type === 'function') {
    return renderJsxToSvgXml(type(props), theme, insideDarkGlyph);
  }
  if (typeof type !== 'string') return '';

  const nextDarkGlyph = insideDarkGlyph || (typeof props.filter === 'string' && props.filter.includes('dark-glyph'));
  const attrs: string[] = [];
  for (const [key, val] of Object.entries(props ?? {})) {
    if (key === 'children' || key === 'key' || key === 'ref' || key === 'style' || val === undefined || val === null || val === false) {
      continue;
    }
    const attrName = toSvgAttrName(key);
    const attrVal = resolveVars(String(val === true ? '' : val), theme, nextDarkGlyph);
    attrs.push(`${attrName}="${escapeXml(attrVal)}"`);
  }

  const inner = renderJsxToSvgXml(props?.children, theme, nextDarkGlyph);
  const open = attrs.length ? `<${type} ${attrs.join(' ')}` : `<${type}`;
  return inner ? `${open}>${inner}</${type}>` : `${open}/>`;
}

export interface RenderFigureSvgOptions {
  domains?: readonly Domain[];
  parts?: readonly FigurePart[];
  width?: number;
  theme?: FigureTheme;
  background?: string;
  includeChrome?: boolean;
}

/**
 * Synchronously render a `ScientificFigureSpec` with loaded `FigurePart`s into a standalone
 * publication-ready UTF-8 SVG document (zero `react-dom` or browser DOM required).
 * Call `await preloadFigure(spec)` beforehand if the spec contains SMILES `Molecule` parts,
 * or use the async `renderFigureToSvg(spec, options)` wrapper.
 */
export function renderFigureToSvgSync(
  spec: ScientificFigureSpec,
  parts: readonly FigurePart[] | Map<string, FigurePart>,
  options: Omit<RenderFigureSvgOptions, 'domains' | 'parts'> = {},
): string {
  const partMap = parts instanceof Map ? parts : createPartMap(parts);
  const direction = spec.direction ?? 'auto';
  const theme: FigureTheme = options.theme ?? spec.theme ?? 'textbook';
  const pal = themePalettes[theme] ?? themePalettes.textbook;
  const isDark = theme === 'dark';
  const isMono = theme === 'monochrome';
  const includeChrome = options.includeChrome ?? true;
  const resolvedBg = options.background !== undefined ? options.background : pal.bg;

  const targetWidth = options.width ?? 880;
  const data = scene(Array.isArray(spec.items) ? spec.items : [], partMap, {direction, theme, width: targetWidth});
  if (!data.nodes.length) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60" width="240" height="60"/>';
  }
  const layout = position(data, direction, targetWidth);
  const nodes = layout.renderedNodes ?? data.nodes;
  const {edges, regions, keys} = data;
  const usedTones = [...new Set(edges.map(e => e.tone))] as ConnectorTone[];
  const prefix = 'sci-ssr';

  const titleText = includeChrome ? (spec.title ?? '').trim() : '';
  const titleFontSize = targetWidth < 480 ? 14.5 : 16;
  const titleBlock = titleText ? typeset(titleText, Math.max(200, layout.width - 28), titleFontSize) : null;
  const topPad = titleBlock && titleBlock.height > 0 ? titleBlock.height + 20 : 0;
  const resolvedLegend = includeChrome
    ? keys.map(k => ({
        label: k.label,
        color: toneColors[k.color as ConnectorTone] ? resolveToneHex(k.color, theme) : k.color,
      }))
    : [];
  const legendLayout = layoutLegendRows(resolvedLegend, layout.width);
  const totalW = layout.width;
  const totalH = layout.height + topPad + legendLayout.totalHeight;

  const accessible = [
    spec.title,
    ...regions.map(r => r.caption.lines.join('')),
    ...nodes.map(n => n.label),
  ].filter(Boolean).join(' · ');

  const tree = <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label={accessible}
    viewBox={`0 0 ${totalW} ${totalH}`} width={totalW} height={totalH} fontFamily={font}>
    {resolvedBg && <rect x={0} y={0} width={totalW} height={totalH} fill={resolvedBg}/>}
    <title>{accessible}</title>
    <defs>
      {isDark && <filter id={`${prefix}-dark-glyph`} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0"/>
        <feColorMatrix type="hueRotate" values="180"/>
        <feColorMatrix type="matrix" values="0.88 0 0 0 0.09  0 0.86 0 0 0.13  0 0 0.82 0 0.20  0 0 0 1 0"/>
      </filter>}
      {isMono && <filter id={`${prefix}-mono-glyph`} colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0"/>
      </filter>}
      {usedTones.map(tone => {
        const color = resolveToneHex(tone, theme);
        return <g key={tone}>
          <marker id={`${prefix}-arrow-${tone}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={8} markerHeight={8}
            markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M0 0L10 5 0 10 2 5Z" fill={color}/>
          </marker>
          <marker id={`${prefix}-stop-${tone}`} viewBox="0 0 10 14" refX={8} refY={7} markerWidth={9} markerHeight={13}
            markerUnits="userSpaceOnUse" orient="auto">
            <path d="M8 0V14" stroke={color} strokeWidth={2.4}/>
          </marker>
          <marker id={`${prefix}-harpoon-${tone}`} viewBox="0 0 10 10" refX={9} refY={5.4} markerWidth={8.5} markerHeight={8.5}
            markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 5.6H10L2.2 0.6L3.6 5.6Z" fill={color}/>
          </marker>
        </g>;
      })}
    </defs>
    {titleBlock && titleBlock.lines.length > 0 && <text x={16} y={12} fill={pal.ink} fontSize={titleBlock.size} fontWeight={700}>
      {titleBlock.lines.map((ln, idx) =>
        <tspan key={idx} x={16} y={12 + idx * titleBlock.advance + titleBlock.size}>{ln}</tspan>)}
    </text>}
    <g transform={topPad > 0 ? `translate(0 ${topPad})` : undefined}>
      {regions.map(({tone, shape, depth}, i) => {
        const {x, y, width: w, height: h} = layout.regions[i];
        const color = resolveToneHex(tone, theme);
        return <RegionChrome key={'rc' + i} x={x} y={y} w={w} h={h} color={color} shape={shape} depth={depth} dark={isDark}/>;
      })}
      {edges.map(({kind, tone}, i) => {
        const {points} = layout.edges[i];
        const color = resolveToneHex(tone, theme);
        if (kind === 'equilibrium') {
          const upper = offsetPolyline(points, -2.3);
          const lower = offsetPolyline(points, 2.3).slice().reverse();
          return <g key={'e' + i}>
            <path d={route(upper)} fill="none" stroke={color} strokeWidth={1.65}
              strokeLinejoin="round" markerEnd={`url(#${prefix}-harpoon-${tone})`}/>
            <path d={route(lower)} fill="none" stroke={color} strokeWidth={1.65}
              strokeLinejoin="round" markerEnd={`url(#${prefix}-harpoon-${tone})`}/>
          </g>;
        }
        return <path key={'e' + i} d={route(points)} fill="none" stroke={color} strokeWidth={theme === 'journal' ? 1.65 : 1.8}
          strokeLinejoin="round" strokeDasharray={kind === 'dashed' ? '5 3.5' : undefined}
          markerStart={kind === 'both' ? `url(#${prefix}-arrow-${tone})` : undefined}
          markerEnd={kind === 'line' ? undefined : `url(#${prefix}-${kind === 'inhibit' ? 'stop' : 'arrow'}-${tone})`}/>;
      })}
      {regions.map(({caption, tone, shape}, i) => {
        if (!caption.height) return null;
        const {x, y, height: h} = layout.regions[i];
        const color = resolveToneHex(tone, theme);
        const captionOffsetY = shape === 'cell' ? 12 : shape === 'nucleus' ? 10 : 6;
        return <Caption key={'rh' + i} x={x} y={y - h / 2 + captionOffsetY} block={caption} color={color} halo={pal.bg}/>;
      })}
      {edges.map(({caption, subCaption, tone, width: w, height: h}, i) => {
        if (!caption.height && !subCaption.height) return null;
        const {x, y} = layout.edges[i];
        const color = resolveToneHex(tone, theme);
        const totalTextH = caption.height + (caption.height && subCaption.height ? 3 : 0) + subCaption.height;
        const startY = y - totalTextH / 2;
        return <g key={'l' + i}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5}
            fill={pal.pillBg} fillOpacity={0.92}
            stroke={isDark ? pal.border : undefined} strokeOpacity={isDark ? 0.5 : undefined} strokeWidth={isDark ? 0.8 : undefined}/>
          {caption.height > 0 && <Caption x={x} y={startY} block={caption} color={color}/>}
          {subCaption.height > 0 && <Caption x={x} y={startY + caption.height + (caption.height ? 3 : 0)} block={subCaption} color={pal.slate}/>}
        </g>;
      })}
      {nodes.map(({key, art, artScale, scaledW, scaledH, caption, padBox, gap}, i) => {
        const box = layout.nodes[i];
        const inset = box.topInset ?? 0;
        const top = box.y - box.height / 2 + inset + padBox / 2;
        const glyphFilter = isDark
          ? `url(#${prefix}-dark-glyph)`
          : isMono
            ? `url(#${prefix}-mono-glyph)`
            : undefined;
        return <g key={key}>
          <g transform={`translate(${box.x - scaledW / 2} ${top})${artScale !== 1 ? ` scale(${artScale})` : ''}`} filter={glyphFilter}>
            {art.content}
          </g>
          <Caption x={box.x} y={top + scaledH + gap} block={caption} color={pal.ink} halo={pal.bg}/>
        </g>;
      })}
    </g>
    {legendLayout.rows.length > 0 && <g>
      {legendLayout.rows.map((row, rIdx) => {
        const rowY = topPad + layout.height + 6 + rIdx * 22 + 12;
        return row.map((item, cIdx) => <g key={`${rIdx}:${cIdx}`}>
          <circle cx={item.x + 5} cy={rowY - 4} r={5} fill={item.color}/>
          <text x={item.x + 15} y={rowY} fill={pal.ink} fontSize={13} fontWeight={500}>{item.label}</text>
        </g>);
      })}
    </g>}
  </svg>;

  return '<?xml version="1.0" encoding="UTF-8"?>\n' + renderJsxToSvgXml(tree, theme, false).replace(/<g>(\s*<marker)/g, '$1').replace(/<\/marker>\s*<\/g>/g, '</marker>');
}

/**
 * Headless async renderer: loads requested domains, pre-warms any OpenChemLib SMILES molecules,
 * and returns a complete standalone UTF-8 SVG document string in Node.js, Edge, or Browser.
 */
export async function renderFigureToSvg(
  spec: ScientificFigureSpec,
  options: RenderFigureSvgOptions = {},
): Promise<string> {
  const selected = options.domains ?? (Object.keys(domainCatalog) as Domain[]);
  const [loaded] = await Promise.all([
    loadDomains(selected),
    preloadFigure(spec),
  ]);
  const allParts = [...loaded, ...(options.parts ?? [])];
  return renderFigureToSvgSync(spec, allParts, options);
}
