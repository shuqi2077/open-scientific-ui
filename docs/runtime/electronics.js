import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { z } from 'zod/v4';
import { blue, coral, defineFigurePart, glyph, gold, ink, label, named, symbol, teal, violet } from './parts.js';
function electric(name, path) {
    return defineFigurePart(name, name + ' circuit symbol (ports: in, out).', named(), (_val, ctx) => {
        if (ctx.direction === 'TB' || ctx.direction === 'BT') {
            return glyph(64, 112, _jsx("g", { transform: "translate(64 0) rotate(90)", children: _jsx("path", { d: path, stroke: ink, strokeLinejoin: "round", strokeWidth: 2.6, fill: "none" }) }), { in: { x: 32, y: 0, side: 'top' }, out: { x: 32, y: 112, side: 'bottom' } });
        }
        return glyph(112, 64, _jsx("path", { d: path, stroke: ink, strokeLinejoin: "round", strokeWidth: 2.6, fill: "none" }), { in: { x: 0, y: 32, side: 'left' }, out: { x: 112, y: 32, side: 'right' } });
    });
}
const Resistor = electric('Resistor', 'M0 32H22l6-14 10 28 12-28 12 28 12-28 10 28 6-14H112');
const Capacitor = electric('Capacitor', 'M0 32H50M50 6V58M62 6V58M62 32H112');
const Inductor = electric('Inductor', 'M0 32H20a9 10 0 0 1 18 0a9 10 0 0 1 18 0a9 10 0 0 1 18 0a9 10 0 0 1 18 0H112');
const Battery = electric('Battery', 'M0 32H43M43 6V58M51 20V44M61 6V58M69 20V44M69 32H112M18 16h12m-6-6v12M82 16h12');
const Ground = symbol('Ground', 'Ground circuit symbol (port: in).', _jsx("path", { d: "M56 0V30M24 30H88M34 39H78M46 48H66", stroke: ink, strokeLinejoin: "round", strokeWidth: 2.6, fill: "none" }), 112, 64, { in: { x: 56, y: 0, side: 'top' } });
const Diode = defineFigurePart('Diode', 'Diode circuit symbol (ports: in, out).', z.object({ label, kind: z.enum(['standard', 'led', 'zener', 'photodiode']).optional() }), ({ kind = 'standard' }, ctx) => {
    const art = _jsxs("g", { stroke: ink, strokeLinejoin: "round", strokeLinecap: "round", strokeWidth: 2.4, fill: "none", children: [_jsx("path", { d: "M0 42H39V23L73 42L39 61V42M73 42H112" }), kind === 'zener'
                ? _jsx("path", { d: "M66 20L73 24V60L80 64" })
                : _jsx("path", { d: "M73 23V61" }), kind === 'led' && _jsxs("g", { stroke: coral, strokeWidth: 1.8, children: [_jsx("path", { d: "M58 20L70 8m-6 1 6-1-1 6" }), _jsx("path", { d: "M70 26L82 14m-6 1 6-1-1 6" })] }), kind === 'photodiode' && _jsxs("g", { stroke: gold, strokeWidth: 1.8, children: [_jsx("path", { d: "M68 8L56 20m6-1-6 1 1-6" }), _jsx("path", { d: "M80 14L68 26m6-1-6 1 1-6" })] })] });
    if (ctx.direction === 'TB' || ctx.direction === 'BT') {
        return glyph(74, 112, _jsx("g", { transform: "translate(74 0) rotate(90)", children: art }), { in: { x: 32, y: 0, side: 'top' }, out: { x: 32, y: 112, side: 'bottom' } });
    }
    return glyph(112, 74, art, { in: { x: 0, y: 42, side: 'left' }, out: { x: 112, y: 42, side: 'right' } });
});
const Transistor = defineFigurePart('Transistor', 'Transistor symbol (ports: base/gate, collector/drain, emitter/source).', z.object({ label, kind: z.enum(['npn', 'pnp', 'nmos', 'pmos']).optional() }), ({ kind = 'npn' }) => {
    const ports = {
        base: { x: 8, y: 46, side: 'left' },
        gate: { x: 8, y: 46, side: 'left' },
        in: { x: 8, y: 46, side: 'left' },
        collector: { x: 64, y: 8, side: 'top' },
        drain: { x: 64, y: 8, side: 'top' },
        emitter: { x: 64, y: 84, side: 'bottom' },
        source: { x: 64, y: 84, side: 'bottom' },
        out: { x: 64, y: 8, side: 'top' },
    };
    if (kind === 'nmos' || kind === 'pmos') {
        const pmos = kind === 'pmos';
        return glyph(98, 92, _jsxs("g", { stroke: ink, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [_jsx("circle", { cx: 52, cy: 46, r: 30, fill: "#f6f9fe", stroke: "#b6c6de", strokeWidth: 1.5 }), _jsx("path", { d: pmos ? 'M8 46H26' : 'M8 46H34' }), pmos && _jsx("circle", { cx: 30, cy: 46, r: 4, fill: "white" }), _jsx("line", { x1: 34, y1: 24, x2: 34, y2: 68 }), _jsx("path", { d: "M42 24V35M42 40V52M42 57V68" }), _jsx("path", { d: "M42 29H64V8M42 63H64V84M42 46H64V63" }), _jsx("path", { d: pmos ? 'M54 42L62 46L54 50Z' : 'M52 42L44 46L52 50Z', fill: blue, stroke: "none" })] }), ports);
    }
    const pnp = kind === 'pnp';
    return glyph(98, 92, _jsxs("g", { stroke: ink, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [_jsx("circle", { cx: 52, cy: 46, r: 30, fill: "#f6f9fe", stroke: "#b6c6de", strokeWidth: 1.5 }), _jsx("path", { d: "M8 46H38M38 24V68" }), _jsx("path", { d: "M38 36L64 20V8" }), _jsx("path", { d: "M38 56L64 72V84" }), _jsx("path", { d: pnp ? 'M50 58L41 58L45 66Z' : 'M54 62L62 71L50 69Z', fill: coral, stroke: "none" })] }), ports);
});
const LogicGate = defineFigurePart('LogicGate', 'Digital logic gate symbol (ports: in1, in2, out; or in, out for not).', z.object({ label, kind: z.enum(['and', 'or', 'not', 'nand', 'nor', 'xor', 'xnor']).optional() }), ({ kind = 'and' }, ctx) => {
    const negated = kind === 'not' || kind === 'nand' || kind === 'nor' || kind === 'xnor';
    const isOr = kind === 'or' || kind === 'nor' || kind === 'xor' || kind === 'xnor';
    const isXor = kind === 'xor' || kind === 'xnor';
    const outX = negated ? 90 : 82;
    const art = _jsxs("g", { stroke: ink, strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [kind === 'not' ? _jsxs(_Fragment, { children: [_jsx("line", { x1: 6, y1: 34, x2: 30, y2: 34 }), _jsx("polygon", { points: "30,14 78,34 30,54", fill: "#eef4ff" })] }) : _jsxs(_Fragment, { children: [_jsx("line", { x1: 6, y1: 23, x2: isOr ? 32 : 28, y2: 23 }), _jsx("line", { x1: 6, y1: 45, x2: isOr ? 32 : 28, y2: 45 }), isXor && _jsx("path", { d: "M22 14Q33 34 22 54" }), isOr
                        ? _jsx("path", { d: "M28 14H48C64 14 74 22 82 34C74 46 64 54 48 54H28Q39 34 28 14Z", fill: "#eef4ff" })
                        : _jsx("path", { d: "M28 14H58A20 20 0 0 1 58 54H28Z", fill: "#eef4ff" })] }), negated && _jsx("circle", { cx: 84, cy: 34, r: 5, fill: "white" }), _jsx("line", { x1: outX, y1: 34, x2: 106, y2: 34 })] });
    if (ctx.direction === 'TB' || ctx.direction === 'BT') {
        const vPorts = kind === 'not'
            ? { in: { x: 34, y: 6, side: 'top' }, out: { x: 34, y: 106, side: 'bottom' } }
            : {
                in1: { x: 23, y: 6, side: 'top' },
                in2: { x: 45, y: 6, side: 'top' },
                out: { x: 34, y: 106, side: 'bottom' },
            };
        return glyph(68, 112, _jsx("g", { transform: "translate(68 0) rotate(90)", children: art }), vPorts);
    }
    const ports = kind === 'not'
        ? { in: { x: 6, y: 34, side: 'left' }, out: { x: 106, y: 34, side: 'right' } }
        : {
            in1: { x: 6, y: 23, side: 'left' },
            in2: { x: 6, y: 45, side: 'left' },
            out: { x: 106, y: 34, side: 'right' },
        };
    return glyph(112, 68, art, ports);
});
const OpAmp = defineFigurePart('OpAmp', 'Operational amplifier symbol (ports: plus, minus, out).', named(), (_val, ctx) => {
    if (ctx.direction === 'TB' || ctx.direction === 'BT') {
        return glyph(76, 112, _jsxs("g", { stroke: ink, strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [_jsx("line", { x1: 24, y1: 4, x2: 24, y2: 26 }), _jsx("line", { x1: 52, y1: 4, x2: 52, y2: 26 }), _jsx("polygon", { points: "10,26 38,86 66,26", fill: "#eef4ff" }), _jsx("line", { x1: 38, y1: 86, x2: 38, y2: 108 }), _jsx("path", { d: "M19.5 37.5h9M24 33v9", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M47.5 37.5h9", stroke: coral, strokeWidth: 2 })] }), {
            plus: { x: 24, y: 4, side: 'top' },
            minus: { x: 52, y: 4, side: 'top' },
            in1: { x: 24, y: 4, side: 'top' },
            in2: { x: 52, y: 4, side: 'top' },
            out: { x: 38, y: 108, side: 'bottom' },
        });
    }
    return glyph(112, 76, _jsxs("g", { stroke: ink, strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [_jsx("line", { x1: 4, y1: 24, x2: 26, y2: 24 }), _jsx("line", { x1: 4, y1: 52, x2: 26, y2: 52 }), _jsx("polygon", { points: "26,10 86,38 26,66", fill: "#eef4ff" }), _jsx("line", { x1: 86, y1: 38, x2: 108, y2: 38 }), _jsx("path", { d: "M33 24h9M37.5 19.5v9", stroke: blue, strokeWidth: 2 }), _jsx("path", { d: "M33 52h9", stroke: coral, strokeWidth: 2 })] }), {
        plus: { x: 4, y: 24, side: 'left' },
        minus: { x: 4, y: 52, side: 'left' },
        in1: { x: 4, y: 24, side: 'left' },
        in2: { x: 4, y: 52, side: 'left' },
        out: { x: 108, y: 38, side: 'right' },
    });
});
const Switch = defineFigurePart('Switch', 'SPST electrical switch (ports: in, out).', z.object({ label, closed: z.boolean().optional() }), ({ closed = false }, ctx) => {
    const art = _jsxs("g", { stroke: ink, strokeWidth: 2.5, strokeLinecap: "round", fill: "none", children: [_jsx("line", { x1: 0, y1: 38, x2: 34, y2: 38 }), _jsx("line", { x1: 78, y1: 38, x2: 112, y2: 38 }), _jsx("line", { x1: 38, y1: 38, x2: 75, y2: closed ? 38 : 16, stroke: closed ? teal : coral, strokeWidth: 2.6 }), _jsx("circle", { cx: 36, cy: 38, r: 4, fill: "white" }), _jsx("circle", { cx: 76, cy: 38, r: 4, fill: "white" })] });
    if (ctx.direction === 'TB' || ctx.direction === 'BT') {
        return glyph(64, 112, _jsx("g", { transform: "translate(64 0) rotate(90)", children: art }), { in: { x: 26, y: 0, side: 'top' }, out: { x: 26, y: 112, side: 'bottom' } });
    }
    return glyph(112, 64, art, { in: { x: 0, y: 38, side: 'left' }, out: { x: 112, y: 38, side: 'right' } });
});
const Meter = defineFigurePart('Meter', 'Electrical meter or source (ports: in, out).', z.object({ label, kind: z.enum(['ammeter', 'voltmeter', 'oscilloscope', 'ac_source', 'dc_source']).optional() }), ({ kind = 'ammeter' }, ctx) => {
    if (kind === 'oscilloscope') {
        return glyph(104, 80, _jsxs("g", { children: [_jsx("rect", { x: 10, y: 10, width: 84, height: 60, rx: 8, fill: "#eef4ff", stroke: ink, strokeWidth: 2.2 }), _jsx("rect", { x: 18, y: 18, width: 52, height: 44, rx: 4, fill: "#1f324d" }), _jsx("path", { d: "M22 40q6-14 12 0t12 0t12 0t8 0", fill: "none", stroke: "#6ee2dc", strokeWidth: 2, strokeLinecap: "round" }), _jsx("circle", { cx: 81, cy: 28, r: 4.5, fill: gold }), _jsx("circle", { cx: 81, cy: 46, r: 4.5, fill: coral })] }));
    }
    if (ctx.direction === 'TB' || ctx.direction === 'BT') {
        return glyph(72, 108, _jsxs("g", { children: [_jsx("line", { x1: 36, y1: 0, x2: 36, y2: 30, stroke: ink, strokeWidth: 2.4 }), _jsx("line", { x1: 36, y1: 78, x2: 36, y2: 108, stroke: ink, strokeWidth: 2.4 }), _jsx("circle", { cx: 36, cy: 54, r: 24, fill: "#f6f9fe", stroke: ink, strokeWidth: 2.3 }), kind === 'ammeter' && _jsx("text", { x: 36, y: 61, textAnchor: "middle", fontSize: 20, fontWeight: 700, fill: blue, children: "A" }), kind === 'voltmeter' && _jsx("text", { x: 36, y: 61, textAnchor: "middle", fontSize: 20, fontWeight: 700, fill: violet, children: "V" }), kind === 'ac_source' && _jsx("path", { d: "M22 54q7-14 14 0t14 0", fill: "none", stroke: teal, strokeWidth: 2.6, strokeLinecap: "round" }), kind === 'dc_source' && _jsxs(_Fragment, { children: [_jsx("path", { d: "M30 43h12M36 37v12", stroke: coral, strokeWidth: 2.4, strokeLinecap: "round" }), _jsx("path", { d: "M30 66h12", stroke: blue, strokeWidth: 2.4, strokeLinecap: "round" })] })] }), { in: { x: 36, y: 0, side: 'top' }, out: { x: 36, y: 108, side: 'bottom' } });
    }
    return glyph(108, 72, _jsxs("g", { children: [_jsx("line", { x1: 0, y1: 36, x2: 30, y2: 36, stroke: ink, strokeWidth: 2.4 }), _jsx("line", { x1: 78, y1: 36, x2: 108, y2: 36, stroke: ink, strokeWidth: 2.4 }), _jsx("circle", { cx: 54, cy: 36, r: 24, fill: "#f6f9fe", stroke: ink, strokeWidth: 2.3 }), kind === 'ammeter' && _jsx("text", { x: 54, y: 43, textAnchor: "middle", fontSize: 20, fontWeight: 700, fill: blue, children: "A" }), kind === 'voltmeter' && _jsx("text", { x: 54, y: 43, textAnchor: "middle", fontSize: 20, fontWeight: 700, fill: violet, children: "V" }), kind === 'ac_source' && _jsx("path", { d: "M40 36q7-14 14 0t14 0", fill: "none", stroke: teal, strokeWidth: 2.6, strokeLinecap: "round" }), kind === 'dc_source' && _jsxs(_Fragment, { children: [_jsx("path", { d: "M48 25h12M54 19v12", stroke: coral, strokeWidth: 2.4, strokeLinecap: "round" }), _jsx("path", { d: "M48 48h12", stroke: blue, strokeWidth: 2.4, strokeLinecap: "round" })] })] }), { in: { x: 0, y: 36, side: 'left' }, out: { x: 108, y: 36, side: 'right' } });
});
const Signal = defineFigurePart('Signal', 'Electronic waveform.', z.object({ label, kind: z.enum(['sine', 'square', 'triangle', 'pwm', 'pulse', 'clock']).optional() }), ({ kind = 'sine' }) => {
    let d = '';
    switch (kind) {
        case 'square':
            d = 'M10 52V20H38V52H66V20H94V52H122';
            break;
        case 'triangle':
            d = 'M10 52L28 20L46 52L64 20L82 52L100 20L118 52';
            break;
        case 'pwm':
            d = 'M10 52V20H22V52H48V20H72V52H88V20H120V52';
            break;
        case 'pulse':
            d = 'M10 52H48V18H72V52H122';
            break;
        case 'clock':
            d = 'M10 52V22H26V52H42V22H58V52H74V22H90V52H106V22H122';
            break;
        default:
            d = 'M10 36q14-24 28 0t28 0t28 0t28 0';
            break;
    }
    return glyph(132, 72, _jsxs("g", { children: [_jsx("rect", { x: 4, y: 6, width: 124, height: 60, rx: 6, fill: "#f7fafe", stroke: "#cbd7e8" }), _jsx("line", { x1: 10, y1: 36, x2: 122, y2: 36, stroke: "#c8d6eb", strokeWidth: 1.1, strokeDasharray: "3 3" }), _jsx("path", { d: d, fill: "none", stroke: teal, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" })] }));
});
export const electronics = [
    Resistor, Capacitor, Inductor, Diode, Battery, Ground, Transistor, LogicGate, OpAmp, Switch, Meter, Signal,
];
