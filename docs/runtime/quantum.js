import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet } from './parts.js';
const QuantumGate = defineFigurePart('QuantumGate', 'Quantum circuit gate symbol (ports: in, out; for cnot/swap: control, target, control_out, target_out).', z.object({
    label,
    kind: z.enum(['h', 'x', 'y', 'z', 's', 't', 'cnot', 'swap', 'measure', 'rx']).optional(),
}), ({ kind = 'h' }, ctx) => {
    const vertical = ctx.direction === 'TB' || ctx.direction === 'BT';
    if (kind === 'cnot') {
        if (vertical) {
            const vPorts = {
                control: { x: 24, y: 8, side: 'top' },
                target: { x: 64, y: 8, side: 'top' },
                in1: { x: 24, y: 8, side: 'top' },
                in2: { x: 64, y: 8, side: 'top' },
                control_out: { x: 24, y: 88, side: 'bottom' },
                target_out: { x: 64, y: 88, side: 'bottom' },
                out1: { x: 24, y: 88, side: 'bottom' },
                out2: { x: 64, y: 88, side: 'bottom' },
            };
            return glyph(88, 96, _jsxs("g", { stroke: ink, strokeWidth: 2.2, fill: "none", children: [_jsx("line", { x1: 24, y1: 8, x2: 24, y2: 88 }), _jsx("line", { x1: 64, y1: 8, x2: 64, y2: 88 }), _jsx("line", { x1: 24, y1: 48, x2: 76, y2: 48, stroke: blue, strokeWidth: 2.4 }), _jsx("circle", { cx: 24, cy: 48, r: 5.5, fill: blue, stroke: "none" }), _jsx("circle", { cx: 64, cy: 48, r: 12, fill: "white", stroke: blue, strokeWidth: 2.4 }), _jsx("line", { x1: 64, y1: 36, x2: 64, y2: 60, stroke: blue, strokeWidth: 2.4 })] }), vPorts);
        }
        const hPorts = {
            control: { x: 8, y: 24, side: 'left' },
            target: { x: 8, y: 64, side: 'left' },
            in1: { x: 8, y: 24, side: 'left' },
            in2: { x: 8, y: 64, side: 'left' },
            control_out: { x: 96, y: 24, side: 'right' },
            target_out: { x: 96, y: 64, side: 'right' },
            out1: { x: 96, y: 24, side: 'right' },
            out2: { x: 96, y: 64, side: 'right' },
        };
        return glyph(104, 88, _jsxs("g", { stroke: ink, strokeWidth: 2.2, fill: "none", children: [_jsx("line", { x1: 8, y1: 24, x2: 96, y2: 24 }), _jsx("line", { x1: 8, y1: 64, x2: 96, y2: 64 }), _jsx("line", { x1: 52, y1: 24, x2: 52, y2: 76, stroke: blue, strokeWidth: 2.4 }), _jsx("circle", { cx: 52, cy: 24, r: 5.5, fill: blue, stroke: "none" }), _jsx("circle", { cx: 52, cy: 64, r: 12, fill: "white", stroke: blue, strokeWidth: 2.4 }), _jsx("line", { x1: 40, y1: 64, x2: 64, y2: 64, stroke: blue, strokeWidth: 2.4 })] }), hPorts);
    }
    if (kind === 'swap') {
        if (vertical) {
            const vPorts = {
                in1: { x: 24, y: 8, side: 'top' },
                in2: { x: 64, y: 8, side: 'top' },
                out1: { x: 24, y: 88, side: 'bottom' },
                out2: { x: 64, y: 88, side: 'bottom' },
            };
            return glyph(88, 96, _jsxs("g", { stroke: ink, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", children: [_jsx("line", { x1: 24, y1: 8, x2: 24, y2: 88 }), _jsx("line", { x1: 64, y1: 8, x2: 64, y2: 88 }), _jsx("line", { x1: 24, y1: 48, x2: 64, y2: 48, stroke: violet, strokeWidth: 2.4 }), _jsx("path", { d: "M16 40L32 56M32 40L16 56M56 40L72 56M72 40L56 56", stroke: violet, strokeWidth: 2.4 })] }), vPorts);
        }
        const hPorts = {
            in1: { x: 8, y: 24, side: 'left' },
            in2: { x: 8, y: 64, side: 'left' },
            out1: { x: 96, y: 24, side: 'right' },
            out2: { x: 96, y: 64, side: 'right' },
        };
        return glyph(104, 88, _jsxs("g", { stroke: ink, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", children: [_jsx("line", { x1: 8, y1: 24, x2: 96, y2: 24 }), _jsx("line", { x1: 8, y1: 64, x2: 96, y2: 64 }), _jsx("line", { x1: 52, y1: 24, x2: 52, y2: 64, stroke: violet, strokeWidth: 2.4 }), _jsx("path", { d: "M44 16L60 32M60 16L44 32M44 56L60 72M60 56L44 72", stroke: violet, strokeWidth: 2.4 })] }), hPorts);
    }
    if (kind === 'measure') {
        if (vertical) {
            return glyph(84, 86, _jsxs("g", { stroke: ink, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", children: [_jsx("line", { x1: 42, y1: 4, x2: 42, y2: 19 }), _jsx("line", { x1: 39, y1: 67, x2: 39, y2: 82, strokeWidth: 1.6 }), _jsx("line", { x1: 45, y1: 67, x2: 45, y2: 82, strokeWidth: 1.6 }), _jsx("rect", { x: 16, y: 19, width: 52, height: 48, rx: 7, fill: "#fef4de", stroke: gold }), _jsx("path", { d: "M26 55A16 16 0 0 1 58 55", stroke: ink, strokeWidth: 2 }), _jsx("path", { d: "M42 55L54 33m-6 2 6-2 0 6", stroke: coral, strokeWidth: 2 })] }), { in: { x: 42, y: 4, side: 'top' }, out: { x: 42, y: 82, side: 'bottom' } });
        }
        return glyph(104, 68, _jsxs("g", { stroke: ink, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", children: [_jsx("line", { x1: 6, y1: 34, x2: 26, y2: 34 }), _jsx("line", { x1: 78, y1: 31, x2: 98, y2: 31, strokeWidth: 1.6 }), _jsx("line", { x1: 78, y1: 37, x2: 98, y2: 37, strokeWidth: 1.6 }), _jsx("rect", { x: 26, y: 10, width: 52, height: 48, rx: 7, fill: "#fef4de", stroke: gold }), _jsx("path", { d: "M36 46A16 16 0 0 1 68 46", stroke: ink, strokeWidth: 2 }), _jsx("path", { d: "M52 46L64 24m-6 2 6-2 0 6", stroke: coral, strokeWidth: 2 })] }), { in: { x: 6, y: 34, side: 'left' }, out: { x: 98, y: 34, side: 'right' } });
    }
    const labels = {
        h: { text: 'H', fill: '#eef4ff', stroke: blue },
        x: { text: 'X', fill: '#fceae5', stroke: coral },
        y: { text: 'Y', fill: '#efeafe', stroke: violet },
        z: { text: 'Z', fill: '#dff3f2', stroke: teal },
        s: { text: 'S', fill: '#fef4de', stroke: gold },
        t: { text: 'T', fill: '#fef4de', stroke: gold },
        rx: { text: 'Rx', fill: '#efeafe', stroke: violet },
    };
    const st = labels[kind] ?? labels.h;
    if (vertical) {
        return glyph(84, 86, _jsxs("g", { children: [_jsx("line", { x1: 42, y1: 4, x2: 42, y2: 19, stroke: ink, strokeWidth: 2.2 }), _jsx("line", { x1: 42, y1: 67, x2: 42, y2: 82, stroke: ink, strokeWidth: 2.2 }), _jsx("rect", { x: 18, y: 19, width: 48, height: 48, rx: 7, fill: st.fill, stroke: st.stroke, strokeWidth: 2.3 }), _jsx("text", { x: 42, y: 50, textAnchor: "middle", fontSize: 20, fontWeight: 700, fill: st.stroke, children: st.text })] }), { in: { x: 42, y: 4, side: 'top' }, out: { x: 42, y: 82, side: 'bottom' } });
    }
    return glyph(104, 68, _jsxs("g", { children: [_jsx("line", { x1: 6, y1: 34, x2: 28, y2: 34, stroke: ink, strokeWidth: 2.2 }), _jsx("line", { x1: 76, y1: 34, x2: 98, y2: 34, stroke: ink, strokeWidth: 2.2 }), _jsx("rect", { x: 28, y: 10, width: 48, height: 48, rx: 7, fill: st.fill, stroke: st.stroke, strokeWidth: 2.3 }), _jsx("text", { x: 52, y: 41, textAnchor: "middle", fontSize: 20, fontWeight: 700, fill: st.stroke, children: st.text })] }), { in: { x: 6, y: 34, side: 'left' }, out: { x: 98, y: 34, side: 'right' } });
});
const BlochSphere = defineFigurePart('BlochSphere', 'Single-qubit Bloch sphere state vector.', z.object({
    label,
    state: z.enum(['zero', 'one', 'plus', 'minus', 'i_plus', 'superposition']).optional(),
}), ({ state = 'superposition' }) => {
    const vectors = {
        zero: [0, -34, '|0⟩'],
        one: [0, 34, '|1⟩'],
        plus: [-22, 11, '|+⟩'],
        minus: [22, -11, '|−⟩'],
        i_plus: [34, 0, '|+i⟩'],
        superposition: [22, -24, '|ψ⟩'],
    };
    const [vx, vy, tag] = vectors[state] ?? vectors.superposition;
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len;
    const tipX = vx, tipY = vy;
    const leftX = tipX - ux * 8 - uy * 4.5, leftY = tipY - uy * 8 + ux * 4.5;
    const rightX = tipX - ux * 8 + uy * 4.5, rightY = tipY - uy * 8 - ux * 4.5;
    return glyph(116, 112, _jsxs("g", { transform: "translate(58 56)", children: [_jsx("circle", { r: 36, fill: "#f4f8fe", stroke: blue, strokeWidth: 1.8 }), _jsx("ellipse", { rx: 36, ry: 11, fill: "none", stroke: "#9db2cd", strokeWidth: 1.3, strokeDasharray: "4 3" }), _jsx("path", { d: "M-36 0A36 11 0 0 0 36 0", fill: "none", stroke: "#9db2cd", strokeWidth: 1.4 }), _jsx("line", { x1: 0, y1: -44, x2: 0, y2: 44, stroke: "#9db2cd", strokeWidth: 1.2 }), _jsx("line", { x1: -42, y1: 0, x2: 42, y2: 0, stroke: "#9db2cd", strokeWidth: 1.2 }), _jsx("text", { x: 0, y: -46, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: ink, children: "|0\u27E9" }), _jsx("text", { x: 0, y: 53, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: ink, children: "|1\u27E9" }), _jsx("line", { x1: 0, y1: 0, x2: tipX - ux * 4, y2: tipY - uy * 4, stroke: coral, strokeWidth: 2.6, strokeLinecap: "round" }), _jsx("polygon", { points: `${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`, fill: coral }), _jsx("circle", { r: 2.8, fill: ink }), state === 'superposition' && _jsx("text", { x: vx + 11, y: vy - 3, fontSize: 11, fontWeight: 700, fill: coral, children: tag })] }));
});
const QubitState = defineFigurePart('QubitState', 'Qubit |0⟩/|1⟩ probability bars from optional amplitudes alpha, beta.', z.object({
    label,
    alpha: z.number().min(0).max(1).optional(),
    beta: z.number().min(0).max(1).optional(),
}), ({ alpha = 0.707, beta = 0.707 }) => {
    const a2 = alpha * alpha, b2 = beta * beta;
    const sum = a2 + b2 || 1;
    const p0 = a2 / sum, p1 = b2 / sum;
    const h0 = Math.max(4, p0 * 54), h1 = Math.max(4, p1 * 54);
    return glyph(124, 96, _jsxs("g", { children: [_jsx("line", { x1: 16, y1: 74, x2: 108, y2: 74, stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("rect", { x: 26, y: 74 - h0, width: 28, height: h0, rx: 4, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("rect", { x: 70, y: 74 - h1, width: 28, height: h1, rx: 4, fill: "#efeafe", stroke: violet, strokeWidth: 1.8 }), _jsxs("text", { x: 40, y: 74 - h0 - 5, textAnchor: "middle", fontSize: 10.5, fontWeight: 600, fill: blue, children: [Math.round(p0 * 100), "%"] }), _jsxs("text", { x: 84, y: 74 - h1 - 5, textAnchor: "middle", fontSize: 10.5, fontWeight: 600, fill: violet, children: [Math.round(p1 * 100), "%"] }), _jsx("text", { x: 40, y: 89, textAnchor: "middle", fontSize: 11.5, fontWeight: 700, fill: ink, children: "|0\u27E9" }), _jsx("text", { x: 84, y: 89, textAnchor: "middle", fontSize: 11.5, fontWeight: 700, fill: ink, children: "|1\u27E9" })] }));
});
const Feynman = defineFigurePart('Feynman', 'Feynman particle interaction diagram.', z.object({
    label,
    kind: z.enum(['qed', 'annihilation', 'beta_decay', 'compton']).optional(),
}), ({ kind = 'qed' }) => {
    switch (kind) {
        case 'annihilation':
            return glyph(144, 92, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M16 18L46 46L16 74", fill: "none", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M46 46q6-8 12 0t12 0t12 0t16 0", fill: "none", stroke: gold, strokeWidth: 2.4 }), _jsx("path", { d: "M128 18L98 46L128 74", fill: "none", stroke: violet, strokeWidth: 2.2 }), _jsx("circle", { cx: 46, cy: 46, r: 3.5, fill: ink }), _jsx("circle", { cx: 98, cy: 46, r: 3.5, fill: ink }), _jsx("text", { x: 14, y: 14, fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207B" }), _jsx("text", { x: 14, y: 86, fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207A" }), _jsx("text", { x: 72, y: 35, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: gold, children: "\u03B3" }), _jsx("text", { x: 122, y: 14, fontSize: 10.5, fontWeight: 700, fill: violet, children: "\u03BC\u207B" }), _jsx("text", { x: 122, y: 86, fontSize: 10.5, fontWeight: 700, fill: violet, children: "\u03BC\u207A" })] }));
        case 'beta_decay':
            return glyph(148, 96, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M14 68L56 54L130 74", fill: "none", stroke: ink, strokeWidth: 2.3 }), _jsx("path", { d: "M56 54L92 34", fill: "none", stroke: coral, strokeWidth: 2.2, strokeDasharray: "5 3.5" }), _jsx("path", { d: "M130 16L92 34L130 48", fill: "none", stroke: blue, strokeWidth: 2.1 }), _jsx("circle", { cx: 56, cy: 54, r: 3.5, fill: ink }), _jsx("circle", { cx: 92, cy: 34, r: 3.5, fill: coral }), _jsx("text", { x: 14, y: 82, fontSize: 10.5, fontWeight: 700, fill: ink, children: "n" }), _jsx("text", { x: 132, y: 82, fontSize: 10.5, fontWeight: 700, fill: ink, children: "p\u207A" }), _jsx("text", { x: 68, y: 38, fontSize: 10.5, fontWeight: 700, fill: coral, children: "W\u207B" }), _jsx("text", { x: 132, y: 20, fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207B" }), _jsx("text", { x: 132, y: 54, fontSize: 10.5, fontWeight: 700, fill: teal, children: "\u03BD\u0304\u2091" })] }));
        case 'compton':
            return glyph(144, 92, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M14 70L48 52H96L130 70", fill: "none", stroke: blue, strokeWidth: 2.3 }), _jsx("path", { d: "M16 20q7 4 4 11t4 11t4 10", fill: "none", stroke: gold, strokeWidth: 2.3 }), _jsx("path", { d: "M96 52q5-7 11-4t11-4t10-16", fill: "none", stroke: gold, strokeWidth: 2.3 }), _jsx("circle", { cx: 48, cy: 52, r: 3.5, fill: ink }), _jsx("circle", { cx: 96, cy: 52, r: 3.5, fill: ink }), _jsx("text", { x: 14, y: 84, fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207B" }), _jsx("text", { x: 128, y: 84, fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207B" }), _jsx("text", { x: 14, y: 16, fontSize: 11, fontWeight: 700, fill: gold, children: "\u03B3" }), _jsx("text", { x: 126, y: 20, fontSize: 11, fontWeight: 700, fill: gold, children: "\u03B3\u2032" })] }));
        default:
            return glyph(140, 96, _jsxs("g", { strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M22 82L48 48L22 14", fill: "none", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M118 82L92 48L118 14", fill: "none", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M48 48q5.5-8 11 0t11 0t11 0t11 0", fill: "none", stroke: gold, strokeWidth: 2.4 }), _jsx("circle", { cx: 48, cy: 48, r: 3.5, fill: ink }), _jsx("circle", { cx: 92, cy: 48, r: 3.5, fill: ink }), _jsx("text", { x: 70, y: 36, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: gold, children: "\u03B3" }), _jsx("text", { x: 12, y: 14, textAnchor: "end", fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207B" }), _jsx("text", { x: 128, y: 14, textAnchor: "start", fontSize: 10.5, fontWeight: 700, fill: blue, children: "e\u207B" })] }));
    }
});
export const quantum = [QuantumGate, BlochSphere, QubitState, Feynman];
