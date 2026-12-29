import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet } from './parts.js';
const Star = defineFigurePart('Star', 'Stellar object across evolution stages.', z.object({
    label,
    kind: z.enum(['main', 'red_giant', 'white_dwarf', 'neutron', 'black_hole', 'supernova', 'binary']).optional(),
}), ({ kind = 'main' }) => {
    switch (kind) {
        case 'red_giant':
            return glyph(112, 104, _jsxs("g", { transform: "translate(56 52)", children: [_jsx("circle", { r: 44, fill: "#fceae5", opacity: 0.75 }), _jsx("circle", { r: 37, fill: "#f0825b", stroke: coral, strokeWidth: 2.2 }), _jsx("circle", { cx: -10, cy: -9, r: 20, fill: "#f8a982", opacity: 0.85 }), _jsx("path", { d: "M-24 14q14 10 34 3M-18 -20q15-6 28 2", fill: "none", stroke: coral, strokeWidth: 2.4, strokeLinecap: "round", opacity: 0.6 })] }));
        case 'white_dwarf':
            return glyph(96, 92, _jsxs("g", { transform: "translate(48 46)", children: [_jsx("circle", { r: 34, fill: "#e5f0ff", opacity: 0.65 }), _jsx("circle", { r: 24, fill: "#cde0fd", opacity: 0.75 }), _jsx("circle", { r: 14, fill: "#ffffff", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M-36 0H-18M18 0H36M0 -36V-18M0 18V36", stroke: blue, strokeWidth: 1.6, strokeLinecap: "round", opacity: 0.75 })] }));
        case 'neutron':
            return glyph(116, 100, _jsxs("g", { transform: "translate(58 50)", children: [_jsx("ellipse", { cx: -22, cy: 0, rx: 18, ry: 28, fill: "none", stroke: teal, strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsx("ellipse", { cx: 22, cy: 0, rx: 18, ry: 28, fill: "none", stroke: teal, strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsxs("g", { transform: "rotate(-24)", children: [_jsx("polygon", { points: "-3,-10 3,-10 10,-46 -10,-46", fill: violet, fillOpacity: 0.35 }), _jsx("polygon", { points: "-3,10 3,10 10,46 -10,46", fill: violet, fillOpacity: 0.35 }), _jsx("line", { x1: 0, y1: -46, x2: 0, y2: 46, stroke: violet, strokeWidth: 2 })] }), _jsx("circle", { r: 13, fill: "#dbe8fd", stroke: blue, strokeWidth: 2.4 }), _jsx("circle", { cx: -3, cy: -3, r: 4.5, fill: "white", opacity: 0.85 })] }));
        case 'black_hole':
            return glyph(140, 92, _jsxs("g", { transform: "translate(70 46)", children: [_jsx("ellipse", { rx: 56, ry: 16, fill: "none", stroke: coral, strokeWidth: 7, opacity: 0.45 }), _jsx("circle", { r: 26, fill: "none", stroke: "#f3b448", strokeWidth: 4.5, opacity: 0.85 }), _jsx("circle", { r: 21, fill: "#141c2b", stroke: gold, strokeWidth: 1.6 }), _jsx("path", { d: "M-60 0A60 15 0 0 0 60 0", fill: "none", stroke: "#f3b448", strokeWidth: 6, strokeLinecap: "round" }), _jsx("path", { d: "M-54 1A54 12 0 0 0 54 1", fill: "none", stroke: "#fff3aa", strokeWidth: 2.2, strokeLinecap: "round" })] }));
        case 'supernova':
            return glyph(112, 102, _jsxs("g", { transform: "translate(56 51)", children: [Array.from({ length: 16 }, (_, i) => _jsx("path", { transform: `rotate(${i * 22.5})`, d: i % 2 ? 'M0 -14L4 -34L0 -44L-4 -34Z' : 'M0 -14L5 -26L0 -36L-5 -26Z', fill: i % 2 ? coral : '#f3b448', opacity: 0.85 }, i)), _jsx("circle", { r: 20, fill: "#ffdf81", stroke: coral, strokeWidth: 2 }), _jsx("circle", { r: 10, fill: "#ffffff" })] }));
        case 'binary':
            return glyph(132, 86, _jsxs("g", { transform: "translate(66 43)", children: [_jsx("ellipse", { rx: 48, ry: 22, fill: "none", stroke: "#9db2cd", strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsx("circle", { cx: -28, cy: 4, r: 19, fill: "#ffdf81", stroke: gold, strokeWidth: 1.8 }), _jsx("circle", { cx: -33, cy: -1, r: 8, fill: "#fff3aa" }), _jsx("circle", { cx: 34, cy: -6, r: 11, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("circle", { cx: 0, cy: 0, r: 2.5, fill: ink })] }));
        default:
            return glyph(108, 84, _jsxs("g", { transform: "translate(54 42)", children: [Array.from({ length: 18 }, (_, i) => _jsx("path", { transform: `rotate(${20 * i})`, d: "M31 -3L41 0 31 3", fill: "#f3b448" }, i)), _jsx("circle", { r: 31, fill: "#ffdf81", stroke: gold, strokeWidth: 1.6 }), _jsx("circle", { cx: -9, cy: -6, r: 18, fill: "#fff3aa" }), _jsx("path", { d: "M-20 17q14 10 32 2", stroke: "#e6a033", strokeWidth: 3, strokeLinecap: "round", fill: "none" })] }));
    }
});
const Planet = defineFigurePart('Planet', 'Planet or moon with optional rings.', z.object({
    label,
    rings: z.boolean().optional(),
    kind: z.enum(['gas_giant', 'terrestrial', 'ice_giant', 'moon']).optional(),
}), ({ rings, kind = 'gas_giant' }) => {
    if (kind === 'moon') {
        return glyph(94, 88, _jsxs("g", { transform: "translate(47 44)", children: [_jsx("circle", { r: 32, fill: "#e4eaf2", stroke: "#6f839e", strokeWidth: 2 }), _jsx("circle", { cx: -10, cy: -9, r: 7, fill: "#ced7e3", stroke: "#8b9db5", strokeWidth: 1.2 }), _jsx("circle", { cx: 11, cy: 6, r: 9, fill: "#ced7e3", stroke: "#8b9db5", strokeWidth: 1.2 }), _jsx("circle", { cx: -7, cy: 14, r: 4.5, fill: "#ced7e3", stroke: "#8b9db5", strokeWidth: 1.1 }), _jsx("circle", { cx: 8, cy: -15, r: 4, fill: "#ced7e3" }), _jsx("path", { d: "M-6 -31A32 32 0 1 1 -6 31Q28 0 -6 -31", fill: ink, opacity: 0.14 })] }));
    }
    if (kind === 'terrestrial') {
        return glyph(126, 94, _jsxs("g", { transform: "translate(63 47)", children: [rings && _jsx("ellipse", { rx: 60, ry: 12, transform: "rotate(-16)", stroke: "#c29045", strokeWidth: 3.5, fill: "none" }), _jsx("circle", { r: 36, fill: "#7ec4eb", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M-22 -14C-14 -24 4 -24 10 -12C14 -4 2 4 -4 8C-12 12 -24 2 -22 -14Z", fill: "#5ca878" }), _jsx("path", { d: "M12 4C22 2 30 12 24 22C16 28 6 24 6 14C6 8 8 5 12 4Z", fill: "#5ca878" }), _jsx("path", { d: "M-10 -35A36 36 0 1 1 -10 35Q34 0 -10 -35", fill: ink, opacity: 0.16 }), rings && _jsx("path", { d: "M-59 0A59 12 0 0 0 59 0", transform: "rotate(-16)", stroke: "#e6b565", strokeWidth: 4.5, fill: "none" })] }));
    }
    const baseFill = kind === 'ice_giant' ? '#bfeef2' : '#a4dded';
    const bandStroke = kind === 'ice_giant' ? '#58b3c2' : teal;
    return glyph(126, 94, _jsxs("g", { transform: "translate(63 47) rotate(-18)", children: [rings && _jsx("ellipse", { rx: 63, ry: 12, stroke: "#c29045", strokeWidth: 4, fill: "none" }), _jsx("circle", { r: 38, fill: baseFill, stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M-30-22Q-8-12 30-22M-36-9Q-2 3 36-9M-29 22Q0 32 29 22", stroke: bandStroke, strokeWidth: 5, fill: "none" }), _jsx("path", { d: "M-10-37A38 38 0 1 1-10 37Q38 0-10-37", fill: ink, opacity: 0.2 }), rings && _jsx("path", { d: "M-62 0A62 12 0 0 0 62 0", stroke: "#e6b565", strokeWidth: 5, fill: "none" })] }));
});
const Orbit = defineFigurePart('Orbit', 'Elliptical orbit (eccentricity in [0,1), anomaly deg).', z.object({ label, eccentricity: z.number().gte(0).lt(1), anomaly: z.number().optional() }), ({ eccentricity: e, anomaly = 0 }) => {
    const angle = anomaly * Math.PI / 180, b = 78 * Math.sqrt(1 - e * e);
    return glyph(182, 2 * b + 26, _jsxs("g", { transform: `translate(91 ${b + 13})`, children: [_jsx("ellipse", { rx: 78, ry: b, stroke: blue, strokeWidth: 1.7, fill: "none" }), _jsx("circle", { cx: 78 * e, r: 9, stroke: gold, fill: "#ffdc71" }), _jsx("circle", { cx: 78 * Math.cos(angle), cy: -b * Math.sin(angle), r: 6, fill: coral, stroke: "white" })] }));
});
const Galaxy = defineFigurePart('Galaxy', 'Galaxy or nebula schematic.', z.object({ label, kind: z.enum(['spiral', 'elliptical', 'irregular', 'nebula']).optional() }), ({ kind = 'spiral' }) => {
    switch (kind) {
        case 'elliptical':
            return glyph(124, 84, _jsxs("g", { transform: "translate(62 42) rotate(-18)", children: [_jsx("ellipse", { rx: 48, ry: 28, fill: "#fef4de", opacity: 0.8 }), _jsx("ellipse", { rx: 34, ry: 19, fill: "#fce1a6", opacity: 0.85 }), _jsx("ellipse", { rx: 18, ry: 10, fill: "#f7c86a" }), _jsx("ellipse", { rx: 8, ry: 4.5, fill: "#ffffff" })] }));
        case 'irregular':
            return glyph(120, 86, _jsxs("g", { children: [_jsx("path", { d: "M24 44C20 26 42 16 62 24C80 18 100 32 94 50C90 66 64 72 48 64C32 68 26 56 24 44Z", fill: "#e8eefc", stroke: blue, strokeWidth: 1.4, strokeDasharray: "4 3" }), [[38, 38, 4, coral], [54, 32, 3, blue], [74, 40, 4.5, violet], [62, 52, 3.2, teal], [44, 54, 2.5, gold], [82, 48, 2.8, blue]].map(([cx, cy, r, c], i) => _jsx("circle", { cx: cx, cy: cy, r: r, fill: c, opacity: 0.85 }, i))] }));
        case 'nebula':
            return glyph(124, 88, _jsxs("g", { children: [_jsx("circle", { cx: 44, cy: 44, r: 28, fill: violet, fillOpacity: 0.22 }), _jsx("circle", { cx: 72, cy: 38, r: 26, fill: coral, fillOpacity: 0.2 }), _jsx("circle", { cx: 62, cy: 54, r: 24, fill: teal, fillOpacity: 0.22 }), [[46, 40, 3], [68, 36, 3.5], [58, 52, 2.5], [32, 32, 2], [86, 48, 2.2]].map(([cx, cy, r], i) => _jsx("circle", { cx: cx, cy: cy, r: r, fill: "white", stroke: gold, strokeWidth: 1 }, i))] }));
        default:
            // spiral
            return glyph(132, 88, _jsxs("g", { transform: "translate(66 44) rotate(-18)", children: [_jsx("ellipse", { rx: 54, ry: 26, fill: "#edf3fe", opacity: 0.75 }), _jsx("path", { d: "M0 0C14 -16 40 -14 48 2M0 0C-14 16 -40 14 -48 -2M0 0C20 10 38 2 44 -10M0 0C-20 -10 -38 -2 -44 10", fill: "none", stroke: blue, strokeWidth: 3, strokeLinecap: "round", opacity: 0.8 }), _jsx("path", { d: "M6 -6C20 -18 44 -12 52 6M-6 6C-20 18 -44 12 -52 -6", fill: "none", stroke: violet, strokeWidth: 1.8, strokeDasharray: "3 4", strokeLinecap: "round" }), _jsx("ellipse", { rx: 15, ry: 9, fill: "#ffdf81", stroke: gold, strokeWidth: 1.2 }), _jsx("ellipse", { rx: 7, ry: 4, fill: "#ffffff" })] }));
    }
});
const Spacecraft = defineFigurePart('Spacecraft', 'Spacecraft or exploration instrument.', z.object({ label, kind: z.enum(['satellite', 'telescope', 'rover', 'rocket']).optional() }), ({ kind = 'satellite' }) => {
    switch (kind) {
        case 'telescope':
            return glyph(132, 82, _jsxs("g", { stroke: ink, strokeWidth: 1.8, strokeLinejoin: "round", children: [_jsx("rect", { x: 8, y: 32, width: 30, height: 18, rx: 2, fill: "#dbe8fd", stroke: blue }), _jsx("rect", { x: 94, y: 32, width: 30, height: 18, rx: 2, fill: "#dbe8fd", stroke: blue }), _jsx("line", { x1: 38, y1: 41, x2: 48, y2: 41 }), _jsx("line", { x1: 84, y1: 41, x2: 94, y2: 41 }), _jsx("rect", { x: 48, y: 18, width: 36, height: 48, rx: 6, fill: "#f1f6fe" }), _jsx("ellipse", { cx: 66, cy: 18, rx: 18, ry: 5, fill: "#cde0fd" }), _jsx("line", { x1: 48, y1: 48, x2: 84, y2: 48 })] }));
        case 'rover':
            return glyph(124, 84, _jsxs("g", { stroke: ink, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round", children: [_jsx("line", { x1: 82, y1: 38, x2: 82, y2: 16 }), _jsx("rect", { x: 72, y: 10, width: 22, height: 10, rx: 3, fill: "#eef4ff" }), _jsx("circle", { cx: 89, cy: 15, r: 2.2, fill: coral, stroke: "none" }), _jsx("rect", { x: 28, y: 36, width: 66, height: 20, rx: 4, fill: "#fef4de", stroke: gold }), _jsx("line", { x1: 22, y1: 36, x2: 98, y2: 36, stroke: blue, strokeWidth: 3 }), _jsx("path", { d: "M36 56L28 68M62 56V68M86 56L94 68", fill: "none" }), [28, 62, 94].map(cx => _jsxs("g", { children: [_jsx("circle", { cx: cx, cy: 68, r: 8.5, fill: "#dbe8fd" }), _jsx("circle", { cx: cx, cy: 68, r: 2.5, fill: ink })] }, cx))] }));
        case 'rocket':
            return glyph(84, 102, _jsxs("g", { stroke: ink, strokeWidth: 2, strokeLinejoin: "round", children: [_jsx("path", { d: "M35 76L42 96L49 76Z", fill: "#f3b448", stroke: coral, strokeWidth: 1.5 }), _jsx("polygon", { points: "30,52 16,74 30,70", fill: "#fceae5", stroke: coral }), _jsx("polygon", { points: "54,52 68,74 54,70", fill: "#fceae5", stroke: coral }), _jsx("path", { d: "M42 8C50 18 54 32 54 48V74H30V48C30 32 34 18 42 8Z", fill: "#f1f6fe" }), _jsx("path", { d: "M34 24H50", stroke: coral, strokeWidth: 2.4 }), _jsx("circle", { cx: 42, cy: 44, r: 6, fill: "#dbe8fd", stroke: blue })] }));
        default:
            // satellite
            return glyph(136, 82, _jsxs("g", { stroke: ink, strokeWidth: 1.8, strokeLinejoin: "round", children: [_jsx("rect", { x: 8, y: 24, width: 36, height: 28, rx: 2, fill: "#dbe8fd", stroke: blue }), _jsx("rect", { x: 92, y: 24, width: 36, height: 28, rx: 2, fill: "#dbe8fd", stroke: blue }), _jsx("path", { d: "M20 24V52M32 24V52M8 38H44M104 24V52M116 24V52M92 38H128", stroke: blue, strokeWidth: 1.1 }), _jsx("line", { x1: 44, y1: 38, x2: 54, y2: 38 }), _jsx("line", { x1: 82, y1: 38, x2: 92, y2: 38 }), _jsx("rect", { x: 54, y: 24, width: 28, height: 28, rx: 4, fill: "#fef4de", stroke: gold }), _jsx("path", { d: "M58 58Q68 72 78 58", fill: "none", stroke: ink, strokeWidth: 2.2 }), _jsx("line", { x1: 68, y1: 52, x2: 68, y2: 64 }), _jsx("circle", { cx: 68, cy: 69, r: 2.2, fill: coral, stroke: "none" })] }));
    }
});
const Phenomenon = defineFigurePart('Phenomenon', 'Astronomical or relativistic phenomenon.', z.object({
    label,
    kind: z.enum([
        'solar_system', 'eclipse_solar', 'eclipse_lunar', 'moon_phases',
        'redshift', 'gravitational_lens', 'spacetime',
    ]).optional(),
}), ({ kind = 'solar_system' }) => {
    switch (kind) {
        case 'eclipse_solar':
            return glyph(152, 76, _jsxs("g", { children: [_jsx("circle", { cx: 26, cy: 38, r: 18, fill: "#ffdf81", stroke: gold, strokeWidth: 1.8 }), _jsx("polygon", { points: "34,21 124,36 124,40 34,55", fill: ink, fillOpacity: 0.15 }), _jsx("circle", { cx: 88, cy: 38, r: 7.5, fill: "#b7c6d8", stroke: ink, strokeWidth: 1.5 }), _jsx("circle", { cx: 128, cy: 38, r: 14, fill: "#7ec4eb", stroke: blue, strokeWidth: 1.8 }), _jsx("circle", { cx: 116, cy: 38, r: 3, fill: ink })] }));
        case 'eclipse_lunar':
            return glyph(152, 76, _jsxs("g", { children: [_jsx("circle", { cx: 26, cy: 38, r: 18, fill: "#ffdf81", stroke: gold, strokeWidth: 1.8 }), _jsx("polygon", { points: "34,22 132,33 132,43 34,54", fill: ink, fillOpacity: 0.16 }), _jsx("circle", { cx: 84, cy: 38, r: 13, fill: "#7ec4eb", stroke: blue, strokeWidth: 1.8 }), _jsx("circle", { cx: 128, cy: 38, r: 8, fill: "#c25039", stroke: coral, strokeWidth: 1.6 })] }));
        case 'moon_phases':
            return glyph(162, 54, _jsx("g", { children: [20, 50, 81, 112, 142].map((cx, i) => _jsxs("g", { transform: `translate(${cx} 27)`, children: [_jsx("circle", { r: 12, fill: "#243957", stroke: ink, strokeWidth: 1.5 }), i === 1 && _jsx("path", { d: "M0 -12A12 12 0 0 1 0 12Z", fill: "#f5f8fe" }), i === 2 && _jsx("circle", { r: 11.5, fill: "#f5f8fe" }), i === 3 && _jsx("path", { d: "M0 -12A12 12 0 0 0 0 12Z", fill: "#f5f8fe" }), i === 4 && _jsx("path", { d: "M2 -11A11 11 0 0 1 2 11A7 11 0 0 0 2 -11Z", fill: "#f5f8fe" })] }, cx)) }));
        case 'redshift':
            return glyph(156, 74, _jsxs("g", { children: [_jsx("path", { d: "M12 22q5-10 10 0t10 0t10 0t10 0t10 0t10 0", fill: "none", stroke: blue, strokeWidth: 2.3, strokeLinecap: "round" }), _jsx("path", { d: "M12 52q11-10 22 0t22 0t22 0t22 0t22 0t22 0", fill: "none", stroke: coral, strokeWidth: 2.3, strokeLinecap: "round" }), _jsx("text", { x: 144, y: 26, textAnchor: "end", fontSize: 10.5, fontWeight: 700, fill: blue, children: "\u03BB\u2080" }), _jsx("text", { x: 144, y: 44, textAnchor: "end", fontSize: 10.5, fontWeight: 700, fill: coral, children: "\u03BB\u2191" })] }));
        case 'gravitational_lens':
            return glyph(156, 84, _jsxs("g", { children: [_jsx("circle", { cx: 20, cy: 42, r: 7, fill: gold, stroke: coral, strokeWidth: 1.6 }), _jsx("path", { d: "M27 42Q78 6 134 42M27 42Q78 78 134 42", fill: "none", stroke: blue, strokeWidth: 2, strokeDasharray: "5 3" }), _jsx("circle", { cx: 78, cy: 42, r: 14, fill: "#1f324d", stroke: violet, strokeWidth: 2.4 }), _jsx("circle", { cx: 136, cy: 42, r: 5, fill: teal })] }));
        case 'spacetime':
            return glyph(144, 88, _jsxs("g", { children: [[18, 30, 42, 54].map(y => _jsx("path", { d: `M10 ${y}Q72 ${y + (56 - y) * 0.72} 134 ${y}`, fill: "none", stroke: "#8aa6cc", strokeWidth: 1.3 }, y)), [28, 48, 72, 96, 116].map(x => _jsx("path", { d: `M${x} 16Q${72 + (x - 72) * 0.75} 52 ${x} 76`, fill: "none", stroke: "#8aa6cc", strokeWidth: 1.2 }, x)), _jsx("circle", { cx: 72, cy: 44, r: 14, fill: "#ffdf81", stroke: gold, strokeWidth: 2 })] }));
        default:
            // solar_system
            return glyph(158, 92, _jsxs("g", { transform: "translate(79 46)", children: [[22, 36, 52, 68].map((rx, i) => _jsx("ellipse", { rx: rx, ry: rx * 0.44, fill: "none", stroke: "#9db2cd", strokeWidth: 1.2, strokeDasharray: i === 3 ? '3 3' : undefined }, rx)), _jsx("circle", { r: 11, fill: "#ffdf81", stroke: gold, strokeWidth: 1.8 }), _jsx("circle", { cx: 22, cy: 0, r: 3.2, fill: coral }), _jsx("circle", { cx: -30, cy: 9, r: 4.5, fill: blue }), _jsx("circle", { cx: 46, cy: -11, r: 6, fill: "#e8b85c", stroke: gold, strokeWidth: 1.2 }), _jsx("circle", { cx: -62, cy: -12, r: 4.5, fill: teal })] }));
    }
});
export const astronomy = [Star, Planet, Orbit, Galaxy, Spacecraft, Phenomenon];
