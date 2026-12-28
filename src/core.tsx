import {useMemo} from 'react';
import {z} from 'zod/v4';
import {
  Annotation, compartmentProps, connectorProps, directiveSpecs, legendProps, placeProps,
  type Direction, type FigurePart, type SceneNode, type ScientificFigureSpec,
} from './parts.js';
import {Figure} from './Figure.js';

export {
  Annotation, compartmentProps, connectorProps, defineFigurePart, directiveSpecs, glyph, legendProps,
  placeProps, svgImage, symbol, toneColors,
  type CompartmentShape, type CompartmentTone, type ConnectorTone, type Direction, type FigurePart,
  type Glyph, type SceneNode, type ScientificFigureSpec,
} from './parts.js';
export {Figure} from './Figure.js';
export {serializeFigureSvg, exportFigureSvg, exportFigurePng} from './export.js';

export const domainCatalog = {
  biology: 'Viruses (12 morphologies), bacteria, cells, cell division/mitosis phases, organelles, organs, plants, model organisms, DNA/RNA, proteins, membrane, gene structure, base sequences, phylogeny, trophic pyramid.',
  medicine: 'Drugs/LNP/vaccines, ECG/EEG/dose-response signals, microscopy/MRI/PCR/ELISA/gel diagnostics, synapse/alveolus/nephron physiology.',
  chemistry: 'SMILES molecules (lazy OpenChemLib), chemical formulas, periodic tiles, Bohr atoms, orbitals, bonds, reaction energy, electrochemistry, labware.',
  materials: 'Crystal lattices (SC/BCC/FCC/HCP/graphene/nanotube/polymer), band structures, phase/P-V/stress-strain diagrams, thermal processes.',
  physics: 'Optics (lens/mirror/prism), forces, electric/magnetic fields, waves, mechanics, quantum energy levels, subatomic particles.',
  mathematics: 'Vectors, polygons, coordinate plots, function curves, Venn diagrams, matrices, probability distributions, 3D solids, number lines, statistical plots (boxplot/volcano/KM/scatter).',
  computing: 'Transformers, attention heatmaps, embeddings, tensors, neural layers, data structures, hardware/infra nodes, security, ML charts.',
  electronics: 'Passive components, diodes/LED, transistors (BJT/MOSFET), logic gates, op-amp, switches, meters/sources, waveforms.',
  astronomy: 'Stellar evolution (main sequence to black hole), planets/rings, elliptical orbits, galaxies/nebulae, spacecraft, eclipses/relativity.',
  earth: 'Earth/atmosphere/ocean/soil layers, plate tectonics/volcanoes/faults, weather/greenhouse effect, landforms/strata.',
  quantum: 'Quantum circuit gates (H/X/Y/Z/CNOT/SWAP/measure), Bloch sphere, qubit probability states, Feynman diagrams.',
  engineering: 'Control systems (PID/sum/G(s)/step/Bode), signal processing (FFT/filters/QAM/antenna), mechanical (gear/piston/valve/pump/turbine), energy systems.',
} as const;

export type Domain = keyof typeof domainCatalog;

export interface CoreRendererOptions {
  parts?: readonly FigurePart[];
}

export interface LoadRendererOptions {
  domains?: readonly Domain[];
  parts?: readonly FigurePart[];
}

export interface ScientificRenderer {
  parts: readonly FigurePart[];
  partMap: Map<string, FigurePart>;
  /** Strict per-component discriminatedUnion Zod validator for runtime checking. */
  schema: ReturnType<typeof createFigureSchema>;
  /** Provider-safe Tool Calling / Structured Output Zod schema (flat type enum, zero oneOf/anyOf). */
  toolSchema: ReturnType<typeof createFigureToolSchema>;
  /** Compact component & prop reference prompt for standalone JSON / Tool Calling (zero OpenUI). */
  prompt: string;
  Figure: (props: {spec: ScientificFigureSpec}) => ReturnType<typeof ScientificFigure>;
}

const domainLoaders: Record<Domain, () => Promise<readonly FigurePart[]>> = {
  biology: () => import('./biology.js').then(m => m.biology),
  medicine: () => import('./medicine.js').then(m => m.medicine),
  chemistry: () => import('./chemistry.js').then(m => m.chemistry),
  materials: () => import('./materials.js').then(m => m.materials),
  physics: () => import('./physics.js').then(m => m.physics),
  mathematics: () => import('./mathematics.js').then(m => m.mathematics),
  computing: () => import('./computing.js').then(m => m.computing),
  electronics: () => import('./electronics.js').then(m => m.electronics),
  astronomy: () => import('./astronomy.js').then(m => m.astronomy),
  earth: () => import('./earth.js').then(m => m.earth),
  quantum: () => import('./quantum.js').then(m => m.quantum),
  engineering: () => import('./engineering.js').then(m => m.engineering),
};

const domainCache = new Map<Domain, Promise<readonly FigurePart[]>>();

export function loadDomain(domain: Domain): Promise<readonly FigurePart[]> {
  let pending = domainCache.get(domain);
  if (!pending) {
    pending = domainLoaders[domain]().catch(err => {
      domainCache.delete(domain);
      throw err;
    });
    domainCache.set(domain, pending);
  }
  return pending;
}

export async function loadDomains(selected: readonly Domain[]): Promise<FigurePart[]> {
  const unique = [...new Set(selected)];
  const chunks = await Promise.all(unique.map(loadDomain));
  return chunks.flat();
}

const reservedNames = new Set(['ScientificFigure', 'Connector', 'Compartment', 'Place', 'Legend']);

export function createPartMap(selectedParts: readonly FigurePart[] = []): Map<string, FigurePart> {
  const map = new Map<string, FigurePart>();
  for (const part of [Annotation, ...selectedParts]) {
    if (reservedNames.has(part.name) || map.has(part.name)) {
      if (part === Annotation && map.get(part.name) === Annotation) continue;
      throw new Error('Duplicate scientific component: ' + part.name);
    }
    map.set(part.name, part);
  }
  return map;
}

function describeZodType(schema: any): string {
  const def = schema?.def;
  if (!def) return 'any';
  if (def.type === 'optional' || def.type === 'nullable') return describeZodType(def.innerType);
  if (def.type === 'enum') {
    const opts = Array.isArray(schema.options) ? schema.options : Object.values(def.entries ?? {});
    return opts.map((o: unknown) => JSON.stringify(o)).join('|');
  }
  if (def.type === 'array') {
    const inner = describeZodType(def.element);
    return inner.includes('|') ? `(${inner})[]` : inner + '[]';
  }
  if (def.type === 'union') {
    const opts = (def.options ?? []).map(describeZodType).filter((t: string) => t !== 'any');
    return opts.length ? [...new Set(opts)].join('|') : 'any';
  }
  return def.type;
}

function formatPropsSignature(shape: Record<string, any>): string {
  return Object.entries(shape).map(([k, v]) => {
    const opt = v?.def?.type === 'optional' ? '?' : '';
    return `${k}${opt}: ${describeZodType(v)}`;
  }).join(', ');
}

/**
 * Generate a compact, zero-OpenUI prompt listing every loaded component's exact `type`
 * and `props` signature for standalone JSON / Tool Calling workflows.
 */
export function createFigurePrompt(selectedParts: readonly FigurePart[] = []): string {
  const partMap = createPartMap(selectedParts);
  const lines = [
    'Scientific figure JSON spec: { title?, direction?: "auto"|"LR"|"TB"|"cycle", items: [{ type, id?, props }] }.',
    'Give each part a short unique `id` and reference it from Connector/Compartment/Place. Use `Place` (col, row >= 0) for compact 2D scenes and `Compartment` (shape="cell"|"nucleus"|"vesicle"|"box") for biological/logical regions.',
    'Directives:',
    ...Object.values(directiveSpecs).map(d => `- ${d.name}({ ${formatPropsSignature(d.props.shape)} }): ${d.description}`),
    'Parts:',
    ...[...partMap.values()].map(p => `- ${p.name}({ ${formatPropsSignature(p.props.shape)} }): ${p.description}`),
  ];
  return lines.join('\n');
}

function simplifyFieldForTool(schema: any): z.ZodType {
  const def = schema?.def;
  if (!def) return z.string();
  if (def.type === 'optional' || def.type === 'nullable') return simplifyFieldForTool(def.innerType);
  if (def.type === 'string' || def.type === 'enum') return z.string();
  if (def.type === 'number') return z.number();
  if (def.type === 'boolean') return z.boolean();
  if (def.type === 'array') {
    const elemDef = def.element?.def;
    if (elemDef?.type === 'number') return z.array(z.number());
    if (elemDef?.type === 'array') return z.array(z.array(z.number()));
    return z.array(z.string());
  }
  if (def.type === 'union') {
    const opts = (def.options ?? []).map((o: any) => o?.def?.type);
    if (opts.includes('string')) return z.string();
  }
  return z.string();
}

/**
 * Provider-safe Tool Calling / Structured Output schema using a flat `type` enum
 * and explicit merged `props` fields (no `oneOf`/`anyOf`/`const` or empty `additionalProperties`,
 * compatible with OpenAI, Anthropic, Gemini, OpenRouter, Bedrock, and Vercel AI SDK).
 */
export function createFigureToolSchema(selectedParts: readonly FigurePart[] = []) {
  const partMap = createPartMap(selectedParts);
  const typeNames: [string, ...string[]] = [
    'Connector', 'Compartment', 'Place', 'Legend',
    ...partMap.keys(),
  ];
  const mergedProps: Record<string, z.ZodType> = {};
  const addShape = (shape: Record<string, any>) => {
    for (const [key, field] of Object.entries(shape)) {
      if (!mergedProps[key]) mergedProps[key] = simplifyFieldForTool(field).optional();
    }
  };
  for (const d of Object.values(directiveSpecs)) addShape(d.props.shape);
  for (const p of partMap.values()) addShape(p.props.shape);

  return z.object({
    title: z.string().optional(),
    direction: z.enum(['auto', 'LR', 'TB', 'cycle']).optional(),
    items: z.array(z.object({
      type: z.enum(typeNames),
      id: z.string().optional(),
      props: z.object(mergedProps),
    })),
  }).describe('Render an auto-layout scientific figure. Pass valid component `type` names and their `props` per the component reference.');
}

/**
 * Build a strict discriminatedUnion Zod validator for runtime checking of JSON specs.
 */
export function createFigureSchema(selectedParts: readonly FigurePart[] = []) {
  const partMap = createPartMap(selectedParts);
  const nodeSchemas: [z.ZodObject, z.ZodObject, ...z.ZodObject[]] = [
    z.object({type: z.literal('Connector'), id: z.string().optional(), props: connectorProps}).describe(directiveSpecs.Connector.description),
    z.object({type: z.literal('Compartment'), id: z.string().optional(), props: compartmentProps}).describe(directiveSpecs.Compartment.description),
    z.object({type: z.literal('Place'), id: z.string().optional(), props: placeProps}).describe(directiveSpecs.Place.description),
    z.object({type: z.literal('Legend'), id: z.string().optional(), props: legendProps}).describe(directiveSpecs.Legend.description),
  ];
  for (const part of partMap.values()) {
    nodeSchemas.push(
      z.object({
        type: z.literal(part.name),
        id: z.string().optional(),
        props: part.props,
      }).describe(part.description),
    );
  }
  return z.object({
    title: z.string().optional(),
    direction: z.enum(['auto', 'LR', 'TB', 'cycle']).optional(),
    items: z.array(z.discriminatedUnion('type', nodeSchemas)),
  }).describe('Auto-layout scientific diagram. Use Place for 2D scenes and Compartment(shape="cell"|"nucleus"|"vesicle"|"box") for enclosing regions.');
}

export interface ScientificFigureProps {
  spec: ScientificFigureSpec;
  parts: readonly FigurePart[] | Map<string, FigurePart>;
}

/**
 * Standalone React component that renders a JSON `ScientificFigureSpec` with zero OpenUI dependency.
 */
export function ScientificFigure({spec, parts}: ScientificFigureProps) {
  const partMap = useMemo(
    () => (parts instanceof Map ? parts : createPartMap(parts)),
    [parts],
  );
  const elements: SceneNode[] = Array.isArray(spec.items) ? spec.items : [];
  const direction: Direction = spec.direction ?? 'auto';
  return <div style={{width: '100%', minWidth: 0}}>
    <Figure elements={elements} parts={partMap} direction={direction} title={spec.title}/>
  </div>;
}

export function createScientificRenderer(options: CoreRendererOptions = {}): ScientificRenderer {
  const partMap = createPartMap(options.parts ?? []);
  const parts = [...partMap.values()];
  const schema = createFigureSchema(options.parts ?? []);
  const toolSchema = createFigureToolSchema(options.parts ?? []);
  const prompt = createFigurePrompt(options.parts ?? []);
  return {
    parts,
    partMap,
    schema,
    toolSchema,
    prompt,
    Figure: ({spec}) => <ScientificFigure spec={spec} parts={partMap}/>,
  };
}

export async function loadScientificRenderer(options: LoadRendererOptions = {}): Promise<ScientificRenderer> {
  const selected = options.domains ?? (Object.keys(domainCatalog) as Domain[]);
  const loaded = await loadDomains(selected);
  return createScientificRenderer({parts: [...loaded, ...(options.parts ?? [])]});
}
