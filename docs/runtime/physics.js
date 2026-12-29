import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet } from './parts.js';
function axes(length) {
    return _jsx("g", { fill: "none", stroke: "#8194ad", strokeWidth: 1.4, children: _jsx("path", { d: `M${-length} 0H${length}l-6 -4m6 4-6 4M0 ${length}V${-length}l-4 6m4-6 4 6` }) });
}
function arrow(x, y, color) {
    const length = Math.hypot(x, y);
    if (length === 0)
        return _jsx("circle", { r: 3, fill: color });
    return _jsxs("g", { transform: `rotate(${-Math.atan2(y, x) * 180 / Math.PI})`, children: [_jsx("path", { d: `M0 0H${length}`, stroke: color, strokeWidth: 2.5 }), _jsx("path", { d: `M${length} 0l-9 -4.5v9Z`, fill: color })] });
}
const ForceVector = defineFigurePart('ForceVector', 'Force vector (angle deg CCW from +x).', z.object({ label, angle: z.number() }), ({ angle }) => {
    const a = angle * Math.PI / 180;
    return glyph(144, 144, _jsxs("g", { transform: "translate(72 72)", children: [axes(71), _jsx("circle", { r: 17, fill: "#fbe6df", stroke: coral, strokeWidth: 2 }), arrow(Math.cos(a) * 62, Math.sin(a) * 62, coral)] }));
});
const Lens = defineFigurePart('Lens', 'Thin lens ray diagram.', z.object({ label, kind: z.enum(['convex', 'concave']) }), ({ kind }) => {
    const convex = kind === 'convex';
    return glyph(212, 124, _jsxs("g", { transform: "translate(106 62)", children: [_jsx("path", { d: "M-104 0H104", stroke: "#7488a5", strokeDasharray: "5 3" }), _jsx("path", { d: convex ? 'M0-56Q30 0 0 56Q-30 0 0-56Z' : 'M-16-56H16Q-6 0 16 56H-16Q6 0-16-56Z', stroke: blue, fill: "#cceaff", strokeWidth: 1.8 }), [-1, 1].map(s => _jsxs("g", { transform: `scale(1 ${s})`, children: [_jsx("path", { d: convex ? 'M-104 32H0L104 -20' : 'M-104 22H0L104 57.75', stroke: coral, strokeWidth: 2, fill: "none" }), _jsx("path", { d: `M-38 ${convex ? 32 : 22}l-8 -4v8Z`, fill: coral }), !convex && _jsx("path", { d: "M0 22L-64 0", stroke: coral, strokeDasharray: "4 3" })] }, s)), _jsx("circle", { cx: convex ? 64 : -64, r: 3.5, fill: ink })] }));
});
const ElectricField = defineFigurePart('ElectricField', 'Point charge electric field.', z.object({ label, sign: z.enum(['+', '-']) }), ({ sign }) => glyph(134, 134, _jsxs("g", { transform: "translate(67 67)", children: [Array.from({ length: 12 }, (_, i) => _jsxs("g", { transform: `rotate(${i * 30})`, children: [_jsx("path", { d: "M16 0H64", stroke: teal, strokeWidth: 1.6 }), _jsx("path", { d: sign === '+' ? 'M48 0l-9 -4v8Z' : 'M39 0l9 -4v8Z', fill: teal })] }, i)), _jsx("circle", { r: 15, fill: sign === '+' ? coral : blue }), _jsx("path", { d: sign === '+' ? 'M-8 0H8M0-8V8' : 'M-8 0H8', stroke: "white", strokeWidth: 3 })] })));
const Wave = defineFigurePart('Wave', 'Wave schematic with optional cycle count.', z.object({
    label,
    kind: z.enum(['transverse', 'longitudinal', 'standing', 'em', 'damped']).optional(),
    cycles: z.number().min(0.5).max(6).optional(),
}), ({ kind = 'transverse', cycles = 2 }) => {
    const w = 164, h = 84, cy = 42, amp = 24;
    if (kind === 'longitudinal') {
        const bars = Array.from({ length: 25 }, (_, i) => {
            const u = i / 24;
            const x = 14 + u * 136 + Math.sin(u * Math.PI * 2 * cycles) * 4.2;
            return x;
        });
        return glyph(w, h, _jsx("g", { children: bars.map((x, i) => _jsx("line", { x1: x, y1: 18, x2: x, y2: 66, stroke: teal, strokeWidth: 2, strokeLinecap: "round" }, i)) }));
    }
    const pts = (fn) => Array.from({ length: 65 }, (_, i) => {
        const u = i / 64;
        return `${(12 + u * 140).toFixed(1)},${(cy - fn(u)).toFixed(1)}`;
    }).join(' ');
    if (kind === 'standing') {
        const nodes = Math.round(cycles * 2) + 1;
        return glyph(w, h, _jsxs("g", { children: [_jsx("line", { x1: 12, y1: cy, x2: 152, y2: cy, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "4 3" }), _jsx("polyline", { points: pts(u => amp * Math.sin(u * Math.PI * 2 * cycles)), fill: "none", stroke: blue, strokeWidth: 2.4 }), _jsx("polyline", { points: pts(u => -amp * Math.sin(u * Math.PI * 2 * cycles)), fill: "none", stroke: blue, strokeWidth: 2, strokeDasharray: "5 3", opacity: 0.75 }), Array.from({ length: nodes }, (_, i) => _jsx("circle", { cx: 12 + (i / Math.max(1, nodes - 1)) * 140, cy: cy, r: 3.2, fill: coral }, i))] }));
    }
    if (kind === 'em') {
        return glyph(w, 92, _jsxs("g", { children: [_jsx("line", { x1: 10, y1: 46, x2: 156, y2: 46, stroke: "#8194ad", strokeWidth: 1.3 }), _jsx("polyline", { points: pts(u => 26 * Math.sin(u * Math.PI * 2 * cycles)), fill: "none", stroke: coral, strokeWidth: 2.3 }), _jsx("polyline", { points: Array.from({ length: 65 }, (_, i) => {
                        const u = i / 64;
                        const v = Math.sin(u * Math.PI * 2 * cycles);
                        return `${(12 + u * 140 + v * 7).toFixed(1)},${(46 + v * 13).toFixed(1)}`;
                    }).join(' '), fill: "none", stroke: blue, strokeWidth: 2.1, strokeDasharray: "4 2.5" }), _jsx("text", { x: 24, y: 18, fontSize: 11, fontWeight: 700, fill: coral, children: "E" }), _jsx("text", { x: 32, y: 78, fontSize: 11, fontWeight: 700, fill: blue, children: "B" })] }));
    }
    if (kind === 'damped') {
        return glyph(w, h, _jsxs("g", { children: [_jsx("line", { x1: 12, y1: cy, x2: 152, y2: cy, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "4 3" }), _jsx("polyline", { points: pts(u => amp * Math.exp(-2.1 * u)), fill: "none", stroke: coral, strokeWidth: 1.2, strokeDasharray: "3 3", opacity: 0.7 }), _jsx("polyline", { points: pts(u => -amp * Math.exp(-2.1 * u)), fill: "none", stroke: coral, strokeWidth: 1.2, strokeDasharray: "3 3", opacity: 0.7 }), _jsx("polyline", { points: pts(u => amp * Math.exp(-2.1 * u) * Math.sin(u * Math.PI * 2 * (cycles + 1))), fill: "none", stroke: violet, strokeWidth: 2.4 })] }));
    }
    // transverse
    return glyph(w, h, _jsxs("g", { children: [_jsx("line", { x1: 12, y1: cy, x2: 152, y2: cy, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "4 3" }), _jsx("polyline", { points: pts(u => amp * Math.sin(u * Math.PI * 2 * cycles)), fill: "none", stroke: blue, strokeWidth: 2.5, strokeLinecap: "round" })] }));
});
const MagneticField = defineFigurePart('MagneticField', 'Magnetic field schematic (into=⊗, out=⊙).', z.object({ label, kind: z.enum(['bar', 'solenoid', 'loop', 'into', 'out']).optional() }), ({ kind = 'bar' }) => {
    switch (kind) {
        case 'solenoid':
            return glyph(148, 86, _jsxs("g", { children: [[33, 43, 53].map(y => _jsxs("g", { children: [_jsx("line", { x1: 12, y1: y, x2: 136, y2: y, stroke: teal, strokeWidth: 1.5 }), _jsx("path", { d: `M132 ${y - 3.5}l6 3.5-6 3.5Z`, fill: teal })] }, y)), Array.from({ length: 6 }, (_, i) => _jsx("ellipse", { cx: 32 + i * 16, cy: 43, rx: 7, ry: 24, fill: "none", stroke: blue, strokeWidth: 2.2 }, i))] }));
        case 'loop':
            return glyph(124, 92, _jsxs("g", { transform: "translate(62 46)", children: [_jsx("ellipse", { rx: 38, ry: 16, fill: "none", stroke: blue, strokeWidth: 2.6 }), _jsx("path", { d: "M0 36V-36m-5 7 5-7 5 7", fill: "none", stroke: teal, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "M-24 28C-38 14 -38 -14 -24 -28M24 28C38 14 38 -14 24 -28", fill: "none", stroke: teal, strokeWidth: 1.5, strokeDasharray: "4 3" })] }));
        case 'into':
        case 'out':
            return glyph(112, 92, _jsx("g", { children: [[26, 26], [56, 26], [86, 26], [26, 62], [56, 62], [86, 62]].map(([cx, cy], i) => _jsxs("g", { transform: `translate(${cx} ${cy})`, children: [_jsx("circle", { r: 11, fill: "#eef7f7", stroke: teal, strokeWidth: 1.8 }), kind === 'into'
                            ? _jsx("path", { d: "M-6 -6L6 6M6 -6L-6 6", stroke: teal, strokeWidth: 2, strokeLinecap: "round" })
                            : _jsx("circle", { r: 3.5, fill: teal })] }, i)) }));
        default:
            // bar magnet
            return glyph(152, 96, _jsxs("g", { transform: "translate(76 48)", children: [_jsx("path", { d: "M-40 -10C-40 -42 40 -42 40 -10M-40 10C-40 42 40 42 40 10", fill: "none", stroke: teal, strokeWidth: 1.5 }), _jsx("path", { d: "M-40 -4C-58 -28 58 -28 40 -4M-40 4C-58 28 58 28 40 4", fill: "none", stroke: teal, strokeWidth: 1.3, opacity: 0.7 }), _jsx("path", { d: "M4 -34l-7 -3.5v7ZM4 34l-7 -3.5v7Z", fill: teal }), _jsx("rect", { x: -40, y: -13, width: 40, height: 26, rx: 3, fill: "#f7d3c8", stroke: coral, strokeWidth: 2 }), _jsx("rect", { x: 0, y: -13, width: 40, height: 26, rx: 3, fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("text", { x: -20, y: 5, textAnchor: "middle", fontSize: 14, fontWeight: 700, fill: coral, children: "N" }), _jsx("text", { x: 20, y: 5, textAnchor: "middle", fontSize: 14, fontWeight: 700, fill: blue, children: "S" })] }));
    }
});
const Prism = defineFigurePart('Prism', 'Optical prism schematic.', z.object({ label, kind: z.enum(['dispersion', 'reflection']).optional() }), ({ kind = 'dispersion' }) => {
    if (kind === 'reflection') {
        return glyph(152, 102, _jsxs("g", { children: [_jsx("polygon", { points: "34,18 118,86 34,86", fill: "#e6f4ff", stroke: blue, strokeWidth: 2, strokeLinejoin: "round" }), _jsx("path", { d: "M8 52H76V98", fill: "none", stroke: coral, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "M24 52l-7 -3.5v7ZM76 92l-3.5 -7h7Z", fill: coral })] }));
    }
    const spectrum = ['#d94038', '#e6842a', '#d8b42c', '#3c9c62', '#3768c7', '#7750be'];
    return glyph(176, 102, _jsxs("g", { children: [_jsx("path", { d: "M8 62L67 48", stroke: ink, strokeWidth: 3, strokeLinecap: "round" }), _jsx("polygon", { points: "88,12 126,88 50,88", fill: "#e6f4ff", stroke: blue, strokeWidth: 2, strokeLinejoin: "round" }), spectrum.map((color, i) => {
                const yIn = 46 + i * 1.4;
                const yOut = 42 + i * 7.5;
                return _jsxs("g", { children: [_jsx("line", { x1: 67, y1: 48, x2: 106, y2: yIn, stroke: color, strokeWidth: 1.6, opacity: 0.85 }), _jsx("line", { x1: 106, y1: yIn, x2: 168, y2: yOut, stroke: color, strokeWidth: 2.2, strokeLinecap: "round" })] }, color);
            })] }));
});
const Mechanics = defineFigurePart('Mechanics', 'Classical mechanics setup.', z.object({ label, kind: z.enum(['pendulum', 'spring', 'incline', 'pulley', 'collision']).optional() }), ({ kind = 'pendulum' }) => {
    switch (kind) {
        case 'spring':
            return glyph(104, 104, _jsxs("g", { children: [_jsx("line", { x1: 22, y1: 12, x2: 82, y2: 12, stroke: ink, strokeWidth: 3, strokeLinecap: "round" }), _jsx("path", { d: "M52 12V22l-10 5 20 8-20 8 20 8-20 8 10 5v6", fill: "none", stroke: blue, strokeWidth: 2.2, strokeLinejoin: "round" }), _jsx("rect", { x: 34, y: 70, width: 36, height: 24, rx: 4, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("text", { x: 52, y: 86, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: coral, children: "m" })] }));
        case 'incline':
            return glyph(136, 94, _jsxs("g", { children: [_jsx("polygon", { points: "16,80 120,80 120,26", fill: "#eef4ff", stroke: ink, strokeWidth: 2, strokeLinejoin: "round" }), _jsxs("g", { transform: "translate(72 51) rotate(-27.5)", children: [_jsx("rect", { x: -16, y: -20, width: 32, height: 20, rx: 3, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("text", { x: 0, y: -6, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: coral, children: "m" })] }), _jsx("path", { d: "M38 80a22 22 0 0 0-3-11", fill: "none", stroke: blue, strokeWidth: 1.6 }), _jsx("text", { x: 46, y: 76, fontSize: 11, fontWeight: 600, fill: blue, children: "\u03B8" })] }));
        case 'pulley':
            return glyph(108, 104, _jsxs("g", { children: [_jsx("line", { x1: 24, y1: 10, x2: 84, y2: 10, stroke: ink, strokeWidth: 3, strokeLinecap: "round" }), _jsx("line", { x1: 54, y1: 10, x2: 54, y2: 30, stroke: ink, strokeWidth: 2.2 }), _jsx("line", { x1: 38, y1: 30, x2: 38, y2: 66, stroke: ink, strokeWidth: 1.8 }), _jsx("line", { x1: 70, y1: 30, x2: 70, y2: 76, stroke: ink, strokeWidth: 1.8 }), _jsx("circle", { cx: 54, cy: 30, r: 16, fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), _jsx("circle", { cx: 54, cy: 30, r: 3.5, fill: ink }), _jsx("rect", { x: 26, y: 66, width: 24, height: 20, rx: 3, fill: "#fceae5", stroke: coral, strokeWidth: 1.8 }), _jsx("rect", { x: 58, y: 76, width: 24, height: 20, rx: 3, fill: "#dff3f2", stroke: teal, strokeWidth: 1.8 })] }));
        case 'collision':
            return glyph(148, 72, _jsxs("g", { children: [_jsx("line", { x1: 10, y1: 56, x2: 138, y2: 56, stroke: "#8194ad", strokeWidth: 1.6 }), _jsx("circle", { cx: 42, cy: 38, r: 16, fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("circle", { cx: 106, cy: 40, r: 14, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("path", { d: "M22 14H56m-6-3.5 6 3.5-6 3.5", fill: "none", stroke: blue, strokeWidth: 2, strokeLinecap: "round" }), _jsx("path", { d: "M126 14H92m6-3.5-6 3.5 6 3.5", fill: "none", stroke: coral, strokeWidth: 2, strokeLinecap: "round" })] }));
        default:
            // pendulum
            return glyph(112, 104, _jsxs("g", { children: [_jsx("line", { x1: 20, y1: 14, x2: 92, y2: 14, stroke: ink, strokeWidth: 3, strokeLinecap: "round" }), _jsx("line", { x1: 56, y1: 14, x2: 56, y2: 82, stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: "4 3" }), _jsx("path", { d: "M30 78A68 68 0 0 0 84 76", fill: "none", stroke: teal, strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsx("line", { x1: 56, y1: 14, x2: 82, y2: 74, stroke: ink, strokeWidth: 2 }), _jsx("circle", { cx: 82, cy: 74, r: 11, fill: "#fceae5", stroke: coral, strokeWidth: 2.2 })] }));
    }
});
const EnergyLevel = defineFigurePart('EnergyLevel', 'Quantum energy-level ladder (2-6 levels) with photon transition (optional fromLevel, toLevel).', z.object({
    label,
    levels: z.number().int().min(2).max(6).optional(),
    transition: z.enum(['emit', 'absorb', 'none']).optional(),
    fromLevel: z.number().int().min(1).max(6).optional(),
    toLevel: z.number().int().min(1).max(6).optional(),
}), ({ levels = 4, transition = 'emit', fromLevel, toLevel }) => {
    const count = Math.max(2, Math.min(6, levels));
    const raw = Array.from({ length: count }, (_, i) => {
        const n = i + 1;
        const frac = (1 - 1 / Math.pow(n, 1.2)) / (1 - 1 / Math.pow(count, 1.2));
        return 86 - frac * 68;
    });
    const ys = [...raw];
    for (let i = 1; i < ys.length; i++) {
        if (ys[i - 1] - ys[i] < 13)
            ys[i] = ys[i - 1] - 13;
    }
    const shift = ys[ys.length - 1] < 14 ? 14 - ys[ys.length - 1] : 0;
    const levelsY = ys.map(y => y + shift);
    const lowIdx = Math.max(0, Math.min(count - 2, Math.min(fromLevel ?? 1, toLevel ?? 3) - 1));
    const highIdx = Math.max(lowIdx + 1, Math.min(count - 1, Math.max(fromLevel ?? 1, toLevel ?? Math.min(count, 3)) - 1));
    const yLow = levelsY[lowIdx], yHigh = levelsY[highIdx];
    const resolvedDir = fromLevel != null && toLevel != null && fromLevel !== toLevel
        ? (fromLevel > toLevel ? 'emit' : 'absorb')
        : transition;
    return glyph(136, 102, _jsxs("g", { children: [levelsY.map((y, i) => _jsxs("g", { children: [_jsx("line", { x1: 26, y1: y, x2: 96, y2: y, stroke: blue, strokeWidth: 2.2, strokeLinecap: "round" }), _jsxs("text", { x: 20, y: y + 4, textAnchor: "end", fontSize: 10.5, fontWeight: 600, fill: ink, children: ["n=", i + 1] })] }, i)), resolvedDir !== 'none' && _jsxs("g", { children: [_jsx("line", { x1: 62, y1: resolvedDir === 'emit' ? yHigh + 2 : yLow - 2, x2: 62, y2: resolvedDir === 'emit' ? yLow - 6 : yHigh + 6, stroke: resolvedDir === 'emit' ? coral : teal, strokeWidth: 2.2 }), _jsx("path", { d: resolvedDir === 'emit' ? `M57 ${yLow - 9}L62 ${yLow - 2}L67 ${yLow - 9}Z` : `M57 ${yHigh + 9}L62 ${yHigh + 2}L67 ${yHigh + 9}Z`, fill: resolvedDir === 'emit' ? coral : teal }), _jsx("path", { d: `M70 ${(yLow + yHigh) / 2}q5-6 10 0t10 0t10 0`, fill: "none", stroke: gold, strokeWidth: 2, strokeLinecap: "round" }), _jsx("text", { x: 106, y: (yLow + yHigh) / 2 + 4, fontSize: 11, fontWeight: 600, fill: gold, children: "h\u03BD" })] })] }));
});
const Mirror = defineFigurePart('Mirror', 'Optical mirror ray diagram.', z.object({ label, kind: z.enum(['concave', 'convex', 'plane']).optional() }), ({ kind = 'concave' }) => {
    if (kind === 'plane') {
        return glyph(152, 102, _jsxs("g", { children: [_jsx("line", { x1: 112, y1: 14, x2: 112, y2: 88, stroke: blue, strokeWidth: 3.5 }), [20, 32, 44, 56, 68, 80].map(y => _jsx("line", { x1: 112, y1: y, x2: 122, y2: y + 8, stroke: "#8194ad", strokeWidth: 1.4 }, y)), _jsx("line", { x1: 18, y1: 51, x2: 112, y2: 51, stroke: "#8194ad", strokeWidth: 1.3, strokeDasharray: "4 3" }), _jsx("path", { d: "M22 22L112 51L22 80", fill: "none", stroke: coral, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "M68 37l-8 -5.5 2.5 7.5ZM58 68l8 -5.5-2.5 7.5Z", fill: coral })] }));
    }
    const concave = kind === 'concave';
    return glyph(176, 114, _jsxs("g", { transform: "translate(88 57)", children: [_jsx("path", { d: "M-82 0H76", stroke: "#7488a5", strokeDasharray: "5 3" }), _jsx("path", { d: concave ? 'M38 -46Q58 0 38 46' : 'M42 -46Q22 0 42 46', fill: "none", stroke: blue, strokeWidth: 3.5, strokeLinecap: "round" }), [-1, 1].map(s => _jsxs("g", { transform: `scale(1 ${s})`, children: [_jsx("path", { d: concave ? 'M-80 26H44L-66 -26' : 'M-80 24H32L-40 52', fill: "none", stroke: coral, strokeWidth: 2 }), !concave && _jsx("path", { d: "M32 24L68 0", stroke: coral, strokeWidth: 1.4, strokeDasharray: "4 3" })] }, s)), _jsx("circle", { cx: concave ? -4 : 68, cy: 0, r: 3.5, fill: ink })] }));
});
const Particle = defineFigurePart('Particle', 'Subatomic or nuclear particle.', z.object({
    label,
    kind: z.enum(['proton', 'neutron', 'electron', 'photon', 'quark', 'alpha', 'beta', 'neutrino']).optional(),
}), ({ kind = 'proton' }) => {
    if (kind === 'photon') {
        return glyph(116, 62, _jsxs("g", { children: [_jsx("path", { d: "M10 31q8-12 16 0t16 0t16 0t16 0t16 0h8m-7-5 7 5-7 5", fill: "none", stroke: gold, strokeWidth: 2.8, strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("text", { x: 58, y: 16, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: gold, children: "\u03B3" })] }));
    }
    if (kind === 'alpha') {
        return glyph(94, 88, _jsxs("g", { transform: "translate(47 44)", children: [_jsx("circle", { cx: -12, cy: -10, r: 14, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("circle", { cx: 12, cy: 10, r: 14, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("circle", { cx: 12, cy: -10, r: 14, fill: "#e8eef6", stroke: "#6f839e", strokeWidth: 2 }), _jsx("circle", { cx: -12, cy: 10, r: 14, fill: "#e8eef6", stroke: "#6f839e", strokeWidth: 2 }), _jsx("text", { x: -12, y: -5, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: coral, children: "+" }), _jsx("text", { x: 12, y: 15, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: coral, children: "+" })] }));
    }
    const styles = {
        proton: { fill: '#fceae5', stroke: coral, text: 'p⁺', r: 24 },
        neutron: { fill: '#e8eef6', stroke: '#6f839e', text: 'n⁰', r: 24 },
        electron: { fill: '#dbe8fd', stroke: blue, text: 'e⁻', r: 19 },
        quark: { fill: '#efeafe', stroke: violet, text: 'q', r: 21 },
        beta: { fill: '#dff3f2', stroke: teal, text: 'β⁻', r: 21 },
        neutrino: { fill: '#fef4de', stroke: gold, text: 'ν', r: 19 },
    };
    const st = styles[kind] ?? styles.proton;
    return glyph(84, 82, _jsxs("g", { transform: "translate(42 41)", children: [_jsx("circle", { r: st.r, fill: st.fill, stroke: st.stroke, strokeWidth: 2.4 }), _jsx("text", { y: 6, textAnchor: "middle", fontSize: 16, fontWeight: 700, fill: st.stroke, children: st.text })] }));
});
export const physics = [
    ForceVector, Lens, Mirror, Prism, ElectricField, MagneticField, Wave, Mechanics, EnergyLevel, Particle,
];
