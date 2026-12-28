import {Fragment, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties} from 'react';
import {
  ink, toneColors,
  type CompartmentShape, type ConnectorTone, type Direction, type FigurePart, type SceneNode,
} from './parts.js';
import {position, scene} from './scene.js';
import {font, typeset} from './text.js';

function Caption({block, x, y, color = ink}: {
  block: ReturnType<typeof typeset>; x: number; y: number; color?: string;
}) {
  if (!block.lines.length) return null;
  return <text textAnchor="middle" fill={color} fontSize={block.size} fontWeight={600}>
    {block.lines.map((line, i) => <tspan key={i} x={x} y={y + i * block.advance + block.size}>{line}</tspan>)}
  </text>;
}

function RegionChrome({x, y, w, h, color, shape, depth}: {
  x: number; y: number; w: number; h: number; color: string; shape: CompartmentShape; depth: number;
}) {
  const left = x - w / 2, top = y - h / 2;
  if (shape === 'cell') {
    const rx = Math.min(68, Math.min(w, h) * 0.24);
    const innerRx = Math.max(12, rx - 5);
    return <>
      <rect x={left} y={top} width={w} height={h} rx={rx}
        fill={color} fillOpacity={0.075} stroke={color} strokeOpacity={0.72} strokeWidth={2.5}/>
      <rect x={left + 5} y={top + 5} width={Math.max(0, w - 10)} height={Math.max(0, h - 10)} rx={innerRx}
        fill="none" stroke={color} strokeOpacity={0.38} strokeWidth={1.3}/>
    </>;
  }
  if (shape === 'nucleus' || shape === 'vesicle') {
    const rx = Math.min(w / 2, h / 2, Math.max(38, Math.min(w, h) * (shape === 'nucleus' ? 0.42 : 0.46)));
    return <rect x={left} y={top} width={w} height={h} rx={rx}
      fill={color} fillOpacity={shape === 'nucleus' ? 0.11 : 0.08}
      stroke={color} strokeOpacity={0.68} strokeWidth={1.8}
      strokeDasharray={shape === 'nucleus' ? '6 4' : '4 3'}/>;
  }
  return <rect x={left} y={top} width={w} height={h} rx={depth > 0 ? 14 : 18}
    fill={color} fillOpacity={depth > 0 ? 0.08 : 0.055} stroke={color} strokeOpacity={0.42} strokeWidth={1.5}/>;
}

type Point = {x: number; y: number};
function route(points: Point[]) {
  if (!points.length) return '';
  // Smooth bends locally without shortcutting routes through other objects.
  let path = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const toward = (other: Point) => {
      const dx = other.x - p.x, dy = other.y - p.y;
      const dist = Math.hypot(dx, dy);
      const k = dist > 0 ? Math.min(.45, 10 / dist) : 0;
      return `${p.x + k * dx} ${p.y + k * dy}`;
    };
    path += `L${toward(points[i - 1])}Q${p.x} ${p.y} ${toward(points[i + 1])}`;
  }
  const last = points[points.length - 1];
  return path + `L${last.x} ${last.y}`;
}

type SheetProps = {
  elements: SceneNode[];
  parts: Map<string, FigurePart>;
  direction: Direction;
  title?: string;
};

const sheetStyle: CSSProperties = {
  width: '100%', minWidth: 0, maxWidth: '100%', margin: 0,
  background: 'var(--sci-bg, white)', color: ink, fontFamily: font, colorScheme: 'light',
};

export function Figure({elements, parts, direction, title}: SheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const id = 'sci-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    const resize = () => {
      if (container.clientWidth) setWidth(container.clientWidth);
    };
    resize();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  const data = useMemo(() => scene(elements, parts), [elements, parts]);
  const layout = useMemo(() => data.nodes.length ? position(data, direction, width) : null, [data, direction, width]);
  const {nodes, edges, regions, keys} = data;
  const usedTones = useMemo(() => [...new Set(edges.map(e => e.tone))] as ConnectorTone[], [edges]);
  const accessible = [
    title, ...regions.map(r => r.caption.lines.join('')), ...nodes.map(n => n.label),
    ...edges.map(e => [nodes[e.from].label, e.caption.lines.join(' '), nodes[e.to].label].filter(Boolean).join(' → ')),
  ].filter(Boolean).join(' · ');
  return <figure style={sheetStyle}>
    {title && <figcaption style={{padding: '12px 12px 2px', fontSize: 16, fontWeight: 650,
      lineHeight: 1.4, overflowWrap: 'anywhere'}}>{title}</figcaption>}
    <div ref={ref} style={{width: '100%', overflowX: 'auto'}}>
      {layout && <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label={accessible}
        viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} height={layout.height}
        style={{display: 'block', margin: 'auto', width: '100%', maxWidth: layout.width, height: 'auto', fontFamily: font}}>
        <title>{accessible}</title>
        <defs>
          {usedTones.map(tone => {
            const color = toneColors[tone];
            return <Fragment key={tone}>
              <marker id={`${id}-arrow-${tone}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={8} markerHeight={8}
                markerUnits="userSpaceOnUse" orient="auto-start-reverse">
                <path d="M0 0L10 5 0 10 2 5Z" fill={color}/>
              </marker>
              <marker id={`${id}-stop-${tone}`} viewBox="0 0 10 14" refX={8} refY={7} markerWidth={9} markerHeight={13}
                markerUnits="userSpaceOnUse" orient="auto">
                <path d="M8 0V14" stroke={color} strokeWidth={2.4}/>
              </marker>
            </Fragment>;
          })}
        </defs>
        {regions.map(({caption, tone, shape, depth}, i) => {
          const {x, y, width: w, height: h} = layout.regions[i];
          const color = toneColors[tone];
          const captionOffsetY = shape === 'cell' ? 12 : shape === 'nucleus' ? 10 : 6;
          return <g key={i}>
            <RegionChrome x={x} y={y} w={w} h={h} color={color} shape={shape} depth={depth}/>
            <Caption x={x} y={y - h / 2 + captionOffsetY} block={caption} color={color}/>
          </g>;
        })}
        {edges.map(({kind, tone}, i) => {
          const {points} = layout.edges[i];
          const color = toneColors[tone];
          return <path key={i} d={route(points)} fill="none" stroke={color} strokeWidth={1.8}
            strokeLinejoin="round" strokeDasharray={kind === 'dashed' ? '5 3.5' : undefined}
            markerStart={kind === 'both' ? `url(#${id}-arrow-${tone})` : undefined}
            markerEnd={kind === 'line' ? undefined : `url(#${id}-${kind === 'inhibit' ? 'stop' : 'arrow'}-${tone})`}/>;
        })}
        {edges.map(({caption, tone, width: w, height: h}, i) => {
          if (!caption.height) return null;
          const {x, y} = layout.edges[i];
          return <g key={i}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill="white" fillOpacity={0.92}/>
            <Caption x={x} y={y - caption.height / 2} block={caption} color={toneColors[tone]}/>
          </g>;
        })}
        {nodes.map(({key, art, artScale, scaledW, scaledH, caption, padBox, gap}, i) => {
          const box = layout.nodes[i];
          const inset = box.topInset ?? 0;
          const top = box.y - box.height / 2 + inset + padBox / 2;
          return <g key={key}>
            <g transform={`translate(${box.x - scaledW / 2} ${top})${artScale !== 1 ? ` scale(${artScale})` : ''}`}>
              {art.content}
            </g>
            <Caption x={box.x} y={top + scaledH + gap} block={caption}/>
          </g>;
        })}
      </svg>}
    </div>
    {keys.length > 0 && <div style={{display: 'flex', flexWrap: 'wrap', gap: '6px 20px', padding: '8px 12px 12px'}}>
      {keys.map(({label, color}, i) => {
        const resolved = toneColors[color as ConnectorTone] ?? color;
        return <span key={i} style={{fontSize: 13.5, overflowWrap: 'anywhere'}}>
          <span style={{display: 'inline-block', width: 10, height: 10, marginInlineEnd: 6, borderRadius: 5, backgroundColor: resolved}}/>
          {label}
        </span>;
      })}
    </div>}
  </figure>;
}
