import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, symbol, teal, violet } from './parts.js';
function grid(rows, cols, size, fill, values) {
    return Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => _jsx("rect", { x: j * size, y: i * size, width: size - 1, height: size - 1, rx: size / 6, fill: fill, fillOpacity: values ? values[i]?.[j] ?? 0 : 0.65 }, i + ':' + j)));
}
const Attention = defineFigurePart('Attention', 'Attention heatmap (weights in [0,1], optional token labels).', z.object({
    label,
    weights: z.array(z.array(z.number().min(0).max(1))).optional(),
    tokens: z.array(z.string()).optional(),
}), ({ weights, tokens }) => {
    const rows = weights?.length || tokens?.length || 6;
    const cols = weights?.reduce((n, row) => Math.max(n, row.length), 0) || tokens?.length || 6;
    const hasTokens = Boolean(tokens?.length);
    const maxTokenLen = hasTokens ? Math.max(...tokens.map(t => t.length)) : 0;
    const unit = Math.max(14, Math.min(26, 92 / Math.max(rows, cols)));
    const gridW = cols * unit;
    const gridH = rows * unit;
    const leftPad = hasTokens ? Math.min(68, Math.max(24, maxTokenLen * 7.5 + 8)) : 4;
    const rightPad = hasTokens ? Math.min(48, Math.max(12, maxTokenLen * 5.5)) : 8;
    const topPad = hasTokens ? Math.min(54, Math.max(22, maxTokenLen * 6 + 8)) : 4;
    const width = Math.ceil(leftPad + gridW + rightPad);
    const height = Math.ceil(topPad + gridH + 8);
    return glyph(width, height, _jsx("g", { children: _jsxs("g", { transform: `translate(${leftPad} ${topPad})`, children: [_jsx("rect", { x: -3, y: -3, width: gridW + 5, height: gridH + 5, rx: 4, fill: "#f0edfc" }), grid(rows, cols, unit, violet, weights?.length ? weights : undefined), hasTokens && Array.from({ length: rows }, (_, i) => {
                    const text = tokens[i];
                    if (!text)
                        return null;
                    return _jsx("text", { x: -7, y: i * unit + unit / 2 + 4, textAnchor: "end", fontSize: 11, fill: ink, children: text.length > 8 ? text.slice(0, 7) + '…' : text }, 'r' + i);
                }), hasTokens && Array.from({ length: cols }, (_, j) => {
                    const text = tokens[j];
                    if (!text)
                        return null;
                    const cx = j * unit + unit / 2;
                    return _jsx("text", { transform: `translate(${cx} -7) rotate(-35)`, textAnchor: "start", fontSize: 11, fill: ink, children: text.length > 8 ? text.slice(0, 7) + '…' : text }, 'c' + j);
                })] }) }));
});
const Embedding = symbol('Embedding', 'Token embedding vectors.', _jsx("g", { children: [blue, violet, teal, '#c0762e'].map((color, i) => _jsxs("g", { transform: `translate(2 ${4 + i * 20})`, children: [_jsx("circle", { cx: 7, cy: 7, r: 6, fill: color }), _jsx("path", { d: "M16 7H27m-4-4 4 4-4 4", fill: "none", stroke: ink, strokeWidth: 1.6 }), _jsx("g", { transform: "translate(33 0)", children: grid(1, 5, 14, color) })] }, color)) }));
function visualSpan(dim, min, max) {
    return Math.max(min, Math.min(max, dim));
}
const Tensor = defineFigurePart('Tensor', 'Tensor adapting to 1D/2D/3D+ dims (e.g. [1, 512]).', z.object({ label, dims: z.array(z.number().int().positive()).optional() }), ({ dims: rawDims }) => {
    const dims = rawDims?.length ? rawDims : undefined;
    const dimensions = dims?.join(' × ');
    const dimWidth = (dimensions?.length ?? 0) * 8.5 + 12;
    const rank = dims?.length ?? 3;
    if (rank === 1) {
        const cells = visualSpan(dims[0], 2, 7);
        const cell = 16;
        const barW = cells * cell + 4;
        const width = Math.max(96, barW + 12, dimWidth);
        return glyph(width, 58, _jsxs("g", { children: [_jsxs("g", { transform: `translate(${(width - barW) / 2} 10)`, children: [_jsx("rect", { x: -2, y: -2, width: barW, height: cell + 3, rx: 3, fill: "white", stroke: blue }), grid(1, cells, cell, blue)] }), dimensions && _jsx("text", { x: width / 2, y: 51, textAnchor: "middle", fontSize: 13, fill: ink, children: dimensions })] }));
    }
    if (rank === 2) {
        const rows = visualSpan(dims[0], 2, 5);
        const cols = visualSpan(dims[1], 2, 6);
        const cell = 13;
        const matW = cols * cell + 4;
        const matH = rows * cell + 4;
        const width = Math.max(96, matW + 16, dimWidth);
        const height = matH + 34;
        return glyph(width, height, _jsxs("g", { children: [_jsxs("g", { transform: `translate(${(width - matW) / 2} 8)`, children: [_jsx("rect", { x: -2, y: -2, width: matW, height: matH, rx: 3, fill: "white", stroke: blue }), grid(rows, cols, cell, blue)] }), dimensions && _jsx("text", { x: width / 2, y: matH + 28, textAnchor: "middle", fontSize: 13, fill: ink, children: dimensions })] }));
    }
    const slices = rank >= 4 ? 4 : 3;
    const rows = dims ? visualSpan(dims[rank - 2], 3, 5) : 5;
    const cols = dims ? visualSpan(dims[rank - 1], 3, 6) : 6;
    const cell = 11;
    const faceW = cols * cell + 3;
    const faceH = rows * cell + 3;
    const step = slices === 4 ? 8 : 10;
    const stackW = faceW + (slices - 1) * step;
    const stackH = faceH + (slices - 1) * step;
    const width = Math.max(100, stackW + 12, dimWidth);
    const height = stackH + (dimensions ? 28 : 8);
    return glyph(width, height, _jsxs("g", { children: [_jsx("g", { transform: `translate(${(width - stackW) / 2 + 2} 4)`, children: Array.from({ length: slices }, (_, i) => _jsxs("g", { transform: `translate(${(slices - 1 - i) * step} ${i * step})`, children: [_jsx("rect", { x: -2, y: -1, width: faceW, height: faceH, rx: 3, fill: "white", stroke: i === 0 && rank >= 4 ? violet : blue }), grid(rows, cols, cell, i === 0 && rank >= 4 ? violet : blue)] }, i)) }), dimensions && _jsx("text", { x: width / 2, y: stackH + 22, textAnchor: "middle", fontSize: 13, fill: ink, children: dimensions })] }));
}, { aliases: { shape: 'dims' } });
const TransformerBlock = defineFigurePart('TransformerBlock', 'Transformer stack with residual Add & Norm, optional repeats and cross-attention (automatically aligns internal flow with TB/BT diagram direction).', z.object({
    label,
    repeats: z.number().int().positive().optional(),
    crossAttention: z.boolean().optional(),
    flow: z.enum(['up', 'down']).optional(),
}), ({ repeats, crossAttention, flow }, ctx) => {
    const downward = flow ? flow === 'down' : ctx.direction === 'TB';
    const baseStages = [[crossAttention ? 'Masked Self-Attn' : 'Self-Attn', blue], ['FFN', teal]];
    if (crossAttention)
        baseStages.splice(1, 0, ['Cross-Attn', violet]);
    const stages = downward ? baseStages : baseStages.slice().reverse();
    const step = 56;
    const height = stages.length * step + 18;
    const badge = repeats == null ? '' : '×' + repeats;
    const spinePath = downward
        ? `M89 4V${height - 4}m-4-5 4 5 4-5`
        : `M89 ${height - 2}V4m-4 5 4-5 4 5`;
    return glyph(174 + badge.length * 9, height, _jsxs("g", { fill: ink, fontWeight: 600, children: [_jsx("rect", { x: 1, y: 1, width: 168, height: height - 2, rx: 14, stroke: "#bdcde4", fill: "#f5f8fe" }), _jsx("path", { d: spinePath, stroke: ink, fill: "none", strokeWidth: 1.6 }), stages.map(([name, color], i) => downward
                ? _jsxs("g", { transform: `translate(0 ${i * step + 9})`, children: [_jsx("path", { d: "M89 2H13V41H28m-4-3 4 3-4 3", stroke: color, strokeWidth: 1.5, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("rect", { x: 26, y: 6, width: 126, height: 24, rx: 6, fill: color }), _jsx("text", { x: 89, y: 22, textAnchor: "middle", fontSize: 12, fill: "white", children: name }), _jsx("rect", { x: 30, y: 33, width: 118, height: 18, rx: 5, fill: "#fef6df", stroke: "#d49f2a", strokeWidth: 1.3 }), _jsx("text", { x: 89, y: 45.5, textAnchor: "middle", fontSize: 10.5, fill: "#7d5809", children: "Add & Norm" })] }, name)
                : _jsxs("g", { transform: `translate(0 ${i * step + 11})`, children: [_jsx("path", { d: "M89 50H13V11H28m-4-3 4 3-4 3", stroke: color, strokeWidth: 1.5, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("rect", { x: 30, y: 2, width: 118, height: 18, rx: 5, fill: "#fef6df", stroke: "#d49f2a", strokeWidth: 1.3 }), _jsx("text", { x: 89, y: 14.5, textAnchor: "middle", fontSize: 10.5, fill: "#7d5809", children: "Add & Norm" }), _jsx("rect", { x: 26, y: 24, width: 126, height: 24, rx: 6, fill: color }), _jsx("text", { x: 89, y: 40, textAnchor: "middle", fontSize: 12, fill: "white", children: name })] }, name)), _jsx("text", { x: 174, y: height / 2 + 4, fontSize: 13, children: badge })] }));
});
const NeuralLayer = defineFigurePart('NeuralLayer', 'Neural network layer schematic (dense, conv, pool, norm, softmax, positional encoding, rnn, moe).', z.object({
    label,
    kind: z.enum(['dense', 'conv', 'pool', 'norm', 'softmax', 'positional', 'rnn', 'moe']).optional(),
    units: z.number().int().positive().optional(),
}), ({ kind = 'dense', units }) => {
    switch (kind) {
        case 'conv':
            return glyph(124, 84, _jsxs("g", { children: [_jsxs("g", { transform: "translate(8 14)", children: [_jsx("rect", { x: -2, y: -2, width: 52, height: 52, rx: 3, fill: "#f1f6fe", stroke: blue }), grid(4, 4, 12, blue), _jsx("rect", { x: 11, y: 11, width: 25, height: 25, rx: 2, fill: coral, fillOpacity: 0.25, stroke: coral, strokeWidth: 1.8 })] }), _jsx("path", { d: "M44 25L80 28M44 50L80 42", stroke: coral, strokeWidth: 1.4, strokeDasharray: "3 2.5" }), _jsxs("g", { transform: "translate(80 24)", children: [_jsx("rect", { x: -2, y: -2, width: 34, height: 34, rx: 3, fill: "#fef4de", stroke: teal }), grid(3, 3, 10, teal)] })] }));
        case 'pool':
            return glyph(124, 78, _jsxs("g", { children: [_jsxs("g", { transform: "translate(8 14)", children: [_jsx("rect", { x: -2, y: -2, width: 52, height: 52, rx: 3, fill: "#f1f6fe", stroke: blue }), grid(4, 4, 12, blue), _jsx("rect", { x: -1, y: -1, width: 25, height: 25, fill: "none", stroke: coral, strokeWidth: 1.6 }), _jsx("rect", { x: 24, y: -1, width: 25, height: 25, fill: "none", stroke: teal, strokeWidth: 1.6 }), _jsx("rect", { x: -1, y: 24, width: 25, height: 25, fill: "none", stroke: violet, strokeWidth: 1.6 }), _jsx("rect", { x: 24, y: 24, width: 25, height: 25, fill: "none", stroke: gold, strokeWidth: 1.6 })] }), _jsx("path", { d: "M65 39H79m-5-4 5 4-5 4", fill: "none", stroke: ink, strokeWidth: 1.8, strokeLinecap: "round" }), _jsxs("g", { transform: "translate(85 24)", children: [_jsx("rect", { x: 0, y: 0, width: 14, height: 14, rx: 2, fill: coral, fillOpacity: 0.75 }), _jsx("rect", { x: 15, y: 0, width: 14, height: 14, rx: 2, fill: teal, fillOpacity: 0.75 }), _jsx("rect", { x: 0, y: 15, width: 14, height: 14, rx: 2, fill: violet, fillOpacity: 0.75 }), _jsx("rect", { x: 15, y: 15, width: 14, height: 14, rx: 2, fill: gold, fillOpacity: 0.75 })] })] }));
        case 'norm':
            return glyph(116, 78, _jsxs("g", { children: [_jsx("line", { x1: 10, y1: 62, x2: 106, y2: 62, stroke: "#8194ad", strokeWidth: 1.4 }), _jsx("line", { x1: 58, y1: 14, x2: 58, y2: 62, stroke: "#8194ad", strokeWidth: 1.2, strokeDasharray: "3 3" }), _jsx("path", { d: "M12 61C24 61 30 48 40 48S56 61 72 61", fill: "none", stroke: "#9db2cd", strokeWidth: 2, strokeDasharray: "4 3" }), _jsx("path", { d: "M22 61C38 61 46 18 58 18S78 61 94 61", fill: "#efeafe", fillOpacity: 0.7, stroke: violet, strokeWidth: 2.4 }), _jsx("text", { x: 58, y: 74, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: ink, children: "\u03BC=0, \u03C3=1" })] }));
        case 'softmax': {
            const bars = [14, 24, 46, 18, 10];
            return glyph(116, 78, _jsxs("g", { children: [_jsx("line", { x1: 12, y1: 60, x2: 104, y2: 60, stroke: "#8194ad", strokeWidth: 1.5 }), bars.map((h, i) => (_jsx("rect", { x: 18 + i * 17, y: 60 - h, width: 12, height: h, rx: 2.5, fill: i === 2 ? teal : blue, fillOpacity: i === 2 ? 0.9 : 0.45, stroke: i === 2 ? teal : blue, strokeWidth: 1.2 }, i))), _jsx("text", { x: 58, y: 74, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: ink, children: "\u2211 p\u1D62 = 1" })] }));
        }
        case 'positional':
            return glyph(116, 68, _jsxs("g", { children: [_jsx("circle", { cx: 36, cy: 30, r: 19, fill: "#eef5fe", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M21 30C26 16 31 16 36 30C41 44 46 44 51 30", fill: "none", stroke: blue, strokeWidth: 2.2, strokeLinecap: "round" }), _jsx("line", { x1: 55, y1: 30, x2: 71, y2: 30, stroke: ink, strokeWidth: 1.8 }), _jsx("circle", { cx: 83, cy: 30, r: 12, fill: "#fef6df", stroke: gold, strokeWidth: 2 }), _jsx("path", { d: "M77 30h12M83 24v12", stroke: ink, strokeWidth: 1.8, strokeLinecap: "round" }), _jsx("text", { x: 58, y: 62, textAnchor: "middle", fontSize: 10.5, fontWeight: 600, fill: ink, children: "sin / cos" })] }));
        case 'rnn':
            return glyph(108, 86, _jsxs("g", { children: [_jsx("path", { d: "M74 44C90 44 90 14 54 14C20 14 20 44 34 44m-5-4 5 4-5 4", fill: "none", stroke: teal, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("rect", { x: 34, y: 32, width: 40, height: 36, rx: 8, fill: "#dff3f2", stroke: teal, strokeWidth: 2.2 }), _jsx("text", { x: 54, y: 55, textAnchor: "middle", fontSize: 13, fontWeight: 700, fill: ink, children: "h\u209C" }), _jsx("path", { d: "M54 82V70m-4 5 4-5 4 5", fill: "none", stroke: ink, strokeWidth: 1.8, strokeLinecap: "round" })] }));
        case 'moe':
            return glyph(132, 92, _jsxs("g", { children: [_jsx("rect", { x: 40, y: 8, width: 52, height: 22, rx: 6, fill: "#fef4de", stroke: gold, strokeWidth: 1.8 }), _jsx("text", { x: 66, y: 23, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: ink, children: "Router" }), [[22, true], [52, false], [82, true], [110, false]].map(([x, active], i) => {
                        const cx = x;
                        const on = active;
                        return _jsxs("g", { children: [_jsx("path", { d: `M66 30L${cx} 54`, stroke: on ? violet : '#b6c3d5', strokeWidth: on ? 2 : 1.3, strokeDasharray: on ? undefined : '3 3' }), _jsx("rect", { x: cx - 12, y: 54, width: 24, height: 28, rx: 5, fill: on ? '#efeafe' : '#f5f7fb', stroke: on ? violet : '#9db2cd', strokeWidth: on ? 2 : 1.3 }), _jsxs("text", { x: cx, y: 72, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: on ? violet : '#8194ad', children: ["E", i + 1] })] }, i);
                    })] }));
        default: {
            // dense / MLP
            const n = visualSpan(units ?? 4, 2, 5);
            const h = Math.max(76, n * 18 + 12);
            const ys = (count) => Array.from({ length: count }, (_, i) => (h / (count + 1)) * (i + 1));
            const leftY = ys(n), rightY = ys(Math.max(2, n - 1));
            return glyph(116, h, _jsxs("g", { children: [leftY.map((y1, i) => rightY.map((y2, j) => _jsx("line", { x1: 26, y1: y1, x2: 90, y2: y2, stroke: "#b6c6de", strokeWidth: 1.3 }, `${i}-${j}`))), leftY.map((y, i) => _jsx("circle", { cx: 26, cy: y, r: 6.5, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }, 'l' + i)), rightY.map((y, i) => _jsx("circle", { cx: 90, cy: y, r: 6.5, fill: "#dff3f2", stroke: teal, strokeWidth: 1.8 }, 'r' + i))] }));
        }
    }
});
const DataStructure = defineFigurePart('DataStructure', 'Data structure schematic with optional values.', z.object({
    label,
    kind: z.enum(['array', 'linked_list', 'stack', 'queue', 'tree', 'hash_table']).optional(),
    values: z.array(z.string()).optional(),
}), ({ kind = 'array', values }) => {
    const vals = values?.length ? values.slice(0, 7) : undefined;
    const fmt = (s) => s.length > 5 ? s.slice(0, 4) + '…' : s;
    switch (kind) {
        case 'linked_list': {
            const items = vals?.slice(0, 4) ?? ['A', 'B', 'C'];
            const w = items.length * 46 + 18;
            return glyph(w, 56, _jsxs("g", { children: [items.map((v, i) => {
                        const x = 6 + i * 46;
                        return _jsxs("g", { children: [_jsx("rect", { x: x, y: 14, width: 32, height: 26, rx: 4, fill: "#eef4ff", stroke: blue, strokeWidth: 1.8 }), _jsx("line", { x1: x + 22, y1: 14, x2: x + 22, y2: 40, stroke: blue, strokeWidth: 1.3 }), _jsx("text", { x: x + 11, y: 31, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: ink, children: fmt(v) }), _jsx("circle", { cx: x + 27, cy: 27, r: 2, fill: ink }), _jsx("path", { d: `M${x + 29} 27H${x + 44}m-4-3 4 3-4 3`, fill: "none", stroke: ink, strokeWidth: 1.5 })] }, i);
                    }), _jsx("line", { x1: 6 + items.length * 46, y1: 18, x2: 6 + items.length * 46, y2: 36, stroke: coral, strokeWidth: 2 })] }));
        }
        case 'stack': {
            const items = (vals?.slice(0, 4) ?? ['1', '2', '3']).slice().reverse();
            const h = items.length * 20 + 22;
            return glyph(96, h, _jsxs("g", { children: [_jsx("path", { d: `M18 14V${h - 6}H78V14`, fill: "none", stroke: ink, strokeWidth: 2.2, strokeLinecap: "round" }), items.map((v, i) => {
                        const y = 16 + i * 20;
                        return _jsxs("g", { children: [_jsx("rect", { x: 23, y: y, width: 50, height: 17, rx: 3, fill: i === 0 ? '#efeafe' : '#eef4ff', stroke: i === 0 ? violet : blue, strokeWidth: 1.6 }), _jsx("text", { x: 48, y: y + 12.5, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: ink, children: fmt(v) })] }, i);
                    })] }));
        }
        case 'queue': {
            const items = vals?.slice(0, 5) ?? ['A', 'B', 'C', 'D'];
            const w = items.length * 28 + 44;
            return glyph(w, 60, _jsxs("g", { children: [_jsx("line", { x1: 22, y1: 16, x2: w - 22, y2: 16, stroke: ink, strokeWidth: 2 }), _jsx("line", { x1: 22, y1: 44, x2: w - 22, y2: 44, stroke: ink, strokeWidth: 2 }), _jsx("path", { d: "M4 30H18m-4-3.5 4 3.5-4 3.5", fill: "none", stroke: teal, strokeWidth: 1.8 }), _jsx("path", { d: `M${w - 18} 30H${w - 4}m-4-3.5 4 3.5-4 3.5`, fill: "none", stroke: coral, strokeWidth: 1.8 }), items.map((v, i) => {
                        const x = 25 + i * 28;
                        return _jsxs("g", { children: [_jsx("rect", { x: x, y: 20, width: 24, height: 20, rx: 3, fill: "#dff3f2", stroke: teal, strokeWidth: 1.5 }), _jsx("text", { x: x + 12, y: 34, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: ink, children: fmt(v) })] }, i);
                    })] }));
        }
        case 'tree': {
            const items = vals ?? ['1', '2', '3', '4', '5', '6', '7'];
            const coords = [
                [66, 18], [36, 48], [96, 48], [20, 78], [52, 78], [80, 78], [112, 78],
            ];
            return glyph(132, 96, _jsxs("g", { children: [items.map((_, i) => {
                        if (i === 0)
                            return null;
                        const p = Math.floor((i - 1) / 2);
                        return _jsx("line", { x1: coords[p][0], y1: coords[p][1], x2: coords[i][0], y2: coords[i][1], stroke: "#8194ad", strokeWidth: 1.7 }, 'e' + i);
                    }), items.map((v, i) => _jsxs("g", { children: [_jsx("circle", { cx: coords[i][0], cy: coords[i][1], r: 12, fill: i === 0 ? '#efeafe' : '#eef4ff', stroke: i === 0 ? violet : blue, strokeWidth: 1.8 }), _jsx("text", { x: coords[i][0], y: coords[i][1] + 4, textAnchor: "middle", fontSize: 10.5, fontWeight: 600, fill: ink, children: fmt(v) })] }, 'n' + i))] }));
        }
        case 'hash_table': {
            const items = vals?.slice(0, 4) ?? ['k1', 'k2', 'k3'];
            return glyph(124, 88, _jsx("g", { children: [0, 1, 2, 3].map(i => {
                    const y = 8 + i * 19;
                    const entry = items[i];
                    return _jsxs("g", { children: [_jsx("rect", { x: 8, y: y, width: 22, height: 17, rx: 2, fill: "#f1f6fe", stroke: blue, strokeWidth: 1.4 }), _jsx("text", { x: 19, y: y + 12, textAnchor: "middle", fontSize: 10, fill: "#506583", children: i }), entry && _jsxs(_Fragment, { children: [_jsx("path", { d: `M30 ${y + 8.5}H52m-4-3 4 3-4 3`, fill: "none", stroke: ink, strokeWidth: 1.4 }), _jsx("rect", { x: 54, y: y, width: 60, height: 17, rx: 3, fill: "#fef4de", stroke: gold, strokeWidth: 1.4 }), _jsx("text", { x: 84, y: y + 12, textAnchor: "middle", fontSize: 10.5, fontWeight: 600, fill: ink, children: fmt(entry) })] })] }, i);
                }) }));
        }
        default: {
            // array
            const items = vals?.slice(0, 6) ?? ['0', '1', '2', '3', '4'];
            const cell = 28;
            const w = items.length * cell + 12;
            return glyph(w, 60, _jsx("g", { children: items.map((v, i) => {
                    const x = 6 + i * cell;
                    return _jsxs("g", { children: [_jsx("rect", { x: x, y: 10, width: cell, height: 26, fill: "#eef4ff", stroke: blue, strokeWidth: 1.7 }), _jsx("text", { x: x + cell / 2, y: 27, textAnchor: "middle", fontSize: 11.5, fontWeight: 600, fill: ink, children: fmt(v) }), _jsx("text", { x: x + cell / 2, y: 49, textAnchor: "middle", fontSize: 10, fill: "#6c7f99", children: i })] }, i);
                }) }));
        }
    }
});
const ComputeNode = defineFigurePart('ComputeNode', 'Hardware or infrastructure node.', z.object({
    label,
    kind: z.enum(['cpu', 'gpu', 'memory', 'storage', 'database', 'cache', 'server', 'network']).optional(),
}), ({ kind = 'cpu' }) => {
    switch (kind) {
        case 'gpu':
            return glyph(112, 76, _jsxs("g", { children: [_jsx("rect", { x: 8, y: 14, width: 96, height: 48, rx: 7, fill: "#eef4ff", stroke: blue, strokeWidth: 2 }), _jsx("g", { transform: "translate(16 22)", children: grid(3, 6, 12, teal) }), _jsx("rect", { x: 92, y: 20, width: 6, height: 36, rx: 2, fill: gold })] }));
        case 'memory':
            return glyph(118, 64, _jsxs("g", { children: [_jsx("rect", { x: 8, y: 14, width: 102, height: 32, rx: 4, fill: "#e6f5ec", stroke: "#2f7d57", strokeWidth: 2 }), [16, 36, 56, 76, 92].map((x, i) => _jsx("rect", { x: x, y: 20, width: 12, height: 18, rx: 2, fill: ink, opacity: 0.85 }, i)), Array.from({ length: 12 }, (_, i) => _jsx("line", { x1: 15 + i * 8, y1: 46, x2: 15 + i * 8, y2: 53, stroke: gold, strokeWidth: 2.5 }, i))] }));
        case 'storage':
            return glyph(92, 82, _jsxs("g", { children: [_jsx("rect", { x: 12, y: 10, width: 68, height: 62, rx: 8, fill: "#f1f6fe", stroke: ink, strokeWidth: 2 }), _jsx("circle", { cx: 46, cy: 38, r: 19, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.8 }), _jsx("circle", { cx: 46, cy: 38, r: 5, fill: "white", stroke: ink, strokeWidth: 1.6 }), _jsx("path", { d: "M26 62L44 46", stroke: coral, strokeWidth: 2.4, strokeLinecap: "round" }), _jsx("circle", { cx: 26, cy: 62, r: 3, fill: ink })] }));
        case 'database':
            return glyph(88, 86, _jsxs("g", { children: [_jsx("path", { d: "M14 22V64C14 71 28 76 44 76C60 76 74 71 74 64V22", fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), _jsx("ellipse", { cx: 44, cy: 22, rx: 30, ry: 10, fill: "#dbe8fd", stroke: blue, strokeWidth: 2.2 }), _jsx("path", { d: "M14 37C14 44 28 49 44 49C60 49 74 44 74 37M14 51C14 58 28 63 44 63C60 63 74 58 74 51", fill: "none", stroke: blue, strokeWidth: 1.6 })] }));
        case 'cache':
            return glyph(94, 82, _jsxs("g", { children: [[0, 1, 2].map(i => _jsx("rect", { x: 14 + i * 4, y: 12 + i * 20, width: 66 - i * 8, height: 15, rx: 4, fill: i === 0 ? '#fceae5' : i === 1 ? '#fef4de' : '#eef4ff', stroke: i === 0 ? coral : i === 1 ? gold : blue, strokeWidth: 1.8 }, i)), _jsx("path", { d: "M51 24L42 42H49L44 58L57 38H50Z", fill: gold, stroke: "white", strokeWidth: 0.8 })] }));
        case 'server':
            return glyph(96, 86, _jsx("g", { children: [12, 34, 56].map(y => _jsxs("g", { children: [_jsx("rect", { x: 10, y: y, width: 76, height: 18, rx: 4, fill: "#f1f6fe", stroke: ink, strokeWidth: 1.8 }), _jsx("circle", { cx: 20, cy: y + 9, r: 2.4, fill: teal }), _jsx("circle", { cx: 28, cy: y + 9, r: 2.4, fill: blue }), _jsx("line", { x1: 44, y1: y + 9, x2: 76, y2: y + 9, stroke: "#9db2cd", strokeWidth: 2, strokeLinecap: "round" })] }, y)) }));
        case 'network':
            return glyph(104, 84, _jsxs("g", { children: [[[22, 24, 52, 18], [52, 18, 82, 26], [22, 24, 34, 62], [82, 26, 70, 62], [34, 62, 70, 62], [52, 18, 52, 46], [22, 24, 52, 46], [82, 26, 52, 46], [34, 62, 52, 46], [70, 62, 52, 46]].map(([x1, y1, x2, y2], i) => _jsx("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: "#9db2cd", strokeWidth: 1.6 }, i)), [[52, 46, violet], [22, 24, blue], [52, 18, teal], [82, 26, blue], [34, 62, teal], [70, 62, blue]].map(([cx, cy, c], i) => _jsx("circle", { cx: cx, cy: cy, r: i === 0 ? 7.5 : 5.5, fill: "white", stroke: c, strokeWidth: 2.2 }, i))] }));
        default:
            // cpu
            return glyph(88, 88, _jsxs("g", { children: [[26, 38, 50, 62].map(p => _jsxs("g", { stroke: ink, strokeWidth: 2, strokeLinecap: "round", children: [_jsx("line", { x1: p, y1: 10, x2: p, y2: 19 }), _jsx("line", { x1: p, y1: 69, x2: p, y2: 78 }), _jsx("line", { x1: 10, y1: p, x2: 19, y2: p }), _jsx("line", { x1: 69, y1: p, x2: 78, y2: p })] }, p)), _jsx("rect", { x: 19, y: 19, width: 50, height: 50, rx: 6, fill: "#eef4ff", stroke: blue, strokeWidth: 2.2 }), _jsx("rect", { x: 30, y: 30, width: 28, height: 28, rx: 3, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.6 }), _jsx("text", { x: 44, y: 48, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: ink, children: "CPU" })] }));
    }
});
const Security = defineFigurePart('Security', 'Cryptography or security symbol.', z.object({ label, kind: z.enum(['lock', 'key_public', 'key_private', 'hash', 'certificate', 'block']).optional() }), ({ kind = 'lock' }) => {
    switch (kind) {
        case 'key_public':
        case 'key_private': {
            const priv = kind === 'key_private';
            const color = priv ? coral : teal;
            const fill = priv ? '#fceae5' : '#dff3f2';
            return glyph(112, 66, _jsxs("g", { stroke: color, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("circle", { cx: 30, cy: 33, r: 16, fill: fill }), _jsx("circle", { cx: 26, cy: 33, r: 4.5, fill: "white", strokeWidth: 1.6 }), _jsx("path", { d: "M46 33H98M78 33V45M90 33V42", fill: "none" })] }));
        }
        case 'hash':
            return glyph(94, 80, _jsxs("g", { children: [_jsx("rect", { x: 10, y: 10, width: 74, height: 60, rx: 10, fill: "#efeafe", stroke: violet, strokeWidth: 2.2 }), _jsx("text", { x: 47, y: 49, textAnchor: "middle", fontSize: 28, fontWeight: 700, fill: violet, children: "#" })] }));
        case 'certificate':
            return glyph(96, 86, _jsxs("g", { children: [_jsx("rect", { x: 12, y: 10, width: 72, height: 58, rx: 6, fill: "#eef4ff", stroke: blue, strokeWidth: 2 }), _jsx("line", { x1: 24, y1: 26, x2: 72, y2: 26, stroke: ink, strokeWidth: 2, strokeLinecap: "round" }), _jsx("line", { x1: 24, y1: 38, x2: 56, y2: 38, stroke: "#8194ad", strokeWidth: 2, strokeLinecap: "round" }), _jsx("circle", { cx: 66, cy: 56, r: 11, fill: "#ffdf81", stroke: gold, strokeWidth: 1.8 }), _jsx("path", { d: "M62 66L58 80L66 75L74 80L70 66", fill: coral })] }));
        case 'block':
            return glyph(112, 82, _jsxs("g", { children: [_jsx("rect", { x: 14, y: 12, width: 84, height: 58, rx: 7, fill: "#eef4ff", stroke: blue, strokeWidth: 2 }), _jsx("rect", { x: 14, y: 12, width: 84, height: 18, rx: 7, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.6 }), _jsx("text", { x: 56, y: 25, textAnchor: "middle", fontSize: 10, fontWeight: 700, fill: blue, children: "HEADER" }), _jsx("line", { x1: 24, y1: 42, x2: 88, y2: 42, stroke: "#8194ad", strokeWidth: 2, strokeLinecap: "round" }), _jsx("line", { x1: 24, y1: 54, x2: 74, y2: 54, stroke: "#8194ad", strokeWidth: 2, strokeLinecap: "round" })] }));
        default:
            // lock
            return glyph(88, 92, _jsxs("g", { strokeLinejoin: "round", children: [_jsx("path", { d: "M28 42V28A16 16 0 0 1 60 28V42", fill: "none", stroke: ink, strokeWidth: 4 }), _jsx("rect", { x: 18, y: 40, width: 52, height: 42, rx: 8, fill: "#fef4de", stroke: gold, strokeWidth: 2.4 }), _jsx("circle", { cx: 44, cy: 57, r: 5, fill: ink }), _jsx("line", { x1: 44, y1: 62, x2: 44, y2: 71, stroke: ink, strokeWidth: 3, strokeLinecap: "round" })] }));
    }
});
const MLChart = defineFigurePart('MLChart', 'ML training or evaluation chart (optional custom numeric series).', z.object({
    label,
    kind: z.enum(['loss', 'overfitting', 'roc', 'confusion', 'gradient_descent']).optional(),
    series: z.array(z.array(z.number())).optional(),
}), ({ kind = 'loss', series }) => {
    if (series?.length && series[0]?.length >= 2) {
        const all = series.flat().filter(Number.isFinite);
        const minV = Math.min(...all), maxV = Math.max(...all);
        const span = maxV - minV || 1;
        const tones = [blue, coral, teal, violet];
        return glyph(152, 96, _jsxs("g", { children: [_jsx("path", { d: "M18 12V82H142", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), series.slice(0, 4).map((arr, sIdx) => {
                    const pts = arr.map((v, k) => {
                        const x = 22 + (k / Math.max(1, arr.length - 1)) * 116;
                        const y = 78 - ((v - minV) / span) * 60;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                    }).join(' ');
                    return _jsx("polyline", { points: pts, fill: "none", stroke: tones[sIdx % tones.length], strokeWidth: 2.3, strokeDasharray: sIdx === 1 ? '5 3' : undefined, strokeLinecap: "round", strokeLinejoin: "round" }, sIdx);
                })] }));
    }
    switch (kind) {
        case 'overfitting':
            return glyph(152, 96, _jsxs("g", { children: [_jsx("path", { d: "M18 12V82H142", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M22 20C44 58 76 72 136 76", fill: "none", stroke: blue, strokeWidth: 2.4, strokeLinecap: "round" }), _jsx("path", { d: "M22 26C48 56 70 58 84 52C104 44 122 30 136 22", fill: "none", stroke: coral, strokeWidth: 2.4, strokeDasharray: "5 3", strokeLinecap: "round" }), _jsx("line", { x1: 76, y1: 16, x2: 76, y2: 82, stroke: gold, strokeWidth: 1.2, strokeDasharray: "3 3" })] }));
        case 'roc':
            return glyph(132, 108, _jsxs("g", { children: [_jsx("path", { d: "M20 12V94H120", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("line", { x1: 20, y1: 94, x2: 116, y2: 16, stroke: "#b6c3d5", strokeWidth: 1.4, strokeDasharray: "4 3" }), _jsx("path", { d: "M20 94C24 44 46 22 116 16", fill: "none", stroke: teal, strokeWidth: 2.6, strokeLinecap: "round" }), _jsx("text", { x: 78, y: 66, fontSize: 11, fontWeight: 700, fill: teal, children: "AUC" })] }));
        case 'confusion':
            return glyph(104, 96, _jsxs("g", { fontSize: 11.5, fontWeight: 700, textAnchor: "middle", children: [_jsx("rect", { x: 14, y: 14, width: 36, height: 32, rx: 4, fill: "#cdebd8", stroke: "#2f7d57", strokeWidth: 1.6 }), _jsx("rect", { x: 54, y: 14, width: 36, height: 32, rx: 4, fill: "#fceae5", stroke: coral, strokeWidth: 1.6 }), _jsx("rect", { x: 14, y: 50, width: 36, height: 32, rx: 4, fill: "#fceae5", stroke: coral, strokeWidth: 1.6 }), _jsx("rect", { x: 54, y: 50, width: 36, height: 32, rx: 4, fill: "#cdebd8", stroke: "#2f7d57", strokeWidth: 1.6 }), _jsx("text", { x: 32, y: 34, fill: "#2f7d57", children: "TP" }), _jsx("text", { x: 72, y: 34, fill: coral, children: "FP" }), _jsx("text", { x: 32, y: 70, fill: coral, children: "FN" }), _jsx("text", { x: 72, y: 70, fill: "#2f7d57", children: "TN" })] }));
        case 'gradient_descent':
            return glyph(132, 96, _jsxs("g", { transform: "translate(66 48)", children: [_jsx("ellipse", { rx: 54, ry: 38, fill: "none", stroke: "#c8d6eb", strokeWidth: 1.4 }), _jsx("ellipse", { rx: 38, ry: 26, fill: "none", stroke: "#a6c1f2", strokeWidth: 1.5 }), _jsx("ellipse", { rx: 22, ry: 15, fill: "none", stroke: blue, strokeWidth: 1.6 }), _jsx("ellipse", { rx: 9, ry: 6, fill: "#dbe8fd", stroke: blue, strokeWidth: 1.6 }), _jsx("path", { d: "M-46 -22L-26 -8L-12 -10L0 0", fill: "none", stroke: coral, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }), [[-46, -22], [-26, -8], [-12, -10], [0, 0]].map(([cx, cy], i) => _jsx("circle", { cx: cx, cy: cy, r: 3, fill: coral }, i))] }));
        default:
            // loss curve
            return glyph(152, 96, _jsxs("g", { children: [_jsx("path", { d: "M18 12V82H142", fill: "none", stroke: "#8194ad", strokeWidth: 1.5 }), _jsx("path", { d: "M22 18C38 56 68 72 136 75", fill: "none", stroke: blue, strokeWidth: 2.6, strokeLinecap: "round" })] }));
    }
});
export const computing = [
    TransformerBlock, Attention, Embedding, Tensor, NeuralLayer, DataStructure, ComputeNode, Security, MLChart,
];
