import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet } from './parts.js';
const Crystal = defineFigurePart('Crystal', 'Crystal lattice or polymer structure.', z.object({
    label,
    kind: z.enum(['sc', 'bcc', 'fcc', 'hexagonal', 'graphene', 'nanotube', 'polymer']).optional(),
}), ({ kind = 'bcc' }) => {
    if (kind === 'graphene') {
        const hex = (cx, cy, r = 14) => Array.from({ length: 6 }, (_, i) => {
            const a = (i * 60 - 30) * Math.PI / 180;
            return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
        }).join(' ');
        const centers = [[34, 34], [58, 34], [82, 34], [46, 55], [70, 55]];
        return glyph(116, 86, _jsxs("g", { children: [centers.map(([cx, cy], i) => _jsx("polygon", { points: hex(cx, cy), fill: "#eef4ff", fillOpacity: 0.5, stroke: ink, strokeWidth: 1.8 }, i)), centers.map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 2, fill: teal, opacity: 0.4 }, 'c' + i))] }));
    }
    if (kind === 'nanotube') {
        return glyph(132, 72, _jsxs("g", { children: [_jsx("rect", { x: 16, y: 16, width: 96, height: 40, rx: 10, fill: "#eef4ff", stroke: ink, strokeWidth: 2 }), [28, 44, 60, 76, 92].map(x => _jsxs("g", { stroke: blue, strokeWidth: 1.3, opacity: 0.75, children: [_jsx("path", { d: `M${x} 16L${x + 8} 28L${x} 40L${x + 8} 56` }), _jsx("path", { d: `M${x + 8} 16L${x} 28L${x + 8} 40L${x} 56` })] }, x)), _jsx("ellipse", { cx: 112, cy: 36, rx: 7, ry: 20, fill: "#dbe8fd", stroke: ink, strokeWidth: 2 })] }));
    }
    if (kind === 'polymer') {
        return glyph(128, 84, _jsxs("g", { fill: "none", strokeLinecap: "round", children: [_jsx("path", { d: "M12 24q12-10 24 0t24 0t24 0t32 0", stroke: blue, strokeWidth: 3 }), _jsx("path", { d: "M12 46q12-10 24 0t24 0t24 0t32 0", stroke: teal, strokeWidth: 3 }), _jsx("path", { d: "M12 68q12-10 24 0t24 0t24 0t32 0", stroke: violet, strokeWidth: 3 }), _jsx("path", { d: "M36 24V46M72 46V68M96 24V46", stroke: coral, strokeWidth: 2.2, strokeDasharray: "3 2.5" }), [[36, 24], [36, 46], [72, 46], [72, 68], [96, 24], [96, 46]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 3.5, fill: coral }, i))] }));
    }
    if (kind === 'hexagonal') {
        return glyph(104, 96, _jsxs("g", { children: [_jsx("polygon", { points: "52,12 82,22 82,34 52,44 22,34 22,22", fill: "#eef4ff", stroke: blue, strokeWidth: 1.7 }), _jsx("polygon", { points: "52,52 82,62 82,74 52,84 22,74 22,62", fill: "#eef4ff", stroke: blue, strokeWidth: 1.7 }), [[52, 12], [82, 22], [82, 34], [52, 44], [22, 34], [22, 22]].map(([x, y], i) => _jsx("line", { x1: x, y1: y, x2: x, y2: y + 40, stroke: "#8194ad", strokeWidth: 1.3 }, i)), [[52, 12], [82, 22], [82, 34], [52, 44], [22, 34], [22, 22], [52, 28], [52, 52], [82, 62], [82, 74], [52, 84], [22, 74], [22, 62], [52, 68]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 4.2, fill: i === 6 || i === 13 ? coral : blue }, i))] }));
    }
    // Cubic unit cell (sc / bcc / fcc)
    const front = [[22, 34], [72, 34], [72, 84], [22, 84]];
    const back = [[40, 16], [90, 16], [90, 66], [40, 66]];
    return glyph(112, 100, _jsxs("g", { children: [_jsx("polygon", { points: back.map(p => p.join(',')).join(' '), fill: "none", stroke: "#9db2cd", strokeWidth: 1.5, strokeDasharray: "4 3" }), front.map((f, i) => _jsx("line", { x1: f[0], y1: f[1], x2: back[i][0], y2: back[i][1], stroke: "#8194ad", strokeWidth: 1.5 }, 'c' + i)), _jsx("polygon", { points: front.map(p => p.join(',')).join(' '), fill: "none", stroke: ink, strokeWidth: 1.8 }), [...back, ...front].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 5.5, fill: i < 4 ? '#8fb0ec' : blue, stroke: "white", strokeWidth: 1 }, 'a' + i)), kind === 'bcc' && _jsx("circle", { cx: 56, cy: 50, r: 6.5, fill: coral, stroke: "white", strokeWidth: 1.2 }), kind === 'fcc' && [[47, 59], [65, 41], [56, 25], [56, 75], [31, 50], [81, 50]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 5.2, fill: teal, stroke: "white", strokeWidth: 1 }, 'f' + i))] }));
});
const BandStructure = defineFigurePart('BandStructure', 'Electronic band structure or p-n junction.', z.object({ label, kind: z.enum(['conductor', 'semiconductor', 'insulator', 'pn_junction']).optional() }), ({ kind = 'semiconductor' }) => {
    if (kind === 'pn_junction') {
        return glyph(144, 82, _jsxs("g", { children: [_jsx("rect", { x: 10, y: 18, width: 48, height: 46, fill: "#fceae5", stroke: coral, strokeWidth: 1.8 }), _jsx("rect", { x: 58, y: 18, width: 28, height: 46, fill: "#f1f5fb", stroke: "#9db2cd", strokeWidth: 1.5, strokeDasharray: "3 3" }), _jsx("rect", { x: 86, y: 18, width: 48, height: 46, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("text", { x: 34, y: 46, textAnchor: "middle", fontSize: 14, fontWeight: 700, fill: coral, children: "P" }), _jsx("text", { x: 110, y: 46, textAnchor: "middle", fontSize: 14, fontWeight: 700, fill: blue, children: "N" }), _jsx("text", { x: 72, y: 44, textAnchor: "middle", fontSize: 10, fontWeight: 600, fill: "#6c7f99", children: "\u2212 +" })] }));
    }
    const gap = kind === 'conductor' ? -8 : kind === 'insulator' ? 32 : 16;
    const cbBottom = 38 - gap / 2;
    const vbTop = 38 + gap / 2;
    return glyph(118, 92, _jsxs("g", { children: [_jsx("rect", { x: 16, y: 10, width: 62, height: Math.max(16, cbBottom - 10), rx: 3, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("rect", { x: 16, y: vbTop, width: 62, height: Math.max(16, 82 - vbTop), rx: 3, fill: "#fceae5", stroke: coral, strokeWidth: 1.8 }), _jsx("text", { x: 47, y: 24, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: blue, children: "CB" }), _jsx("text", { x: 47, y: 74, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: coral, children: "VB" }), gap > 0 && _jsxs(_Fragment, { children: [_jsx("line", { x1: 84, y1: cbBottom, x2: 84, y2: vbTop, stroke: ink, strokeWidth: 1.6 }), _jsx("text", { x: 90, y: 42, fontSize: 11, fontWeight: 700, fill: ink, children: "Eg" })] })] }));
});
const PhaseDiagram = defineFigurePart('PhaseDiagram', 'Thermodynamic or mechanical phase/cycle plot.', z.object({ label, kind: z.enum(['pt', 'heating', 'pv_cycle', 'stress_strain']).optional() }), ({ kind = 'pt' }) => {
    switch (kind) {
        case 'heating':
            return glyph(162, 98, _jsxs("g", { children: [_jsx("path", { d: "M18 12V82H150", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M22 76L44 56H74L100 32H132L146 18", fill: "none", stroke: coral, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" }), _jsx("text", { x: 59, y: 51, textAnchor: "middle", fontSize: 9.5, fontWeight: 600, fill: blue, children: "Melt" }), _jsx("text", { x: 116, y: 27, textAnchor: "middle", fontSize: 9.5, fontWeight: 600, fill: teal, children: "Boil" }), _jsx("text", { x: 12, y: 18, fontSize: 10.5, fontWeight: 600, fill: "#506583", children: "T" }), _jsx("text", { x: 148, y: 94, textAnchor: "end", fontSize: 10.5, fontWeight: 600, fill: "#506583", children: "Q" })] }));
        case 'pv_cycle':
            return glyph(152, 100, _jsxs("g", { children: [_jsx("path", { d: "M20 10V84H140", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M42 22Q72 34 114 40Q104 58 98 70Q64 62 34 52Q38 36 42 22Z", fill: "#fceae5", fillOpacity: 0.75, stroke: coral, strokeWidth: 2.2, strokeLinejoin: "round" }), _jsx("text", { x: 11, y: 18, fontSize: 11, fontWeight: 600, fill: "#506583", children: "P" }), _jsx("text", { x: 138, y: 96, textAnchor: "end", fontSize: 11, fontWeight: 600, fill: "#506583", children: "V" }), _jsx("text", { x: 72, y: 50, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: coral, children: "W" })] }));
        case 'stress_strain':
            return glyph(156, 98, _jsxs("g", { children: [_jsx("path", { d: "M20 12V82H144", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M20 82L54 32C64 22 96 20 128 38", fill: "none", stroke: blue, strokeWidth: 2.5, strokeLinecap: "round" }), _jsx("circle", { cx: 54, cy: 32, r: 3.2, fill: gold }), _jsx("path", { d: "M124 34L132 42M132 34L124 42", stroke: coral, strokeWidth: 2 }), _jsx("text", { x: 11, y: 18, fontSize: 11, fontWeight: 600, fill: "#506583", children: "\u03C3" }), _jsx("text", { x: 142, y: 94, textAnchor: "end", fontSize: 11, fontWeight: 600, fill: "#506583", children: "\u03B5" })] }));
        default:
            // P-T phase diagram
            return glyph(156, 102, _jsxs("g", { children: [_jsx("path", { d: "M20 10V86H144", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M24 82Q50 72 68 58M68 58L78 16M68 58Q104 52 126 24", fill: "none", stroke: blue, strokeWidth: 2.2, strokeLinecap: "round" }), _jsx("circle", { cx: 68, cy: 58, r: 3.5, fill: coral }), _jsx("circle", { cx: 126, cy: 24, r: 3.5, fill: violet }), _jsx("text", { x: 42, y: 40, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: ink, children: "Solid" }), _jsx("text", { x: 96, y: 32, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: blue, children: "Liquid" }), _jsx("text", { x: 108, y: 74, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: teal, children: "Gas" }), _jsx("text", { x: 11, y: 18, fontSize: 11, fontWeight: 600, fill: "#506583", children: "P" }), _jsx("text", { x: 142, y: 98, textAnchor: "end", fontSize: 11, fontWeight: 600, fill: "#506583", children: "T" })] }));
    }
});
const Thermal = defineFigurePart('Thermal', 'Heat transfer or thermodynamic element.', z.object({
    label,
    kind: z.enum(['heat_engine', 'heat_source', 'heat_sink', 'conduction', 'convection', 'radiation']).optional(),
}), ({ kind = 'heat_engine' }) => {
    switch (kind) {
        case 'heat_source':
            return glyph(104, 68, _jsxs("g", { children: [_jsx("rect", { x: 10, y: 14, width: 84, height: 40, rx: 8, fill: "#fceae5", stroke: coral, strokeWidth: 2.2 }), _jsx("text", { x: 52, y: 40, textAnchor: "middle", fontSize: 15, fontWeight: 700, fill: coral, children: "T_H" })] }));
        case 'heat_sink':
            return glyph(104, 68, _jsxs("g", { children: [_jsx("rect", { x: 10, y: 14, width: 84, height: 40, rx: 8, fill: "#dbe8fd", stroke: blue, strokeWidth: 2.2 }), _jsx("text", { x: 52, y: 40, textAnchor: "middle", fontSize: 15, fontWeight: 700, fill: blue, children: "T_C" })] }));
        case 'conduction':
            return glyph(132, 68, _jsxs("g", { children: [_jsx("rect", { x: 12, y: 18, width: 36, height: 32, fill: "#f7c8bc", stroke: coral, strokeWidth: 1.6 }), _jsx("rect", { x: 48, y: 18, width: 36, height: 32, fill: "#fef0d2", stroke: gold, strokeWidth: 1.6 }), _jsx("rect", { x: 84, y: 18, width: 36, height: 32, fill: "#d7e6fc", stroke: blue, strokeWidth: 1.6 }), _jsx("path", { d: "M26 34H106m-7-4.5 7 4.5-7 4.5", fill: "none", stroke: ink, strokeWidth: 2.2, strokeLinecap: "round" })] }));
        case 'convection':
            return glyph(124, 84, _jsxs("g", { fill: "none", strokeLinecap: "round", children: [_jsx("path", { d: "M28 58C20 42 28 22 46 22C60 22 60 42 60 58", stroke: coral, strokeWidth: 2.4 }), _jsx("path", { d: "M96 58C104 42 96 22 78 22C64 22 64 42 64 58", stroke: blue, strokeWidth: 2.4 }), _jsx("path", { d: "M44 17L52 22L44 27Z", fill: coral, stroke: "none" }), _jsx("path", { d: "M80 17L72 22L80 27Z", fill: blue, stroke: "none" }), _jsx("line", { x1: 18, y1: 70, x2: 106, y2: 70, stroke: coral, strokeWidth: 3 })] }));
        case 'radiation':
            return glyph(112, 86, _jsxs("g", { transform: "translate(56 43)", children: [_jsx("circle", { r: 16, fill: "#fceae5", stroke: coral, strokeWidth: 2.2 }), [0, 60, 120, 180, 240, 300].map(deg => _jsx("path", { transform: `rotate(${deg})`, d: "M20 0q4-4 8 0t8 0t8 0", fill: "none", stroke: gold, strokeWidth: 2, strokeLinecap: "round" }, deg))] }));
        default:
            // heat_engine
            return glyph(104, 86, _jsxs("g", { children: [_jsx("circle", { cx: 52, cy: 43, r: 26, fill: "#fef4de", stroke: gold, strokeWidth: 2.3 }), _jsx("text", { x: 52, y: 48, textAnchor: "middle", fontSize: 14, fontWeight: 700, fill: ink, children: "Engine" })] }));
    }
});
export const materials = [Crystal, BandStructure, PhaseDiagram, Thermal];
