// Keep OpenChemLib out of the initial renderer and schema generation path.
const MAX_CACHE = 200;
/** @type {Map<string, string>} */
const resolved = new Map();
/** @type {Map<string, Promise<string>>} */
const inflight = new Map();

/** @param {string} smiles @returns {string | undefined} */
export function peekDepiction(smiles) {
  return resolved.get(smiles);
}

/** @param {string} smiles @returns {Promise<string>} */
export async function depict(smiles) {
  const cached = resolved.get(smiles);
  if (cached !== undefined) return cached;
  let pending = inflight.get(smiles);
  if (!pending) {
    pending = (async () => {
      const {Molecule} = await import('openchemlib');
      const molecule = Molecule.fromSmiles(smiles);
      if (!molecule.getAllAtoms()) throw new Error('Empty molecule');
      const svg = molecule.toSVG(216, 136);
      if (resolved.size >= MAX_CACHE) {
        const oldest = resolved.keys().next().value;
        if (oldest !== undefined) resolved.delete(oldest);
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
