import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, } from 'react';
import { ink, resolveToneHex, themePalettes, toneColors, } from './parts.js';
import { position, scene } from './scene.js';
import { font } from './text.js';
import { exportFigurePng, exportFigureSvg } from './export.js';
export function Caption({ block, x, y, color = ink, halo }) {
    if (!block.lines.length)
        return null;
    return _jsx("text", { textAnchor: "middle", fill: color, fontSize: block.size, fontWeight: 600, paintOrder: halo ? 'stroke' : undefined, stroke: halo, strokeWidth: halo ? 4 : undefined, strokeLinejoin: halo ? 'round' : undefined, children: block.richLines.map((spans, i) => {
            const baseY = y + i * block.advance + block.size;
            if (spans.length <= 1 && !spans[0]?.script) {
                return _jsx("tspan", { x: x, y: baseY, children: block.lines[i] }, i);
            }
            let prevOff = 0;
            return spans.map((sp, sIdx) => {
                const off = sp.script === 'sub'
                    ? Math.round(block.size * 0.28 * 10) / 10
                    : sp.script === 'sup'
                        ? -Math.round(block.size * 0.34 * 10) / 10
                        : 0;
                const subFont = sp.script ? Math.round(block.size * 0.74 * 10) / 10 : undefined;
                if (sIdx === 0) {
                    prevOff = off;
                    return _jsx("tspan", { x: x, y: baseY + off, fontSize: subFont, children: sp.text }, `${i}:0`);
                }
                const delta = Math.round((off - prevOff) * 10) / 10;
                prevOff = off;
                return _jsx("tspan", { dy: delta || undefined, fontSize: subFont, children: sp.text }, `${i}:${sIdx}`);
            });
        }) });
}
export function RegionChrome({ x, y, w, h, color, shape, depth, dark = false }) {
    const left = x - w / 2, top = y - h / 2;
    const alphaBoost = dark ? 1.55 : 1;
    if (shape === 'cell') {
        const rx = Math.min(68, Math.min(w, h) * 0.24);
        const innerRx = Math.max(12, rx - 5);
        return _jsxs(_Fragment, { children: [_jsx("rect", { x: left, y: top, width: w, height: h, rx: rx, fill: color, fillOpacity: 0.075 * alphaBoost, stroke: color, strokeOpacity: 0.76, strokeWidth: 2.5 }), _jsx("rect", { x: left + 5, y: top + 5, width: Math.max(0, w - 10), height: Math.max(0, h - 10), rx: innerRx, fill: "none", stroke: color, strokeOpacity: 0.42, strokeWidth: 1.3 })] });
    }
    if (shape === 'nucleus' || shape === 'vesicle') {
        const rx = Math.min(w / 2, h / 2, Math.max(38, Math.min(w, h) * (shape === 'nucleus' ? 0.42 : 0.46)));
        return _jsx("rect", { x: left, y: top, width: w, height: h, rx: rx, fill: color, fillOpacity: (shape === 'nucleus' ? 0.11 : 0.08) * alphaBoost, stroke: color, strokeOpacity: 0.72, strokeWidth: 1.8, strokeDasharray: shape === 'nucleus' ? '6 4' : '4 3' });
    }
    return _jsx("rect", { x: left, y: top, width: w, height: h, rx: depth > 0 ? 14 : 18, fill: color, fillOpacity: (depth > 0 ? 0.08 : 0.055) * alphaBoost, stroke: color, strokeOpacity: 0.46, strokeWidth: 1.5 });
}
export function route(points) {
    if (!points.length)
        return '';
    let path = `M${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length - 1; i++) {
        const p = points[i];
        const toward = (other) => {
            const dx = other.x - p.x, dy = other.y - p.y;
            const dist = Math.hypot(dx, dy);
            const k = dist > 0 ? Math.min(0.45, 10 / dist) : 0;
            return `${p.x + k * dx} ${p.y + k * dy}`;
        };
        path += `L${toward(points[i - 1])}Q${p.x} ${p.y} ${toward(points[i + 1])}`;
    }
    const last = points[points.length - 1];
    return path + `L${last.x} ${last.y}`;
}
export function offsetPolyline(points, offset) {
    if (points.length < 2)
        return points;
    return points.map((p, i) => {
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(points.length - 1, i + 1)];
        const dx = next.x - prev.x, dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        return { x: Number((p.x + nx * offset).toFixed(2)), y: Number((p.y + ny * offset).toFixed(2)) };
    });
}
function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}
function triggerDownload(blob, filename) {
    if (typeof document === 'undefined')
        return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function slugifyTitle(title) {
    const clean = (title ?? 'scientific-figure')
        .trim()
        .replace(/[\\/:*?"<>|]+/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 48);
    return clean || 'scientific-figure';
}
export function Figure({ elements, parts, direction, title, theme = 'textbook', streaming = false }) {
    const ref = useRef(null);
    const inlineSvgRef = useRef(null);
    const [width, setWidth] = useState(720);
    const [expanded, setExpanded] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const pointers = useRef(new Map());
    const gesture = useRef(null);
    const id = 'sci-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const pal = themePalettes[theme] ?? themePalettes.textbook;
    const isDark = theme === 'dark';
    const isMono = theme === 'monochrome';
    useLayoutEffect(() => {
        const container = ref.current;
        if (!container)
            return;
        const resize = () => {
            if (container.clientWidth)
                setWidth(container.clientWidth);
        };
        resize();
        if (typeof ResizeObserver === 'undefined')
            return;
        const observer = new ResizeObserver(resize);
        observer.observe(container);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        if (!expanded)
            return;
        const onKey = (e) => {
            if (e.key === 'Escape')
                setExpanded(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [expanded]);
    const data = useMemo(() => scene(elements, parts, { direction, theme, streaming }), [elements, parts, direction, theme, streaming]);
    const layout = useMemo(() => data.nodes.length ? position(data, direction, width) : null, [data, direction, width]);
    const { nodes, edges, regions, keys } = data;
    const usedTones = useMemo(() => [...new Set(edges.map(e => e.tone))], [edges]);
    const accessible = [
        title, ...regions.map(r => r.caption.lines.join('')), ...nodes.map(n => n.label),
        ...edges.map(e => [nodes[e.from].label, e.caption.lines.join(' '), nodes[e.to].label].filter(Boolean).join(' → ')),
    ].filter(Boolean).join(' · ');
    const serializedLegend = useMemo(() => (keys.length ? JSON.stringify(keys.map(k => ({ label: k.label, color: resolveToneHex(k.color, theme) }))) : ''), [keys, theme]);
    // Inside dark-mode glyphs, keep base light-mode colors so the SVG dark-invert + hueRotate(180) filter
    // produces crisp high-contrast dark vector surfaces without white-on-white text collisions.
    const glyphCssVars = isDark
        ? {
            '--sci-ink': themePalettes.textbook.ink,
            '--sci-slate': themePalettes.textbook.slate,
            '--sci-teal': themePalettes.textbook.teal,
            '--sci-blue': themePalettes.textbook.blue,
            '--sci-violet': themePalettes.textbook.violet,
            '--sci-coral': themePalettes.textbook.coral,
            '--sci-gold': themePalettes.textbook.gold,
        }
        : undefined;
    const sheetVars = {
        '--sci-bg': pal.bg,
        '--sci-ink': pal.ink,
        '--sci-slate': pal.slate,
        '--sci-teal': pal.teal,
        '--sci-blue': pal.blue,
        '--sci-violet': pal.violet,
        '--sci-coral': pal.coral,
        '--sci-gold': pal.gold,
    };
    const sheetStyle = {
        ...sheetVars,
        position: 'relative',
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        margin: 0,
        background: pal.bg,
        color: pal.ink,
        fontFamily: font,
        colorScheme: isDark ? 'dark' : 'light',
    };
    const iconBtnStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 30,
        height: 30,
        padding: '0 8px',
        borderRadius: 8,
        overflow: 'hidden',
        border: `1px solid ${pal.border}`,
        background: isDark ? 'rgba(30,41,59,0.92)' : 'rgba(255,255,255,0.92)',
        color: pal.ink,
        cursor: 'pointer',
        fontSize: 12.5,
        fontWeight: 600,
        lineHeight: 1,
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none',
    };
    const openModal = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        setExpanded(true);
    };
    const onDownloadSvg = () => {
        if (!inlineSvgRef.current)
            return;
        const blob = exportFigureSvg(inlineSvgRef.current, pal.bg);
        triggerDownload(blob, `${slugifyTitle(title)}.svg`);
    };
    const onDownloadPng = async () => {
        if (!inlineSvgRef.current)
            return;
        const blob = await exportFigurePng(inlineSvgRef.current, 2, pal.bg);
        triggerDownload(blob, `${slugifyTitle(title)}.png`);
    };
    const renderSvg = (suffix, svgStyle, attachRef = false) => {
        if (!layout)
            return null;
        const prefix = id + suffix;
        return _jsxs("svg", { ref: attachRef ? inlineSvgRef : undefined, xmlns: "http://www.w3.org/2000/svg", role: "img", "aria-label": accessible, "data-sci-title": title ?? '', "data-sci-theme": theme, "data-sci-legend": serializedLegend || undefined, viewBox: `0 0 ${layout.width} ${layout.height}`, width: layout.width, height: layout.height, style: svgStyle, children: [_jsx("title", { children: accessible }), _jsxs("defs", { children: [isDark && _jsxs("filter", { id: `${prefix}-dark-glyph`, colorInterpolationFilters: "sRGB", children: [_jsx("feColorMatrix", { type: "matrix", values: "-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0" }), _jsx("feColorMatrix", { type: "hueRotate", values: "180" }), _jsx("feColorMatrix", { type: "matrix", values: "0.88 0 0 0 0.09  0 0.86 0 0 0.13  0 0 0.82 0 0.20  0 0 0 1 0" })] }), isMono && _jsx("filter", { id: `${prefix}-mono-glyph`, colorInterpolationFilters: "sRGB", children: _jsx("feColorMatrix", { type: "saturate", values: "0" }) }), usedTones.map(tone => {
                            const color = resolveToneHex(tone, theme);
                            return _jsxs(Fragment, { children: [_jsx("marker", { id: `${prefix}-arrow-${tone}`, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: "userSpaceOnUse", orient: "auto-start-reverse", children: _jsx("path", { d: "M0 0L10 5 0 10 2 5Z", fill: color }) }), _jsx("marker", { id: `${prefix}-stop-${tone}`, viewBox: "0 0 10 14", refX: 8, refY: 7, markerWidth: 9, markerHeight: 13, markerUnits: "userSpaceOnUse", orient: "auto", children: _jsx("path", { d: "M8 0V14", stroke: color, strokeWidth: 2.4 }) }), _jsx("marker", { id: `${prefix}-harpoon-${tone}`, viewBox: "0 0 10 10", refX: 9, refY: 5.4, markerWidth: 8.5, markerHeight: 8.5, markerUnits: "userSpaceOnUse", orient: "auto", children: _jsx("path", { d: "M0 5.6H10L2.2 0.6L3.6 5.6Z", fill: color }) })] }, tone);
                        })] }), regions.map(({ tone, shape, depth }, i) => {
                    const { x, y, width: w, height: h } = layout.regions[i];
                    const color = resolveToneHex(tone, theme);
                    return _jsx(RegionChrome, { x: x, y: y, w: w, h: h, color: color, shape: shape, depth: depth, dark: isDark }, 'rc-' + i);
                }), edges.map(({ kind, tone }, i) => {
                    const { points } = layout.edges[i];
                    const color = resolveToneHex(tone, theme);
                    if (kind === 'equilibrium') {
                        const upper = offsetPolyline(points, -2.3);
                        const lower = offsetPolyline(points, 2.3).slice().reverse();
                        return _jsxs("g", { children: [_jsx("path", { d: route(upper), fill: "none", stroke: color, strokeWidth: 1.65, strokeLinejoin: "round", markerEnd: `url(#${prefix}-harpoon-${tone})` }), _jsx("path", { d: route(lower), fill: "none", stroke: color, strokeWidth: 1.65, strokeLinejoin: "round", markerEnd: `url(#${prefix}-harpoon-${tone})` })] }, i);
                    }
                    return _jsx("path", { d: route(points), fill: "none", stroke: color, strokeWidth: theme === 'journal' ? 1.65 : 1.8, strokeLinejoin: "round", strokeDasharray: kind === 'dashed' ? '5 3.5' : undefined, markerStart: kind === 'both' ? `url(#${prefix}-arrow-${tone})` : undefined, markerEnd: kind === 'line' ? undefined : `url(#${prefix}-${kind === 'inhibit' ? 'stop' : 'arrow'}-${tone})` }, i);
                }), regions.map(({ caption, tone, shape }, i) => {
                    if (!caption.height)
                        return null;
                    const { x, y, height: h } = layout.regions[i];
                    const color = resolveToneHex(tone, theme);
                    const captionOffsetY = shape === 'cell' ? 12 : shape === 'nucleus' ? 10 : 6;
                    return _jsx(Caption, { x: x, y: y - h / 2 + captionOffsetY, block: caption, color: color, halo: pal.bg }, 'rh-' + i);
                }), edges.map(({ caption, subCaption, tone, width: w, height: h }, i) => {
                    if (!caption.height && !subCaption.height)
                        return null;
                    const { x, y } = layout.edges[i];
                    const color = resolveToneHex(tone, theme);
                    const totalTextH = caption.height + (caption.height && subCaption.height ? 3 : 0) + subCaption.height;
                    const startY = y - totalTextH / 2;
                    return _jsxs("g", { children: [_jsx("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 5, fill: pal.pillBg, fillOpacity: 0.92, stroke: isDark ? pal.border : undefined, strokeOpacity: isDark ? 0.5 : undefined, strokeWidth: isDark ? 0.8 : undefined }), caption.height > 0 && _jsx(Caption, { x: x, y: startY, block: caption, color: color }), subCaption.height > 0 && _jsx(Caption, { x: x, y: startY + caption.height + (caption.height ? 3 : 0), block: subCaption, color: pal.slate })] }, i);
                }), nodes.map(({ key, art, artScale, scaledW, scaledH, caption, padBox, gap }, i) => {
                    const box = layout.nodes[i];
                    const inset = box.topInset ?? 0;
                    const top = box.y - box.height / 2 + inset + padBox / 2;
                    const glyphFilter = isDark
                        ? `url(#${prefix}-dark-glyph)`
                        : isMono
                            ? `url(#${prefix}-mono-glyph)`
                            : undefined;
                    return _jsxs("g", { children: [_jsx("g", { transform: `translate(${box.x - scaledW / 2} ${top})${artScale !== 1 ? ` scale(${artScale})` : ''}`, filter: glyphFilter, style: glyphCssVars, children: art.content }), _jsx(Caption, { x: box.x, y: top + scaledH + gap, block: caption, color: pal.ink })] }, key);
                })] });
    };
    const inlineSvgStyle = {
        display: 'block', margin: 'auto', width: '100%', maxWidth: layout?.width, height: 'auto', fontFamily: font,
    };
    const onPointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pts = [...pointers.current.values()];
        if (pts.length === 1) {
            gesture.current = { dist: 0, zoom, pan: { ...pan }, center: pts[0] };
        }
        else if (pts.length === 2) {
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
            const center = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
            gesture.current = { dist, zoom, pan: { ...pan }, center };
        }
    };
    const onPointerMove = (e) => {
        if (!pointers.current.has(e.pointerId) || !gesture.current)
            return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pts = [...pointers.current.values()];
        if (pts.length === 1) {
            setPan({
                x: gesture.current.pan.x + (pts[0].x - gesture.current.center.x),
                y: gesture.current.pan.y + (pts[0].y - gesture.current.center.y),
            });
        }
        else if (pts.length >= 2 && gesture.current.dist > 0) {
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
            const center = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
            setZoom(clamp(gesture.current.zoom * (dist / gesture.current.dist), 0.5, 4));
            setPan({
                x: gesture.current.pan.x + (center.x - gesture.current.center.x),
                y: gesture.current.pan.y + (center.y - gesture.current.center.y),
            });
        }
    };
    const onPointerUp = (e) => {
        pointers.current.delete(e.pointerId);
        const pts = [...pointers.current.values()];
        gesture.current = pts.length === 1 ? { dist: 0, zoom, pan: { ...pan }, center: pts[0] } : null;
    };
    const onWheel = (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.9;
        setZoom(z => clamp(Number((z * factor).toFixed(3)), 0.5, 4));
    };
    return _jsxs("figure", { style: sheetStyle, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, minHeight: 36, padding: title ? '10px 10px 2px 12px' : '6px 8px 0' }, children: [title
                        ? _jsx("figcaption", { style: { fontSize: width < 480 ? 14.5 : 16, fontWeight: 650, lineHeight: 1.4, overflowWrap: 'anywhere', flex: 1, minWidth: 0 }, children: title })
                        : _jsx("span", {}), layout && _jsx("button", { type: "button", onClick: openModal, "aria-label": "Expand figure", title: "Expand", style: { ...iconBtnStyle, width: 30, padding: 0, fontSize: 14, flexShrink: 0 }, children: "\u2922" })] }), _jsx("div", { ref: ref, onClick: layout && layout.width > width * 1.25 ? openModal : undefined, style: { width: '100%', overflow: 'hidden', cursor: layout && layout.width > width * 1.25 ? 'zoom-in' : undefined }, children: renderSvg('', inlineSvgStyle, true) }), keys.length > 0 && _jsx("div", { style: { display: 'flex', flexWrap: 'wrap', gap: '6px 16px', padding: '8px 12px 12px' }, children: keys.map(({ label, color }, i) => {
                    const resolved = toneColors[color] ? resolveToneHex(color, theme) : color;
                    return _jsxs("span", { style: { fontSize: width < 480 ? 12.5 : 13.5, overflowWrap: 'anywhere' }, children: [_jsx("span", { style: { display: 'inline-block', width: 10, height: 10, marginInlineEnd: 6, borderRadius: 5, backgroundColor: resolved } }), label] }, i);
                }) }), expanded && layout && _jsxs("div", { role: "dialog", "aria-modal": "true", "aria-label": title || 'Scientific figure', onClick: () => setExpanded(false), style: { position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.82)', backdropFilter: 'blur(4px)', display: 'flex', flexDirection: 'column' }, children: [_jsxs("div", { onClick: e => e.stopPropagation(), style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 50, padding: '10px 14px', background: isDark ? 'rgba(15,23,42,0.96)' : 'rgba(255,255,255,0.96)', borderBottom: `1px solid ${pal.border}` }, children: [_jsx("span", { style: { fontSize: 14, fontWeight: 650, color: pal.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, children: title || '' }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }, children: [_jsx("button", { type: "button", "aria-label": "Download SVG", style: iconBtnStyle, onClick: onDownloadSvg, children: "SVG" }), _jsx("button", { type: "button", "aria-label": "Download PNG", style: iconBtnStyle, onClick: onDownloadPng, children: "PNG" }), _jsx("button", { type: "button", "aria-label": "Zoom out", style: { ...iconBtnStyle, width: 30, padding: 0, fontSize: 14 }, onClick: () => setZoom(z => clamp(Number((z - 0.25).toFixed(2)), 0.5, 4)), children: "\u2212" }), _jsxs("button", { type: "button", "aria-label": "Reset zoom", style: { ...iconBtnStyle, minWidth: 50, fontSize: 12 }, onClick: () => { setZoom(1); setPan({ x: 0, y: 0 }); }, children: [Math.round(zoom * 100), "%"] }), _jsx("button", { type: "button", "aria-label": "Zoom in", style: { ...iconBtnStyle, width: 30, padding: 0, fontSize: 14 }, onClick: () => setZoom(z => clamp(Number((z + 0.25).toFixed(2)), 0.5, 4)), children: "+" }), _jsx("button", { type: "button", "aria-label": "Close", style: { ...iconBtnStyle, width: 30, padding: 0, fontSize: 15 }, onClick: () => setExpanded(false), children: "\u00D7" })] })] }), _jsx("div", { onClick: e => e.stopPropagation(), onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: onPointerUp, onWheel: onWheel, style: { flex: 1, overflow: 'hidden', touchAction: 'none', cursor: 'grab', display: 'flex', alignItems: 'center', justifyContent: 'center', background: pal.bg }, children: _jsx("div", { style: { transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center center', padding: 16 }, children: renderSvg('-modal', { display: 'block', maxWidth: '94vw', maxHeight: '84vh', width: layout.width, height: 'auto', fontFamily: font }) }) })] })] });
}
