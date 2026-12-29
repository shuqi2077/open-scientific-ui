import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet } from './parts.js';
const point = z.array(z.number()).length(2);
function axes(length) {
    return _jsx("g", { fill: "none", stroke: "#8194ad", strokeWidth: 1.4, children: _jsx("path", { d: `M${-length} 0H${length}l-6 -4m6 4-6 4M0 ${length}V${-length}l-4 6m4-6 4 6` }) });
}
function arrow(x, y, color) {
    const length = Math.hypot(x, y);
    if (length === 0)
        return _jsx("circle", { r: 3, fill: color });
    return _jsxs("g", { transform: `rotate(${-Math.atan2(y, x) * 180 / Math.PI})`, children: [_jsx("path", { d: `M0 0H${length}`, stroke: color, strokeWidth: 2.5 }), _jsx("path", { d: `M${length} 0l-9 -4.5v9Z`, fill: color })] });
}
const Geometry = defineFigurePart('Geometry', 'Polygon or open path from [x,y] vertices.', z.object({ label, vertices: z.array(point).min(2), names: z.array(z.string()).optional(), closed: z.boolean().optional() }), ({ vertices, names, closed = true }) => {
    const xs = vertices.map(p => p[0]), ys = vertices.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.max(...ys), bottom = Math.min(...ys);
    const spanX = right - left, spanY = top - bottom;
    const scaleX = spanX > 0 ? 148 / spanX : Infinity;
    const scaleY = spanY > 0 ? 112 / spanY : Infinity;
    const unit = Math.min(scaleX, scaleY);
    const k = Number.isFinite(unit) ? unit : 1;
    const xy = vertices.map(([x, y]) => [
        74 + (x - (left + right) / 2) * k,
        56 - (y - (bottom + top) / 2) * k,
    ]);
    const pad = Math.max(18, ...(names ?? []).map(s => s.length * 7 + 4));
    return glyph(148 + 2 * pad, 158, _jsxs("g", { transform: `translate(${pad} 23)`, children: [_jsx("path", { d: 'M' + xy.map(p => p.join(' ')).join('L') + (closed ? 'Z' : ''), fill: closed ? '#e5edff' : 'none', strokeWidth: 2, stroke: blue, strokeLinejoin: "round" }), xy.map(([x, y], i) => _jsxs("g", { transform: `translate(${x} ${y})`, children: [_jsx("circle", { r: 3.5, fill: blue }), _jsx("text", { y: y > 56 ? 17 : -8, textAnchor: "middle", fontWeight: 600, fontSize: 13, fill: ink, children: names?.[i] })] }, i))] }));
});
const Vector = defineFigurePart('Vector', 'Cartesian vector from the origin.', z.object({ label, x: z.number(), y: z.number() }), ({ x, y }) => {
    const k = 58 / (Math.max(Math.abs(x), Math.abs(y)) || 1);
    return glyph(148, 148, _jsxs("g", { transform: "translate(74 74)", children: [axes(70), _jsx("path", { d: `M${x * k} 0V${-y * k}H0`, stroke: teal, fill: "none", strokeDasharray: "4 3" }), arrow(x * k, y * k, teal)] }));
});
function formatTick(value) {
    return Number.isInteger(value) ? String(value) : String(Number(value.toPrecision(3)));
}
const CoordinateSystem = defineFigurePart('CoordinateSystem', 'Cartesian plot of [x,y] points with optional axis labels.', z.object({
    label,
    points: z.array(point),
    join: z.boolean().optional(),
    xLabel: z.string().optional(),
    yLabel: z.string().optional(),
}), ({ points, join, xLabel = 'x', yLabel = 'y' }) => {
    const maxAbs = Math.max(0, ...points.flat().map(Math.abs));
    const k = 74 / (maxAbs || 1);
    const xAxisText = xLabel.length > 8 ? xLabel.slice(0, 7) + '…' : xLabel;
    const yAxisText = yLabel.length > 8 ? yLabel.slice(0, 7) + '…' : yLabel;
    return glyph(204, 200, _jsxs("g", { transform: "translate(98 102)", children: [Array.from({ length: 9 }, (_, i) => _jsx("path", { stroke: "#e0e7f3", d: `M${20 * i - 80} -80v160M-80 ${20 * i - 80}h160` }, i)), axes(89), _jsx("text", { x: 93, y: 4, fontSize: 12, fontWeight: 600, fill: "#506583", children: xAxisText }), _jsx("text", { x: 8, y: -86, fontSize: 12, fontWeight: 600, fill: "#506583", children: yAxisText }), maxAbs > 0 && _jsxs(_Fragment, { children: [_jsx("text", { x: 74, y: 13, textAnchor: "middle", fontSize: 10, fill: "#6c7f99", children: formatTick(maxAbs) }), _jsx("text", { x: -6, y: -70, textAnchor: "end", fontSize: 10, fill: "#6c7f99", children: formatTick(maxAbs) })] }), join && _jsx("polyline", { points: points.map(([x, y]) => `${x * k},${-y * k}`).join(' '), stroke: violet, strokeWidth: 2, fill: "none" }), points.map(([x, y], i) => _jsx("circle", { cx: x * k, cy: -y * k, r: 3, fill: violet }, i))] }));
});
function sampleCurve(fn, xMin, xMax, yScale, steps = 48) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = xMin + (xMax - xMin) * t;
        const y = fn(x);
        if (!Number.isFinite(y))
            continue;
        const sx = (x / Math.max(Math.abs(xMin), Math.abs(xMax))) * 56;
        const sy = Math.max(-52, Math.min(52, -y * yScale));
        pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
}
const FunctionPlot = defineFigurePart('FunctionPlot', 'Canonical mathematical function curve or custom [x,y] points.', z.object({
    label,
    kind: z.enum([
        'linear', 'quadratic', 'cubic', 'exponential', 'logarithmic',
        'sine', 'cosine', 'sigmoid', 'relu', 'gaussian', 'step',
    ]).optional(),
    points: z.array(point).optional(),
    xLabel: z.string().optional(),
    yLabel: z.string().optional(),
}), ({ kind = 'quadratic', points, xLabel = 'x', yLabel = 'y' }) => {
    let polyline = '';
    if (points && points.length >= 2) {
        const xs = points.map(p => Math.abs(p[0])), ys = points.map(p => Math.abs(p[1]));
        const kx = 54 / (Math.max(...xs) || 1);
        const ky = 48 / (Math.max(...ys) || 1);
        polyline = points.map(([x, y]) => `${(x * kx).toFixed(1)},${(-y * ky).toFixed(1)}`).join(' ');
    }
    else {
        switch (kind) {
            case 'linear':
                polyline = sampleCurve(x => 0.75 * x + 0.15, -1, 1, 52);
                break;
            case 'cubic':
                polyline = sampleCurve(x => x * x * x, -1, 1, 50);
                break;
            case 'exponential':
                polyline = sampleCurve(x => Math.exp(1.6 * x) / 3.2 - 0.1, -1, 1, 34);
                break;
            case 'logarithmic':
                polyline = sampleCurve(x => Math.log(x) / 1.4, 0.08, 1.5, 22);
                break;
            case 'sine':
                polyline = sampleCurve(x => Math.sin(x * Math.PI * 2), -1, 1, 36);
                break;
            case 'cosine':
                polyline = sampleCurve(x => Math.cos(x * Math.PI * 2), -1, 1, 36);
                break;
            case 'sigmoid':
                polyline = sampleCurve(x => 1 / (1 + Math.exp(-5 * x)), -1, 1, 44);
                break;
            case 'relu':
                polyline = sampleCurve(x => Math.max(0, x), -1, 1, 48);
                break;
            case 'gaussian':
                polyline = sampleCurve(x => Math.exp(-4.5 * x * x), -1, 1, 46);
                break;
            case 'step':
                polyline = '-56,0 0,0 0,-42 56,-42';
                break;
            default:
                polyline = sampleCurve(x => x * x, -1, 1, 48);
                break;
        }
    }
    return glyph(148, 138, _jsxs("g", { transform: "translate(74 72)", children: [Array.from({ length: 7 }, (_, i) => _jsx("path", { stroke: "#eaf0f8", d: `M${18 * i - 54} -54v108M-54 ${18 * i - 54}h108` }, i)), axes(62), _jsx("text", { x: 64, y: 4, fontSize: 11, fontWeight: 600, fill: "#506583", children: xLabel.slice(0, 6) }), _jsx("text", { x: 7, y: -58, fontSize: 11, fontWeight: 600, fill: "#506583", children: yLabel.slice(0, 6) }), _jsx("polyline", { points: polyline, fill: "none", stroke: blue, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" })] }));
});
const VennDiagram = defineFigurePart('VennDiagram', 'Venn diagram with optional set labels.', z.object({
    label,
    sets: z.array(z.string()).optional(),
    mode: z.enum(['intersect', 'union', 'subset', 'disjoint', 'three']).optional(),
}), ({ sets, mode = 'intersect' }) => {
    const a = sets?.[0] ?? 'A';
    const b = sets?.[1] ?? 'B';
    const c = sets?.[2] ?? 'C';
    const trim = (s) => s.length > 8 ? s.slice(0, 7) + '…' : s;
    if (mode === 'three') {
        return glyph(140, 118, _jsxs("g", { fontSize: 12, fontWeight: 600, children: [_jsx("circle", { cx: 54, cy: 46, r: 30, fill: blue, fillOpacity: 0.18, stroke: blue, strokeWidth: 2 }), _jsx("circle", { cx: 86, cy: 46, r: 30, fill: teal, fillOpacity: 0.18, stroke: teal, strokeWidth: 2 }), _jsx("circle", { cx: 70, cy: 74, r: 30, fill: violet, fillOpacity: 0.18, stroke: violet, strokeWidth: 2 }), _jsx("text", { x: 42, y: 39, textAnchor: "middle", fill: blue, children: trim(a) }), _jsx("text", { x: 98, y: 39, textAnchor: "middle", fill: teal, children: trim(b) }), _jsx("text", { x: 70, y: 91, textAnchor: "middle", fill: violet, children: trim(c) })] }));
    }
    if (mode === 'subset') {
        return glyph(124, 100, _jsxs("g", { fontSize: 12, fontWeight: 600, children: [_jsx("circle", { cx: 62, cy: 50, r: 40, fill: blue, fillOpacity: 0.14, stroke: blue, strokeWidth: 2 }), _jsx("circle", { cx: 70, cy: 54, r: 21, fill: teal, fillOpacity: 0.26, stroke: teal, strokeWidth: 2 }), _jsx("text", { x: 38, y: 34, textAnchor: "middle", fill: blue, children: trim(a) }), _jsx("text", { x: 70, y: 58, textAnchor: "middle", fill: teal, children: trim(b) })] }));
    }
    if (mode === 'disjoint') {
        return glyph(154, 92, _jsxs("g", { fontSize: 12, fontWeight: 600, children: [_jsx("circle", { cx: 42, cy: 46, r: 32, fill: blue, fillOpacity: 0.16, stroke: blue, strokeWidth: 2 }), _jsx("circle", { cx: 112, cy: 46, r: 32, fill: teal, fillOpacity: 0.16, stroke: teal, strokeWidth: 2 }), _jsx("text", { x: 42, y: 50, textAnchor: "middle", fill: blue, children: trim(a) }), _jsx("text", { x: 112, y: 50, textAnchor: "middle", fill: teal, children: trim(b) })] }));
    }
    const op = mode === 'union' ? 0.28 : 0.16;
    return glyph(142, 94, _jsxs("g", { fontSize: 12, fontWeight: 600, children: [_jsx("circle", { cx: 52, cy: 47, r: 34, fill: blue, fillOpacity: op, stroke: blue, strokeWidth: 2 }), _jsx("circle", { cx: 90, cy: 47, r: 34, fill: teal, fillOpacity: op, stroke: teal, strokeWidth: 2 }), _jsx("text", { x: 36, y: 51, textAnchor: "middle", fill: blue, children: trim(a) }), _jsx("text", { x: 106, y: 51, textAnchor: "middle", fill: teal, children: trim(b) })] }));
});
const Matrix = defineFigurePart('Matrix', 'Bracketed 2D matrix from 2D rows array.', z.object({
    label,
    rows: z.array(z.array(z.union([z.number(), z.string()]))).min(1),
}), ({ rows: rawRows }) => {
    const rows = rawRows.slice(0, 6);
    const cols = Math.min(6, rows.reduce((m, r) => Math.max(m, r.length), 1));
    const maxLen = rows.reduce((m, r) => Math.max(m, ...r.slice(0, cols).map(v => String(v).length)), 1);
    const cellW = Math.max(26, Math.min(48, maxLen * 9 + 12));
    const cellH = 24;
    const innerW = cols * cellW;
    const innerH = rows.length * cellH;
    const padX = 16;
    const width = innerW + padX * 2;
    const height = innerH + 16;
    return glyph(width, height, _jsxs("g", { children: [_jsx("path", { d: `M${padX - 2} 6H${padX - 9}V${height - 6}H${padX - 2}`, fill: "none", stroke: ink, strokeWidth: 2.2, strokeLinecap: "round" }), _jsx("path", { d: `M${width - padX + 2} 6H${width - padX + 9}V${height - 6}H${width - padX + 2}`, fill: "none", stroke: ink, strokeWidth: 2.2, strokeLinecap: "round" }), rows.map((row, i) => Array.from({ length: cols }, (_, j) => {
                const raw = row[j] == null ? '' : String(row[j]);
                const text = raw.length > 6 ? raw.slice(0, 5) + '…' : raw;
                return _jsx("text", { x: padX + j * cellW + cellW / 2, y: 8 + i * cellH + 17, textAnchor: "middle", fontSize: 13, fontWeight: 600, fill: ink, children: text }, `${i}:${j}`);
            }))] }));
}, { aliases: { values: 'rows' } });
const Distribution = defineFigurePart('Distribution', 'Probability distribution plot.', z.object({
    label,
    kind: z.enum(['normal', 'skewed_right', 'skewed_left', 'bimodal', 'uniform', 'poisson']).optional(),
}), ({ kind = 'normal' }) => {
    if (kind === 'poisson') {
        const bars = [0.14, 0.36, 0.68, 0.92, 0.84, 0.58, 0.34, 0.16, 0.07];
        return glyph(152, 102, _jsxs("g", { children: [_jsx("line", { x1: 12, y1: 84, x2: 140, y2: 84, stroke: "#8194ad", strokeWidth: 1.5 }), bars.map((h, i) => {
                    const bh = h * 64;
                    return _jsx("rect", { x: 18 + i * 13, y: 84 - bh, width: 9, height: bh, rx: 2, fill: teal, fillOpacity: 0.75 }, i);
                })] }));
    }
    if (kind === 'uniform') {
        return glyph(152, 102, _jsxs("g", { children: [_jsx("line", { x1: 12, y1: 84, x2: 140, y2: 84, stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("rect", { x: 32, y: 30, width: 88, height: 54, fill: "#dbe8fd", stroke: blue, strokeWidth: 2.2 })] }));
    }
    const fn = (t) => {
        const x = t * 6 - 3; // [-3, 3]
        if (kind === 'skewed_right') {
            const u = Math.max(0.01, t * 5);
            return Math.pow(u, 1.8) * Math.exp(-u * 1.1) * 2.1;
        }
        if (kind === 'skewed_left') {
            const u = Math.max(0.01, (1 - t) * 5);
            return Math.pow(u, 1.8) * Math.exp(-u * 1.1) * 2.1;
        }
        if (kind === 'bimodal') {
            return 0.85 * Math.exp(-1.7 * (x + 1.15) ** 2) + 0.95 * Math.exp(-1.7 * (x - 1.15) ** 2);
        }
        return Math.exp(-0.5 * x * x);
    };
    const pts = Array.from({ length: 49 }, (_, i) => {
        const t = i / 48;
        return [14 + t * 124, 84 - fn(t) * 64];
    });
    const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `14,84 ${poly} 138,84`;
    const peak = pts.reduce((best, p) => p[1] < best[1] ? p : best, pts[0]);
    return glyph(152, 102, _jsxs("g", { children: [_jsx("polygon", { points: area, fill: "#efeafe", fillOpacity: 0.8 }), _jsx("line", { x1: peak[0], y1: peak[1], x2: peak[0], y2: 84, stroke: violet, strokeWidth: 1.3, strokeDasharray: "3 3" }), _jsx("polyline", { points: poly, fill: "none", stroke: violet, strokeWidth: 2.4, strokeLinecap: "round" }), _jsx("line", { x1: 12, y1: 84, x2: 140, y2: 84, stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("text", { x: peak[0], y: 96, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: gold, children: "\u03BC" })] }));
});
const Solid3D = defineFigurePart('Solid3D', '3D geometric solid.', z.object({ label, kind: z.enum(['cube', 'sphere', 'cylinder', 'cone', 'pyramid', 'torus', 'prism']).optional() }), ({ kind = 'cube' }) => {
    switch (kind) {
        case 'sphere':
            return glyph(96, 94, _jsxs("g", { transform: "translate(48 47)", children: [_jsx("circle", { r: 34, fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), _jsx("ellipse", { rx: 34, ry: 11, fill: "none", stroke: blue, strokeWidth: 1.5, strokeDasharray: "4 3" }), _jsx("path", { d: "M-34 0A34 11 0 0 0 34 0", fill: "none", stroke: blue, strokeWidth: 1.6 }), _jsx("ellipse", { rx: 13, ry: 34, fill: "none", stroke: teal, strokeWidth: 1.2, strokeDasharray: "3 3", opacity: 0.7 })] }));
        case 'cylinder':
            return glyph(94, 96, _jsxs("g", { children: [_jsx("path", { d: "M20 22V72A27 11 0 0 0 74 72V22", fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M20 72A27 11 0 0 1 74 72", fill: "none", stroke: blue, strokeWidth: 1.3, strokeDasharray: "4 3" }), _jsx("ellipse", { cx: 47, cy: 22, rx: 27, ry: 11, fill: "#dbe8fd", stroke: blue, strokeWidth: 2.2 })] }));
        case 'cone':
            return glyph(96, 96, _jsxs("g", { strokeLinejoin: "round", children: [_jsx("path", { d: "M48 12L18 74A30 11 0 0 0 78 74Z", fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M18 74A30 11 0 0 1 78 74", fill: "none", stroke: blue, strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsx("line", { x1: 48, y1: 12, x2: 48, y2: 74, stroke: teal, strokeWidth: 1.3, strokeDasharray: "3 3" })] }));
        case 'pyramid':
            return glyph(104, 96, _jsxs("g", { strokeLinejoin: "round", children: [_jsx("polygon", { points: "52,12 16,74 56,86 88,68", fill: "#eef4ff", stroke: blue, strokeWidth: 2.1 }), _jsx("line", { x1: 52, y1: 12, x2: 56, y2: 86, stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M16 74L48 56L88 68M52 12L48 56", fill: "none", stroke: blue, strokeWidth: 1.3, strokeDasharray: "4 3" })] }));
        case 'torus':
            return glyph(116, 82, _jsxs("g", { transform: "translate(58 41)", children: [_jsx("ellipse", { rx: 46, ry: 26, fill: "#efeafe", stroke: violet, strokeWidth: 2.2 }), _jsx("path", { d: "M-22 2Q0 16 22 2", fill: "none", stroke: violet, strokeWidth: 2.2 }), _jsx("path", { d: "M-16 6Q0 -8 16 6", fill: "white", stroke: violet, strokeWidth: 2.2 })] }));
        case 'prism':
            return glyph(114, 92, _jsxs("g", { strokeLinejoin: "round", children: [_jsx("polygon", { points: "18,74 44,24 68,74", fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("polygon", { points: "44,24 78,16 100,66 68,74", fill: "#eef4ff", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M18 74L52 66L78 16M52 66L100 66", fill: "none", stroke: blue, strokeWidth: 1.3, strokeDasharray: "4 3" })] }));
        default:
            // cube
            return glyph(104, 96, _jsxs("g", { strokeLinejoin: "round", children: [_jsx("polygon", { points: "20,34 66,34 66,80 20,80", fill: "#eef4ff", stroke: blue, strokeWidth: 2.1 }), _jsx("polygon", { points: "20,34 38,16 84,16 66,34", fill: "#dbe8fd", stroke: blue, strokeWidth: 2.1 }), _jsx("polygon", { points: "66,34 84,16 84,62 66,80", fill: "#cedffb", stroke: blue, strokeWidth: 2.1 }), _jsx("path", { d: "M38 16V62H84M20 80L38 62", fill: "none", stroke: blue, strokeWidth: 1.3, strokeDasharray: "4 3" })] }));
    }
});
const NumberLine = defineFigurePart('NumberLine', 'Real number line with marked points.', z.object({
    label,
    min: z.number().optional(),
    max: z.number().optional(),
    marked: z.array(z.number()).optional(),
}), ({ min = -5, max = 5, marked = [0] }) => {
    const lo = Math.min(min, max === min ? min - 1 : max);
    const hi = Math.max(max, min === max ? min + 1 : max);
    const toX = (v) => 20 + ((v - lo) / (hi - lo)) * 136;
    const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
    return glyph(176, 62, _jsxs("g", { children: [_jsx("path", { d: "M10 30H166m-6-4 6 4-6 4M16 26l-6 4 6 4", fill: "none", stroke: "#8194ad", strokeWidth: 1.8, strokeLinecap: "round" }), ticks.map((v, i) => {
                const x = toX(v);
                return _jsxs("g", { children: [_jsx("line", { x1: x, y1: 25, x2: x, y2: 35, stroke: ink, strokeWidth: 1.5 }), _jsx("text", { x: x, y: 50, textAnchor: "middle", fontSize: 10.5, fill: "#506583", children: formatTick(v) })] }, i);
            }), marked.filter(v => v >= lo && v <= hi).map((v, i) => {
                const x = toX(v);
                return _jsxs("g", { children: [_jsx("circle", { cx: x, cy: 30, r: 4.5, fill: violet, stroke: "white", strokeWidth: 1.2 }), _jsx("text", { x: x, y: 17, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: violet, children: formatTick(v) })] }, 'm' + i);
            })] }));
});
const StatPlot = defineFigurePart('StatPlot', 'Scientific statistics plot schematic (optional custom [x,y] points for scatter/volcano).', z.object({
    label,
    kind: z.enum(['boxplot', 'volcano', 'kaplan_meier', 'scatter']).optional(),
    points: z.array(point).optional(),
}), ({ kind = 'boxplot', points }) => {
    if (kind === 'scatter' && points && points.length >= 2) {
        const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
        const minX = Math.min(...xs), maxX = Math.max(...xs), spanX = maxX - minX || 1;
        const minY = Math.min(...ys), maxY = Math.max(...ys), spanY = maxY - minY || 1;
        const scaled = points.map(([x, y]) => [24 + ((x - minX) / spanX) * 110, 80 - ((y - minY) / spanY) * 62]);
        // Least-squares trendline
        const meanX = scaled.reduce((s, p) => s + p[0], 0) / scaled.length;
        const meanY = scaled.reduce((s, p) => s + p[1], 0) / scaled.length;
        const num = scaled.reduce((s, p) => s + (p[0] - meanX) * (p[1] - meanY), 0);
        const den = scaled.reduce((s, p) => s + (p[0] - meanX) ** 2, 0) || 1;
        const slope = num / den;
        const y1 = Math.max(14, Math.min(82, meanY + slope * (24 - meanX)));
        const y2 = Math.max(14, Math.min(82, meanY + slope * (134 - meanX)));
        return glyph(152, 100, _jsxs("g", { children: [_jsx("path", { d: "M18 12V84H140", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("line", { x1: 24, y1: y1, x2: 134, y2: y2, stroke: blue, strokeWidth: 1.8, strokeDasharray: "4 3" }), scaled.map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 3, fill: violet }, i))] }));
    }
    switch (kind) {
        case 'volcano':
            return glyph(156, 102, _jsxs("g", { children: [_jsx("path", { d: "M18 12V86H144", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("line", { x1: 18, y1: 52, x2: 140, y2: 52, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "3 3" }), _jsx("line", { x1: 62, y1: 14, x2: 62, y2: 86, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "3 3" }), _jsx("line", { x1: 98, y1: 14, x2: 98, y2: 86, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "3 3" }), [[72, 74], [80, 68], [86, 78], [76, 62], [84, 58], [68, 80], [92, 72], [80, 81]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 2.5, fill: "#9db2cd" }, 'n' + i)), [[34, 26], [42, 34], [48, 42], [28, 38], [52, 28]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 3, fill: blue }, 'd' + i)), [[110, 40], [118, 28], [126, 22], [132, 34], [114, 18]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 3, fill: coral }, 'u' + i))] }));
        case 'kaplan_meier':
            return glyph(156, 100, _jsxs("g", { children: [_jsx("path", { d: "M18 12V84H144", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M20 20H52V30H88V38H120V46H138", fill: "none", stroke: teal, strokeWidth: 2.4, strokeLinejoin: "round" }), _jsx("path", { d: "M20 20H40V36H64V52H90V68H116V76H138", fill: "none", stroke: coral, strokeWidth: 2.4, strokeLinejoin: "round" })] }));
        case 'scatter':
            return glyph(152, 100, _jsxs("g", { children: [_jsx("path", { d: "M18 12V84H140", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("polygon", { points: "24,80 134,16 134,32 24,84", fill: blue, fillOpacity: 0.12 }), _jsx("line", { x1: 24, y1: 80, x2: 134, y2: 22, stroke: blue, strokeWidth: 2 }), [[32, 76], [44, 66], [54, 70], [66, 56], [78, 52], [88, 42], [100, 44], [112, 32], [124, 24]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 3, fill: violet }, i))] }));
        default:
            // boxplot comparing 2 groups
            return glyph(136, 100, _jsxs("g", { children: [_jsx("path", { d: "M18 12V86H126", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("line", { x1: 48, y1: 24, x2: 48, y2: 76, stroke: blue, strokeWidth: 1.8 }), _jsx("line", { x1: 38, y1: 24, x2: 58, y2: 24, stroke: blue, strokeWidth: 1.8 }), _jsx("line", { x1: 38, y1: 76, x2: 58, y2: 76, stroke: blue, strokeWidth: 1.8 }), _jsx("rect", { x: 34, y: 38, width: 28, height: 26, rx: 3, fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("line", { x1: 34, y1: 52, x2: 62, y2: 52, stroke: ink, strokeWidth: 2.4 }), _jsx("line", { x1: 94, y1: 18, x2: 94, y2: 66, stroke: teal, strokeWidth: 1.8 }), _jsx("line", { x1: 84, y1: 18, x2: 104, y2: 18, stroke: teal, strokeWidth: 1.8 }), _jsx("line", { x1: 84, y1: 66, x2: 104, y2: 66, stroke: teal, strokeWidth: 1.8 }), _jsx("rect", { x: 80, y: 28, width: 28, height: 24, rx: 3, fill: "#dff3f2", stroke: teal, strokeWidth: 2 }), _jsx("line", { x1: 80, y1: 38, x2: 108, y2: 38, stroke: ink, strokeWidth: 2.4 }), _jsx("circle", { cx: 94, cy: 76, r: 2.8, fill: coral })] }));
    }
});
export const mathematics = [
    Vector, Geometry, CoordinateSystem, FunctionPlot, VennDiagram, Matrix, Distribution, Solid3D, NumberLine, StatPlot,
];
