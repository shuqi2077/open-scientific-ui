// Use the same font and metrics for SVG output and node/edge sizing.
export const font = 'system-ui, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
let context;
function rawMeasure(text, size) {
    if (!text)
        return 0;
    if (context === undefined && typeof document !== 'undefined') {
        context = document.createElement('canvas').getContext('2d');
    }
    if (context) {
        context.font = `600 ${size}px ${font}`;
        return context.measureText(text).width;
    }
    return Array.from(text).reduce((sum, c) => sum + size * (c.charCodeAt(0) > 255 ? 1 : 0.65), 0);
}
const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : undefined;
function toGraphemes(s) {
    return segmenter ? Array.from(segmenter.segment(s), seg => seg.segment) : Array.from(s);
}
const noLineStart = /^[，。、；：！？）》】」』.,;:!?)\]}⟩]$/u;
const noLineEnd = /[(\[{（【「『《⟨]$/u;
const ELEMENTS = new Set([
    'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
    'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
    'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
    'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr',
    'Mo', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe',
    'Cs', 'Ba', 'La', 'Ce', 'W', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'U',
    'Ac', 'Et', 'Me', 'Ph',
]);
const KNOWN_SPECIES = new Set([
    'O2', 'H2', 'N2', 'Cl2', 'Br2', 'I2', 'F2',
    'FADH2', 'FMNH2', 'QH2', 'UQH2', 'BH4',
]);
const KNOWN_IONS = {
    'H+': ['H', '+'],
    'Na+': ['Na', '+'],
    'K+': ['K', '+'],
    'Li+': ['Li', '+'],
    'Ag+': ['Ag', '+'],
    'NH4+': ['NH4', '+'],
    'NAD+': ['NAD', '+'],
    'NADP+': ['NADP', '+'],
    'FAD+': ['FAD', '+'],
    'OH-': ['OH', '−'],
    'Cl-': ['Cl', '−'],
    'Br-': ['Br', '−'],
    'I-': ['I', '−'],
    'F-': ['F', '−'],
    'HCO3-': ['HCO3', '−'],
    'NO3-': ['NO3', '−'],
    'Ca2+': ['Ca', '2+'],
    'Mg2+': ['Mg', '2+'],
    'Fe2+': ['Fe', '2+'],
    'Fe3+': ['Fe', '3+'],
    'Cu2+': ['Cu', '2+'],
    'Zn2+': ['Zn', '2+'],
    'Mn2+': ['Mn', '2+'],
    'SO42-': ['SO4', '2−'],
    'CO32-': ['CO3', '2−'],
};
function isValidChemicalFormula(word) {
    if (KNOWN_SPECIES.has(word))
        return true;
    if (!/[0-9]/.test(word) || /^[0-9]/.test(word))
        return false;
    // Require strictly valid element/group sequence with >= 2 element tokens (avoids Cas9, CD4, G2, E1, V1, B12)
    const re = /([A-Z][a-z]?)([0-9]*)|([()·])([0-9]*)/y;
    let elemCount = 0;
    let pos = 0;
    while (pos < word.length) {
        re.lastIndex = pos;
        const m = re.exec(word);
        if (!m)
            return false;
        if (m[1]) {
            if (!ELEMENTS.has(m[1]))
                return false;
            elemCount++;
        }
        pos = re.lastIndex;
    }
    return elemCount >= 2;
}
function pushSpan(out, text, script) {
    if (!text)
        return;
    const last = out[out.length - 1];
    if (last && last.script === script) {
        last.text += text;
    }
    else {
        out.push(script ? { text, script } : { text });
    }
}
function appendFormulaSubscripts(out, formula) {
    const re = /([A-Za-z)\]])([0-9]+)/g;
    let last = 0;
    let m;
    while ((m = re.exec(formula)) !== null) {
        const endAtom = m.index + m[1].length;
        if (endAtom > last)
            pushSpan(out, formula.slice(last, endAtom));
        pushSpan(out, m[2], 'sub');
        last = re.lastIndex;
    }
    if (last < formula.length)
        pushSpan(out, formula.slice(last));
}
/**
 * Parse a single display line into normal, subscript, and superscript spans
 * for explicit `^{...}` / `_{...}` / `^exp` notation and unambiguous IUPAC formulas/ions.
 */
export function parseRichSpans(line) {
    if (!line)
        return [];
    const out = [];
    // Match explicit ^{...}, _{...}, Base^exp, Base_sub, or candidate chemical tokens
    const tokenRe = /(\^\{([^}]+)\}|_\{([^}]+)\}|\^([A-Za-z0-9+-]{1,4})(?![A-Za-z0-9])|_([A-Za-z0-9]{1,3})(?![A-Za-z0-9_])|\b([0-9]*[A-Z][A-Za-z0-9()·]*[+-]?)(?=$|[^A-Za-z0-9+-]))/g;
    let last = 0;
    let m;
    while ((m = tokenRe.exec(line)) !== null) {
        if (m.index > last)
            pushSpan(out, line.slice(last, m.index));
        if (m[2] !== undefined) {
            pushSpan(out, m[2], 'sup');
        }
        else if (m[3] !== undefined) {
            pushSpan(out, m[3], 'sub');
        }
        else if (m[4] !== undefined) {
            pushSpan(out, m[4], 'sup');
        }
        else if (m[5] !== undefined) {
            pushSpan(out, m[5], 'sub');
        }
        else if (m[6] !== undefined) {
            const cand = m[6];
            const ion = KNOWN_IONS[cand];
            if (ion) {
                appendFormulaSubscripts(out, ion[0]);
                pushSpan(out, ion[1], 'sup');
            }
            else {
                // Strip leading stoichiometric integer (e.g. "2H2O" -> "2" + "H2O")
                const lead = cand.match(/^([0-9]+)([A-Z].*)$/);
                const coef = lead ? lead[1] : '';
                const core = lead ? lead[2] : cand;
                if (isValidChemicalFormula(core)) {
                    if (coef)
                        pushSpan(out, coef);
                    appendFormulaSubscripts(out, core);
                }
                else {
                    pushSpan(out, cand);
                }
            }
        }
        last = tokenRe.lastIndex;
    }
    if (last < line.length)
        pushSpan(out, line.slice(last));
    return out;
}
function measureRich(text, size) {
    const spans = parseRichSpans(text);
    let total = 0;
    for (const sp of spans) {
        total += rawMeasure(sp.text, sp.script ? size * 0.74 : size);
    }
    return total;
}
/** Normalize ASCII reaction/arrow shorthands into crisp scientific Unicode symbols. */
export function normalizeSciText(raw) {
    return raw
        .replace(/<=>/g, '⇌')
        .replace(/<->/g, '↔')
        .replace(/(^|[\sA-Za-z0-9)\]}⟩])->(?=[A-Za-z0-9(\[{\s|⟨]|$)/g, '$1→');
}
// Match cohesive tokens: whitespace, Dirac kets/bras, compact math sets, Latin/formula words (with internal apostrophes/carets/dashes), or other runs
const WORD_TOKEN_RE = /\s+|\|[^|\s⟩]{1,6}⟩|⟨[^|\s⟨]{1,6}\||\{[0-9,\s.-]{1,10}\}|[\p{Script=Latin}\p{Number}_^'’′+\u2011\u2013-]+|[^\s\p{Script=Latin}\p{Number}|⟨]+|[|⟨]/gu;
function splitCompoundLatin(token) {
    // Split after internal hyphens, en-dashes, slashes, or middle dots before falling back to character split
    const parts = token.match(/[^-–‑/·]+[-–‑/·]?/gu);
    return parts && parts.length > 1 ? parts : [token];
}
function rebalanceOrphanLine(lines, limit, size) {
    if (lines.length < 2)
        return;
    const lastIdx = lines.length - 1;
    const prev = lines[lastIdx - 1];
    const last = lines[lastIdx];
    const lastGr = toGraphemes(last);
    // Only rebalance 1-2 char orphan endings like "毒)" or "1}" when previous line is CJK-rich
    if (lastGr.length > 2)
        return;
    const prevGr = toGraphemes(prev);
    if (prevGr.length < 5)
        return;
    if (/[\p{Script=Latin}\p{Number}]$/u.test(prev) && /^[\p{Script=Latin}\p{Number}]/u.test(last))
        return;
    const candidates = prevGr.length >= 6 && lastGr.length === 1 ? [2, 1] : [1];
    for (const moveCount of candidates) {
        const headGr = prevGr.slice(0, prevGr.length - moveCount);
        const movedGr = prevGr.slice(prevGr.length - moveCount);
        if (!headGr.length)
            continue;
        // Never slice through the middle of a Latin/number token (e.g. "Schmit" | "t羧")
        if (/[\p{Script=Latin}\p{Number}]/u.test(headGr[headGr.length - 1]) && /[\p{Script=Latin}\p{Number}]/u.test(movedGr[0])) {
            continue;
        }
        const newPrev = headGr.join('').trimEnd();
        const newLast = (movedGr.join('') + last).trimStart();
        if (!newPrev || !newLast)
            continue;
        if (noLineEnd.test(newPrev[newPrev.length - 1]) || noLineStart.test(newLast[0]))
            continue;
        if (measureRich(newLast, size) <= limit) {
            lines[lastIdx - 1] = newPrev;
            lines[lastIdx] = newLast;
            return;
        }
    }
}
export function typeset(text, limit, size = 15) {
    const normalized = normalizeSciText(text);
    const lines = [];
    const advance = Math.ceil(size * 1.38);
    for (const paragraph of normalized.trim().split(/\r?\n/)) {
        const paraStart = lines.length;
        let line = '';
        const append = (piece) => {
            if (line && !noLineStart.test(piece) && measureRich(line + piece, size) > limit) {
                const trailing = line.match(noLineEnd)?.[0] ?? '';
                const head = trailing ? line.slice(0, -trailing.length).trimEnd() : line.trimEnd();
                if (head)
                    lines.push(head);
                line = trailing + piece.trimStart();
                return;
            }
            line += line ? piece : piece.trimStart();
        };
        for (const token of paragraph.match(WORD_TOKEN_RE) ?? []) {
            const isLatinToken = /^[\p{Script=Latin}\p{Number}_^'’′+\u2011\u2013-]+$/u.test(token);
            const isAtomicUnit = /^\s+$/u.test(token) ||
                /^\|.+⟩$/u.test(token) ||
                /^⟨.+\|$/u.test(token) ||
                /^\{[0-9,\s.-]+\}$/u.test(token) ||
                isLatinToken;
            if (isAtomicUnit && measureRich(token, size) <= limit) {
                append(token);
            }
            else if (isLatinToken) {
                const subparts = splitCompoundLatin(token);
                for (const sub of subparts) {
                    if (measureRich(sub, size) <= limit) {
                        append(sub);
                    }
                    else {
                        toGraphemes(sub).forEach(append);
                    }
                }
            }
            else {
                toGraphemes(token).forEach(append);
            }
        }
        if (line || normalized.trim())
            lines.push(line.trimEnd());
        if (lines.length - paraStart >= 2) {
            const sub = lines.slice(paraStart);
            rebalanceOrphanLine(sub, limit, size);
            lines.splice(paraStart, sub.length, ...sub);
        }
    }
    const richLines = lines.map(parseRichSpans);
    return {
        lines,
        richLines,
        size,
        advance,
        height: advance * lines.length,
        width: Math.ceil(lines.reduce((w, ln) => Math.max(w, measureRich(ln, size)), 0)),
    };
}
