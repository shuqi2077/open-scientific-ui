import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, svgImage, teal, violet } from './parts.js';
import { depict, peekDepiction, styleDepictionSvg } from './depiction.js';
function renderDepictionContent(svg, smiles, theme) {
    if (svg === undefined)
        return null;
    if (svg)
        return svgImage(styleDepictionSvg(svg, theme), 216, 136);
    // An unparseable structure must never be replaced by a different molecule.
    const lines = smiles.match(/.{1,24}/gu) ?? [];
    return _jsx("svg", { width: 216, height: 136, viewBox: `0 0 216 ${Math.max(1, lines.length) * 18}`, children: lines.map((line, i) => _jsx("text", { x: 108, y: i * 18 + 14, textAnchor: "middle", fontFamily: "monospace", fontSize: 13, fill: ink, children: line }, i)) });
}
function Structure({ smiles, theme }) {
    const [svg, setSvg] = useState(() => peekDepiction(smiles));
    useEffect(() => {
        const cached = peekDepiction(smiles);
        if (cached !== undefined) {
            setSvg(cached);
            return;
        }
        let active = true;
        depict(smiles).then(result => { if (active)
            setSvg(result); }, () => { if (active)
            setSvg(''); });
        return () => { active = false; };
    }, [smiles]);
    return renderDepictionContent(svg, smiles, theme);
}
const Molecule = defineFigurePart('Molecule', '2D chemical structure from SMILES.', z.object({ label, smiles: z.string().min(1) }), ({ smiles }, ctx) => {
    const cached = peekDepiction(smiles);
    if (cached !== undefined) {
        return glyph(216, 136, renderDepictionContent(cached, smiles, ctx.theme));
    }
    return glyph(216, 136, _jsx(Structure, { smiles: smiles, theme: ctx.theme }, smiles));
});
// Only digits immediately following an atom letter or closing bracket are subscripts;
// leading stoichiometric coefficients (e.g. "2H2O", "CuSO4·5H2O") stay full-size.
function tokenizeFormula(formula) {
    const tokens = [];
    const pattern = /([A-Za-z)\]])([0-9]+)/g;
    let last = 0;
    let match;
    while ((match = pattern.exec(formula)) !== null) {
        const endOfAtom = match.index + match[1].length;
        if (endOfAtom > last)
            tokens.push({ text: formula.slice(last, endOfAtom), sub: false });
        tokens.push({ text: match[2], sub: true });
        last = pattern.lastIndex;
    }
    if (last < formula.length)
        tokens.push({ text: formula.slice(last), sub: false });
    return tokens;
}
const Formula = defineFigurePart('ChemicalFormula', 'Chemical formula with auto subscripts and optional charge.', z.object({ label, formula: z.string(), charge: z.number().int().optional() }), ({ formula, charge }) => {
    const tokens = tokenizeFormula(formula);
    const suffix = charge ? (Math.abs(charge) === 1 ? '' : Math.abs(charge)) + (charge > 0 ? '+' : '−') : '';
    const charWidth = tokens.reduce((sum, t) => sum + t.text.length * (t.sub ? 12 : 18), 0) + suffix.length * 13;
    const width = Math.max(48, Math.ceil(charWidth) + 20);
    const allSpans = tokens.map(t => t.sub ? { text: t.text, off: 7, size: 17 } : { text: t.text, off: 0 });
    if (suffix)
        allSpans.push({ text: suffix, off: -9, size: 16 });
    let prevOff = 0;
    return glyph(width, 64, _jsx("text", { x: width / 2, y: 40, textAnchor: "middle", fill: ink, fontSize: 26, fontWeight: 600, children: allSpans.map((sp, i) => {
            if (i === 0) {
                prevOff = sp.off;
                return _jsx("tspan", { y: 40 + sp.off, fontSize: sp.size, children: sp.text }, 0);
            }
            const delta = sp.off - prevOff;
            prevOff = sp.off;
            return _jsx("tspan", { dy: delta || undefined, fontSize: sp.size, children: sp.text }, i);
        }) }));
});
// Aufbau subshell filling order: [principal shell index (0-based), max electrons]
const AUFBAU = [
    [0, 2], [1, 2], [1, 6], [2, 2], [2, 6], [3, 2], [2, 10], [3, 6], [4, 2], [3, 10],
    [4, 6], [5, 2], [3, 14], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6],
];
function shellsForAtomicNumber(zNum) {
    const counts = [];
    let rem = Math.max(1, Math.min(118, Math.round(zNum)));
    for (const [shell, cap] of AUFBAU) {
        if (rem <= 0)
            break;
        const add = Math.min(rem, cap);
        counts[shell] = (counts[shell] ?? 0) + add;
        rem -= add;
    }
    return counts.filter(n => n > 0);
}
const Atom = defineFigurePart('Atom', 'Bohr atom (protons 1-118 or explicit shells).', z.object({
    label,
    protons: z.number().int().min(1).max(118).optional(),
    shells: z.array(z.number().int().min(0).max(32)).optional(),
}), ({ protons, shells }) => {
    const config = shells?.length ? shells : shellsForAtomicNumber(protons ?? 6);
    const totalZ = protons ?? config.reduce((a, b) => a + b, 0);
    const ringCount = Math.min(7, config.length);
    const innerR = 19;
    const step = ringCount > 4 ? 8.5 : ringCount > 2 ? 11 : 14;
    const maxR = innerR + ringCount * step;
    const size = Math.ceil((maxR + 10) * 2);
    const c = size / 2;
    return glyph(size, size, _jsxs("g", { transform: `translate(${c} ${c})`, children: [config.slice(0, ringCount).map((count, s) => {
                const r = innerR + (s + 1) * step;
                const shown = Math.min(count, 18);
                return _jsxs("g", { children: [_jsx("circle", { r: r, fill: "none", stroke: "#9db2cd", strokeWidth: 1.3 }), Array.from({ length: shown }, (_, i) => {
                            const a = (i / Math.max(1, shown)) * Math.PI * 2 - Math.PI / 2;
                            return _jsx("circle", { cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: ringCount > 4 ? 2.6 : 3.2, fill: blue }, i);
                        })] }, s);
            }), _jsx("circle", { r: 14, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsxs("text", { y: 4.5, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: coral, children: ["+", totalZ] })] }));
});
const Orbital = defineFigurePart('Orbital', 'Atomic or hybrid orbital lobes.', z.object({ label, kind: z.enum(['s', 'px', 'py', 'pz', 'd', 'sp3']).optional() }), ({ kind = 'py' }) => {
    const axes = _jsxs("g", { stroke: "#90a2bb", strokeWidth: 1.2, strokeDasharray: "3 2.5", children: [_jsx("line", { x1: -46, y1: 0, x2: 46, y2: 0 }), _jsx("line", { x1: 0, y1: -42, x2: 0, y2: 42 })] });
    return glyph(108, 96, _jsxs("g", { transform: "translate(54 48)", children: [axes, kind === 's' && _jsx("circle", { r: 27, fill: "#dbe8fd", fillOpacity: 0.85, stroke: blue, strokeWidth: 2 }), kind === 'py' && _jsxs(_Fragment, { children: [_jsx("path", { d: "M0 0C-18 -14 -16 -38 0 -38C16 -38 18 -14 0 0Z", fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M0 0C-18 14 -16 38 0 38C16 38 18 14 0 0Z", fill: "#fceae5", stroke: coral, strokeWidth: 2 })] }), kind === 'px' && _jsxs(_Fragment, { children: [_jsx("path", { d: "M0 0C14 -18 38 -16 38 0C38 16 14 18 0 0Z", fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M0 0C-14 -18 -38 -16 -38 0C-38 16 -14 18 0 0Z", fill: "#fceae5", stroke: coral, strokeWidth: 2 })] }), kind === 'pz' && _jsxs("g", { transform: "rotate(-35)", children: [_jsx("path", { d: "M0 0C-16 -14 -14 -36 0 -36C14 -36 16 -14 0 0Z", fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M0 0C-16 14 -14 36 0 36C14 36 16 14 0 0Z", fill: "#fceae5", stroke: coral, strokeWidth: 2 })] }), kind === 'd' && [45, 135, 225, 315].map((deg, i) => _jsx("g", { transform: `rotate(${deg})`, children: _jsx("path", { d: "M0 0C-12 -11 -11 -34 0 -34C11 -34 12 -11 0 0Z", fill: i % 2 === 0 ? '#dbe8fd' : '#fceae5', stroke: i % 2 === 0 ? blue : coral, strokeWidth: 1.8 }) }, deg)), kind === 'sp3' && [0, 120, 240, 60].map((deg, i) => _jsx("g", { transform: `rotate(${deg})`, children: _jsx("path", { d: i === 3 ? 'M0 0C-9 -9 -8 -24 0 -24C8 -24 9 -9 0 0Z' : 'M0 0C-13 -12 -12 -36 0 -36C12 -36 13 -12 0 0Z', fill: i === 3 ? '#efeafe' : '#dbe8fd', fillOpacity: 0.85, stroke: i === 3 ? violet : blue, strokeWidth: 1.8 }) }, deg)), _jsx("circle", { r: 2.8, fill: ink })] }));
});
const ReactionEnergy = defineFigurePart('ReactionEnergy', 'Reaction energy profile (Ea, ΔH; optional multi-step relative energy levels array).', z.object({
    label,
    kind: z.enum(['exothermic', 'endothermic', 'catalyzed']).optional(),
    steps: z.array(z.number()).optional(),
}), ({ kind = 'exothermic', steps }) => {
    if (steps && steps.length >= 3) {
        const minE = Math.min(...steps), maxE = Math.max(...steps);
        const span = maxE - minE || 1;
        const toY = (v) => 86 - ((v - minE) / span) * 68;
        const pts = steps.map((v, i) => ({
            x: 30 + (i / (steps.length - 1)) * 134,
            y: toY(v),
        }));
        let d = `M22 ${pts[0].y.toFixed(1)}H${pts[0].x.toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            const mx = ((a.x + b.x) / 2).toFixed(1);
            d += `C${mx} ${a.y.toFixed(1)} ${mx} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        }
        d += `H172`;
        return glyph(184, 114, _jsxs("g", { children: [_jsx("path", { d: "M22 10V98H174m-6-3.5 6 3.5-6 3.5M18.5 16 22 10 25.5 16", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("text", { x: 11, y: 18, fontSize: 11, fontWeight: 600, fill: "#506583", children: "E" }), _jsx("line", { x1: 22, y1: pts[0].y, x2: 170, y2: pts[0].y, stroke: "#b6c3d5", strokeWidth: 1.1, strokeDasharray: "3 3" }), _jsx("path", { d: d, fill: "none", stroke: blue, strokeWidth: 2.5, strokeLinecap: "round" })] }));
    }
    const endo = kind === 'endothermic';
    const startY = endo ? 80 : 54;
    const endY = endo ? 48 : 84;
    const peakY = 18;
    const curve = `M22 ${startY}H44C62 ${startY} 70 ${peakY} 92 ${peakY}C114 ${peakY} 124 ${endY} 142 ${endY}H168`;
    return glyph(184, 114, _jsxs("g", { children: [_jsx("path", { d: "M22 10V98H174m-6-3.5 6 3.5-6 3.5M18.5 16 22 10 25.5 16", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("text", { x: 11, y: 18, fontSize: 11, fontWeight: 600, fill: "#506583", children: "E" }), _jsx("line", { x1: 44, y1: startY, x2: 150, y2: startY, stroke: "#b6c3d5", strokeWidth: 1.1, strokeDasharray: "3 3" }), _jsx("line", { x1: 92, y1: peakY, x2: 92, y2: startY, stroke: coral, strokeWidth: 1.3, strokeDasharray: "3 2.5" }), _jsx("text", { x: 96, y: (peakY + startY) / 2 + 3, fontSize: 11, fontWeight: 600, fill: coral, children: "Ea" }), _jsx("line", { x1: 154, y1: startY, x2: 154, y2: endY, stroke: violet, strokeWidth: 1.8 }), _jsx("text", { x: 158, y: (startY + endY) / 2 + 4, fontSize: 11, fontWeight: 600, fill: violet, children: "\u0394H" }), _jsx("path", { d: curve, fill: "none", stroke: blue, strokeWidth: 2.5, strokeLinecap: "round" }), kind === 'catalyzed' && _jsx("path", { d: `M44 ${startY}C62 ${startY} 72 38 92 38C112 38 124 ${endY} 142 ${endY}`, fill: "none", stroke: teal, strokeWidth: 2.2, strokeDasharray: "5 3", strokeLinecap: "round" })] }));
});
const Labware = defineFigurePart('Labware', 'Lab glassware or apparatus.', z.object({
    label,
    kind: z.enum(['beaker', 'flask', 'test_tube', 'burette', 'pipette', 'funnel', 'condenser', 'petri_dish']).optional(),
}), ({ kind = 'beaker' }) => {
    switch (kind) {
        case 'flask':
            return glyph(92, 96, _jsxs("g", { strokeLinejoin: "round", strokeLinecap: "round", children: [_jsx("path", { d: "M23 64L39 36H53L69 64C74 73 70 84 60 84H32C22 84 18 73 23 64Z", fill: "#dff3f2" }), _jsx("path", { d: "M35 12H57M39 12V34L20 68C16 76 21 84 30 84H62C71 84 76 76 72 68L53 34V12", fill: "none", stroke: ink, strokeWidth: 2.2 }), _jsx("path", { d: "M25 60Q46 64 67 60", fill: "none", stroke: teal, strokeWidth: 1.8 }), _jsx("circle", { cx: 40, cy: 72, r: 2.2, fill: teal, opacity: 0.65 }), _jsx("circle", { cx: 53, cy: 69, r: 1.8, fill: teal, opacity: 0.65 })] }));
        case 'test_tube':
            return glyph(72, 96, _jsxs("g", { strokeLinecap: "round", children: [_jsx("path", { d: "M26 42H46V74A10 10 0 0 1 26 74Z", fill: "#e5edff" }), _jsx("path", { d: "M22 14H50M26 14V74A10 10 0 0 0 46 74V14", fill: "none", stroke: ink, strokeWidth: 2.2 }), _jsx("path", { d: "M26 42Q36 45 46 42", fill: "none", stroke: blue, strokeWidth: 1.8 }), [28, 36, 44, 52, 60].map(y => _jsx("line", { x1: 40, y1: y, x2: 46, y2: y, stroke: ink, strokeWidth: 1.2, opacity: 0.5 }, y))] }));
        case 'burette':
            return glyph(72, 104, _jsxs("g", { strokeLinecap: "round", children: [_jsx("rect", { x: 30, y: 24, width: 12, height: 44, fill: "#dff3f2" }), _jsx("path", { d: "M27 10H45M30 10V70L34 80V94M42 10V70L38 80V94", fill: "none", stroke: ink, strokeWidth: 2 }), [20, 28, 36, 44, 52, 60].map(y => _jsx("line", { x1: 30, y1: y, x2: 36, y2: y, stroke: ink, strokeWidth: 1.2 }, y)), _jsx("rect", { x: 25, y: 73, width: 22, height: 5, rx: 2, fill: coral }), _jsx("circle", { cx: 36, cy: 98, r: 2.4, fill: teal })] }));
        case 'pipette':
            return glyph(116, 60, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M12 30H42C47 22 65 22 70 30H94L106 30", fill: "none", stroke: ink, strokeWidth: 2.2 }), _jsx("path", { d: "M40 26C46 18 66 18 72 26V34C66 42 46 42 40 34Z", fill: "#efeafe", stroke: violet, strokeWidth: 2 }), _jsx("rect", { x: 12, y: 27, width: 28, height: 6, rx: 2, fill: "#f1f6fe", stroke: ink, strokeWidth: 1.6 }), _jsx("path", { d: "M72 27H94L106 30L94 33H72Z", fill: "#efeafe", stroke: ink, strokeWidth: 1.6 })] }));
        case 'funnel':
            return glyph(88, 92, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("polygon", { points: "16,18 72,18 48,54 48,80 40,84 40,54", fill: "#f1f6fe", stroke: ink, strokeWidth: 2.2 }), _jsx("line", { x1: 24, y1: 24, x2: 64, y2: 24, stroke: blue, strokeWidth: 1.5, strokeDasharray: "4 3" })] }));
        case 'condenser':
            return glyph(132, 64, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("rect", { x: 26, y: 16, width: 80, height: 32, rx: 6, fill: "#e5f4f4", stroke: teal, strokeWidth: 2 }), _jsx("path", { d: "M8 32H124", stroke: ink, strokeWidth: 6 }), _jsx("path", { d: "M8 32H124", stroke: "white", strokeWidth: 2.6 }), _jsx("path", { d: "M38 16V6M94 48V58", stroke: teal, strokeWidth: 2.4 }), _jsx("path", { d: "M34 10l4-4 4 4M90 54l4 4 4-4", fill: "none", stroke: teal, strokeWidth: 1.6 })] }));
        case 'petri_dish':
            return glyph(112, 74, _jsxs("g", { children: [_jsx("ellipse", { cx: 56, cy: 42, rx: 44, ry: 21, fill: "#fef6e4", stroke: ink, strokeWidth: 2 }), _jsx("ellipse", { cx: 56, cy: 36, rx: 44, ry: 21, fill: "#fffdf6", fillOpacity: 0.65, stroke: ink, strokeWidth: 2 }), _jsx("path", { d: "M12 36v6M100 36v6", stroke: ink, strokeWidth: 2 }), [[38, 34, 4.2, coral], [54, 41, 5, gold], [70, 33, 3.8, teal], [62, 28, 3.2, coral], [46, 27, 2.8, gold]].map(([cx, cy, r, c], i) => _jsx("circle", { cx: cx, cy: cy, r: r, fill: c, opacity: 0.85 }, i))] }));
        default:
            // beaker
            return glyph(92, 92, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("rect", { x: 22, y: 42, width: 48, height: 38, rx: 4, fill: "#e5edff" }), _jsx("path", { d: "M16 14H22V76C22 80 25 82 29 82H63C67 82 70 80 70 76V14H74", fill: "none", stroke: ink, strokeWidth: 2.2 }), _jsx("path", { d: "M22 42Q46 46 70 42", fill: "none", stroke: blue, strokeWidth: 1.9 }), [28, 40, 52, 64].map(y => _jsx("line", { x1: 58, y1: y, x2: 70, y2: y, stroke: ink, strokeWidth: 1.3, opacity: 0.55 }, y))] }));
    }
});
const Bond = defineFigurePart('Bond', 'Chemical bond schematic.', z.object({ label, kind: z.enum(['covalent', 'ionic', 'hydrogen', 'metallic', 'pi_bond']).optional() }), ({ kind = 'covalent' }) => {
    switch (kind) {
        case 'ionic':
            return glyph(136, 78, _jsxs("g", { children: [_jsx("circle", { cx: 34, cy: 42, r: 20, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("text", { x: 34, y: 47, textAnchor: "middle", fontSize: 14, fontWeight: 700, fill: coral, children: "+" }), _jsx("circle", { cx: 102, cy: 42, r: 22, fill: "#dbe8fd", stroke: blue, strokeWidth: 2 }), _jsx("text", { x: 102, y: 47, textAnchor: "middle", fontSize: 16, fontWeight: 700, fill: blue, children: "\u2212" }), _jsx("path", { d: "M46 20Q68 4 90 20m-7-1 7 1-2-7", fill: "none", stroke: gold, strokeWidth: 2, strokeLinecap: "round" }), _jsx("circle", { cx: 68, cy: 12, r: 3.5, fill: blue })] }));
        case 'hydrogen':
            return glyph(140, 68, _jsxs("g", { children: [_jsx("circle", { cx: 26, cy: 34, r: 15, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("text", { x: 26, y: 39, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: coral, children: "O" }), _jsx("line", { x1: 41, y1: 34, x2: 55, y2: 34, stroke: ink, strokeWidth: 2.5 }), _jsx("circle", { cx: 65, cy: 34, r: 10, fill: "#f1f6fe", stroke: ink, strokeWidth: 1.8 }), _jsx("text", { x: 65, y: 38, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: ink, children: "H" }), _jsx("line", { x1: 77, y1: 34, x2: 98, y2: 34, stroke: teal, strokeWidth: 2.4, strokeDasharray: "4 3.5" }), _jsx("circle", { cx: 114, cy: 34, r: 15, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("text", { x: 114, y: 39, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: coral, children: "O" })] }));
        case 'metallic':
            return glyph(132, 82, _jsxs("g", { children: [_jsx("rect", { x: 8, y: 10, width: 116, height: 62, rx: 8, fill: "#eef5fe", stroke: blue, strokeWidth: 1.4 }), [[32, 28], [66, 28], [100, 28], [32, 54], [66, 54], [100, 54]].map(([cx, cy], i) => _jsxs("g", { children: [_jsx("circle", { cx: cx, cy: cy, r: 10, fill: "#fceae5", stroke: coral, strokeWidth: 1.6 }), _jsx("text", { x: cx, y: cy + 4, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: coral, children: "+" })] }, i)), [[18, 41], [49, 20], [83, 41], [49, 62], [83, 18], [114, 41]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 2.8, fill: blue }, 'e' + i))] }));
        case 'pi_bond':
            return glyph(124, 92, _jsxs("g", { children: [[40, 84].map(cx => _jsxs("g", { transform: `translate(${cx} 46)`, children: [_jsx("path", { d: "M0 0C-13 -11 -11 -32 0 -32C11 -32 13 -11 0 0Z", fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("path", { d: "M0 0C-13 11 -11 32 0 32C11 32 13 11 0 0Z", fill: "#fceae5", stroke: coral, strokeWidth: 1.8 })] }, cx)), _jsx("line", { x1: 40, y1: 46, x2: 84, y2: 46, stroke: ink, strokeWidth: 2.5 }), _jsx("path", { d: "M40 22H84M40 70H84", stroke: violet, strokeWidth: 2, strokeDasharray: "4 3" }), _jsx("circle", { cx: 40, cy: 46, r: 3.5, fill: ink }), _jsx("circle", { cx: 84, cy: 46, r: 3.5, fill: ink })] }));
        default:
            // covalent shared electron pair
            return glyph(132, 82, _jsxs("g", { children: [_jsx("circle", { cx: 46, cy: 41, r: 28, fill: blue, fillOpacity: 0.12, stroke: blue, strokeWidth: 2 }), _jsx("circle", { cx: 86, cy: 41, r: 28, fill: teal, fillOpacity: 0.12, stroke: teal, strokeWidth: 2 }), _jsx("circle", { cx: 42, cy: 41, r: 6, fill: coral }), _jsx("circle", { cx: 90, cy: 41, r: 6, fill: coral }), _jsx("circle", { cx: 66, cy: 35, r: 3.5, fill: blue }), _jsx("circle", { cx: 66, cy: 47, r: 3.5, fill: teal })] }));
    }
});
const Electrochemistry = defineFigurePart('Electrochemistry', 'Electrochemical cell schematic.', z.object({ label, kind: z.enum(['galvanic', 'electrolytic', 'fuel_cell', 'battery_cell']).optional() }), ({ kind = 'galvanic' }) => {
    switch (kind) {
        case 'electrolytic':
            return glyph(136, 94, _jsxs("g", { children: [_jsx("rect", { x: 22, y: 36, width: 92, height: 50, rx: 5, fill: "#e8f5f5", stroke: ink, strokeWidth: 2 }), _jsx("rect", { x: 36, y: 28, width: 12, height: 44, rx: 2, fill: "#f7c8bc", stroke: coral, strokeWidth: 1.8 }), _jsx("rect", { x: 88, y: 28, width: 12, height: 44, rx: 2, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("path", { d: "M42 28V14H60M76 14H94V28", fill: "none", stroke: ink, strokeWidth: 2 }), _jsx("line", { x1: 62, y1: 7, x2: 62, y2: 21, stroke: coral, strokeWidth: 2.5 }), _jsx("line", { x1: 74, y1: 10, x2: 74, y2: 18, stroke: blue, strokeWidth: 2.5 }), _jsx("text", { x: 42, y: 55, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: coral, children: "+" }), _jsx("text", { x: 94, y: 55, textAnchor: "middle", fontSize: 12, fontWeight: 700, fill: blue, children: "\u2212" })] }));
        case 'fuel_cell':
            return glyph(142, 90, _jsxs("g", { children: [_jsx("rect", { x: 26, y: 16, width: 28, height: 58, rx: 4, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("rect", { x: 54, y: 16, width: 34, height: 58, fill: "#fef4de", stroke: gold, strokeWidth: 1.8 }), _jsx("rect", { x: 88, y: 16, width: 28, height: 58, rx: 4, fill: "#fceae5", stroke: coral, strokeWidth: 1.8 }), _jsx("path", { d: "M40 16V8H102V16", fill: "none", stroke: ink, strokeWidth: 2 }), _jsx("path", { d: "M58 45H84m-5-3.5 5 3.5-5 3.5", fill: "none", stroke: gold, strokeWidth: 2 }), _jsx("text", { x: 14, y: 48, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: blue, children: "H\u2082" }), _jsx("text", { x: 128, y: 48, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: coral, children: "O\u2082" }), _jsx("text", { x: 71, y: 36, textAnchor: "middle", fontSize: 10, fontWeight: 700, fill: ink, children: "H\u207A" })] }));
        case 'battery_cell':
            return glyph(140, 86, _jsxs("g", { children: [_jsx("rect", { x: 14, y: 20, width: 32, height: 52, rx: 4, fill: "#e5edff", stroke: blue, strokeWidth: 2 }), _jsx("rect", { x: 46, y: 20, width: 48, height: 52, fill: "#f7fafe", stroke: "#9db2cd", strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsx("rect", { x: 94, y: 20, width: 32, height: 52, rx: 4, fill: "#fceae5", stroke: coral, strokeWidth: 2 }), _jsx("path", { d: "M30 20V10H110V20", fill: "none", stroke: ink, strokeWidth: 2 }), _jsx("path", { d: "M54 46H86m-5-3.5 5 3.5-5 3.5", fill: "none", stroke: teal, strokeWidth: 2.2 }), _jsx("text", { x: 70, y: 38, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: teal, children: "Li\u207A" }), _jsx("text", { x: 30, y: 50, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: blue, children: "\u2212" }), _jsx("text", { x: 110, y: 50, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: coral, children: "+" })] }));
        default:
            // galvanic cell with salt bridge
            return glyph(152, 96, _jsxs("g", { children: [_jsx("rect", { x: 12, y: 40, width: 52, height: 46, rx: 4, fill: "#eef4ff", stroke: ink, strokeWidth: 1.8 }), _jsx("rect", { x: 88, y: 40, width: 52, height: 46, rx: 4, fill: "#e8f5f5", stroke: ink, strokeWidth: 1.8 }), _jsx("path", { d: "M50 62V30C50 24 102 24 102 30V62", fill: "none", stroke: "#fef4de", strokeWidth: 10 }), _jsx("path", { d: "M50 62V30C50 24 102 24 102 30V62", fill: "none", stroke: gold, strokeWidth: 2 }), _jsx("rect", { x: 24, y: 30, width: 10, height: 42, rx: 2, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("rect", { x: 118, y: 30, width: 10, height: 42, rx: 2, fill: "#f7c8bc", stroke: coral, strokeWidth: 1.8 }), _jsx("path", { d: "M29 30V12H123V30", fill: "none", stroke: ink, strokeWidth: 2 }), _jsx("circle", { cx: 76, cy: 12, r: 8, fill: "white", stroke: ink, strokeWidth: 1.6 }), _jsx("text", { x: 76, y: 16, textAnchor: "middle", fontSize: 10, fontWeight: 700, fill: violet, children: "V" })] }));
    }
});
const PeriodicTile = defineFigurePart('PeriodicTile', 'Periodic table element tile.', z.object({
    label,
    symbol: z.string().min(1).max(4),
    number: z.number().int().min(1).max(118).optional(),
    mass: z.string().optional(),
}), ({ symbol: sym, number, mass }) => glyph(84, 88, _jsxs("g", { children: [_jsx("rect", { x: 6, y: 6, width: 72, height: 76, rx: 8, fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), number != null && _jsx("text", { x: 14, y: 22, fontSize: 11.5, fontWeight: 700, fill: blue, children: number }), _jsx("text", { x: 42, y: 53, textAnchor: "middle", fontSize: 28, fontWeight: 700, fill: ink, children: sym }), mass && _jsx("text", { x: 42, y: 73, textAnchor: "middle", fontSize: 10.5, fill: "#506583", children: mass.slice(0, 8) })] })));
export const chemistry = [
    Molecule, Formula, PeriodicTile, Atom, Orbital, Bond, ReactionEnergy, Electrochemistry, Labware,
];
