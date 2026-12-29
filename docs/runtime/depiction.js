// Keep OpenChemLib out of the initial renderer and schema generation path.
const MAX_CACHE = 240;
/** @type {Map<string, string>} */
const resolved = new Map();
/** @type {Map<string, Promise<string>>} */
const inflight = new Map();
/**
 * Normalize OpenChemLib SVG output by stripping redundant XML headers and ensuring UTF-8 namespace.
 * @param {string} raw
 * @returns {string}
 */
function cleanMoleculeSvg(raw) {
    let out = raw.replace(/<\?xml[^>]*\?>\s*/gi, '').replace(/<!DOCTYPE[^>]*>\s*/gi, '').trim();
    if (!out.includes('xmlns=')) {
        out = out.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    }
    return out;
}
/**
 * Adapt a cached OpenChemLib SVG string for dark or monochrome themes without mutating the base cache.
 * @param {string} svg
 * @param {string} [theme]
 * @returns {string}
 */
export function styleDepictionSvg(svg, theme = 'textbook') {
    if (!svg || theme === 'textbook' || theme === 'journal')
        return svg;
    if (theme === 'monochrome') {
        return svg
            .replace(/rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/gi, '#111827')
            .replace(/#[0-9a-fA-F]{6}\b/g, m => (m.toLowerCase() === '#ffffff' ? m : '#111827'));
    }
    if (theme === 'dark') {
        return svg
            .replace(/rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)/gi, '#e2e8f0')
            .replace(/stroke="black"|stroke="#000000"|stroke="#000"/gi, 'stroke="#e2e8f0"')
            .replace(/fill="black"|fill="#000000"|fill="#000"/gi, 'fill="#e2e8f0"')
            .replace(/rgb\(\s*255\s*,\s*0\s*,\s*0\s*\)/gi, '#fb7185')
            .replace(/rgb\(\s*0\s*,\s*0\s*,\s*255\s*\)/gi, '#60a5fa');
    }
    return svg;
}
/** @param {string} smiles @returns {string | undefined} */
export function peekDepiction(smiles) {
    return resolved.get(smiles);
}
/** @param {string} smiles @returns {Promise<string>} */
export async function depict(smiles) {
    const cached = resolved.get(smiles);
    if (cached !== undefined)
        return cached;
    let pending = inflight.get(smiles);
    if (!pending) {
        pending = (async () => {
            const { Molecule } = await import('openchemlib');
            const molecule = Molecule.fromSmiles(smiles);
            if (!molecule.getAllAtoms())
                throw new Error('Empty molecule');
            const svg = cleanMoleculeSvg(molecule.toSVG(216, 136, undefined, {
                noStereoProblem: true,
                suppressChiralText: true,
            }));
            if (resolved.size >= MAX_CACHE) {
                const oldest = resolved.keys().next().value;
                if (oldest !== undefined)
                    resolved.delete(oldest);
            }
            resolved.set(smiles, svg);
            return svg;
        })().finally(() => {
            inflight.delete(smiles);
        });
        inflight.set(smiles, pending);
    }
    return pending;
}
