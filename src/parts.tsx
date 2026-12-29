import {z} from 'zod/v4';
import type {ReactNode} from 'react';

export type PortSide = 'left' | 'right' | 'top' | 'bottom';

export type GlyphPort = {
  x: number;
  y: number;
  side?: PortSide;
};

export type Glyph = {
  width: number;
  height: number;
  content: ReactNode;
  ports?: Record<string, GlyphPort>;
};

export type Direction = 'auto' | 'LR' | 'TB' | 'BT' | 'cycle';
export type FlowAxis = 'LR' | 'TB' | 'BT' | 'cycle';
export type FigureTheme = 'textbook' | 'journal' | 'monochrome' | 'dark';

export type GlyphContext = {
  direction: FlowAxis;
  theme: FigureTheme;
};

export type FigurePart<T extends z.ZodObject = z.ZodObject> = {
  name: string;
  description: string;
  props: T;
  aliases?: Record<string, string>;
  glyph: (props: unknown, ctx?: GlyphContext) => Glyph | null;
};

/**
 * Framework-neutral scene node accepted by the scientific figure layout & SVG engine.
 * Can be authored directly as JSON (e.g. from LLM Tool Calling / Structured Outputs)
 * or produced by an adapter such as `@confocal/open-scientific-ui/openui`.
 */
export type SceneNode = {
  type: string;
  id?: string;
  key?: string;
  /** Optional inline 2D grid column (>= 0), shorthand for a separate `Place` directive. */
  col?: number;
  /** Optional inline 2D grid row (>= 0), shorthand for a separate `Place` directive. */
  row?: number;
  props: Record<string, unknown>;
};

export type ScientificFigureSpec = {
  title?: string;
  direction?: Direction;
  theme?: FigureTheme;
  items: SceneNode[];
};

export type ThemePalette = {
  bg: string;
  surface: string;
  pillBg: string;
  border: string;
  ink: string;
  slate: string;
  teal: string;
  blue: string;
  violet: string;
  coral: string;
  gold: string;
};

export const themePalettes: Record<FigureTheme, ThemePalette> = {
  textbook: {
    bg: '#ffffff',
    surface: '#f8fafc',
    pillBg: '#ffffff',
    border: '#d5dfec',
    ink: '#243957',
    slate: '#506583',
    teal: '#007f82',
    blue: '#3768c7',
    violet: '#7750be',
    coral: '#c25039',
    gold: '#b3750e',
  },
  journal: {
    bg: '#ffffff',
    surface: '#f8fafc',
    pillBg: '#ffffff',
    border: '#cbd5e1',
    ink: '#0f172a',
    slate: '#475569',
    teal: '#009e73',
    blue: '#0072b2',
    violet: '#cc79a7',
    coral: '#d55e00',
    gold: '#e69f00',
  },
  monochrome: {
    bg: '#ffffff',
    surface: '#f3f4f6',
    pillBg: '#ffffff',
    border: '#d1d5db',
    ink: '#111827',
    slate: '#4b5563',
    teal: '#374151',
    blue: '#1f2937',
    violet: '#111827',
    coral: '#374151',
    gold: '#4b5563',
  },
  dark: {
    bg: '#0f172a',
    surface: '#1e293b',
    pillBg: '#0f172a',
    border: '#334155',
    ink: '#e2e8f0',
    slate: '#94a3b8',
    teal: '#2dd4bf',
    blue: '#60a5fa',
    violet: '#c084fc',
    coral: '#fb7185',
    gold: '#fbbf24',
  },
};

export const defaultContext: GlyphContext = {direction: 'LR', theme: 'textbook'};

const ENUM_SYNONYMS: Record<string, string> = {
  linear: 'dense',
  mlp: 'dense',
  fully_connected: 'dense',
  fc: 'dense',
  layernorm: 'norm',
  batchnorm: 'norm',
  rms_norm: 'norm',
  pos_enc: 'positional',
  positional_encoding: 'positional',
  lstm: 'rnn',
  gru: 'rnn',
  mixture_of_experts: 'moe',
  corona: 'coronavirus',
  sars_cov_2: 'coronavirus',
  covid: 'coronavirus',
  phage: 'bacteriophage',
  hiv: 'retrovirus',
  spherical: 'enveloped',
  rod: 'bacillus',
  round: 'coccus',
  spiral_bacteria: 'spirillum',
  reversible: 'equilibrium',
  bidirectional: 'both',
  dotted: 'dashed',
  inhibit_arrow: 'inhibit',
  blunt: 'inhibit',
  hadamard: 'h',
  pauli_x: 'x',
  pauli_y: 'y',
  pauli_z: 'z',
  not_gate: 'not',
  cx: 'cnot',
  controlled_not: 'cnot',
  measurement: 'measure',
};

function unwrapField(schema: any): {inner: any; optional: boolean} {
  let cur = schema;
  let optional = false;
  while (cur?.def && (cur.def.type === 'optional' || cur.def.type === 'nullable' || cur.def.type === 'default')) {
    if (cur.def.type === 'optional' || cur.def.type === 'default') optional = true;
    cur = cur.def.innerType;
  }
  return {inner: cur, optional};
}

function getEnumValues(inner: any): string[] {
  const def = inner?.def;
  if (!def || def.type !== 'enum') return [];
  if (Array.isArray(inner.options)) return inner.options.map(String);
  return Object.values(def.entries ?? {}).map(String);
}

function matchEnumOption(raw: unknown, options: string[]): string | undefined {
  if (!options.length) return undefined;
  const str = String(raw ?? '').trim();
  if (!str) return undefined;
  if (options.includes(str)) return str;
  const norm = str.toLowerCase().replace(/[\s-]+/g, '_');
  const direct = options.find(o => o.toLowerCase() === norm);
  if (direct) return direct;
  const syn = ENUM_SYNONYMS[norm];
  if (syn && options.includes(syn)) return syn;
  const partial = options.find(o => norm.includes(o.toLowerCase()) || o.toLowerCase().includes(norm));
  return partial;
}

function parseLooseArray(raw: unknown, elemSchema: any): unknown[] | undefined {
  const {inner: elemInner} = unwrapField(elemSchema);
  const elemType = elemInner?.def?.type;
  if (Array.isArray(raw)) {
    if (elemType === 'string') return raw.map(v => String(v ?? ''));
    if (elemType === 'number') {
      const nums = raw.map(v => Number(v)).filter(n => Number.isFinite(n));
      return nums.length ? nums : undefined;
    }
    if (elemType === 'array' && raw.length > 0 && !Array.isArray(raw[0])) {
      return [raw];
    }
    return raw;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parseLooseArray(parsed, elemSchema);
      } catch {
        // continue to delimiter split
      }
    }
    if (elemType === 'number') {
      const nums = trimmed.split(/[\s,×xX*;|]+/).filter(Boolean).map(Number).filter(n => Number.isFinite(n));
      return nums.length ? nums : undefined;
    }
    if (elemType === 'string') {
      const parts = trimmed.split(/\s*[,;|]\s*/).filter(Boolean);
      return parts.length ? parts : [trimmed];
    }
  }
  return undefined;
}

/**
 * Self-healing prop coercion so minor LLM hallucinations (wrong optional enum spelling,
 * stringified numbers/arrays, legacy prop aliases, or missing label) degrade gracefully
 * to valid defaults instead of dropping the node and severing incident Connectors.
 */
export function coercePartProps<T extends z.ZodObject>(
  propsSchema: T,
  input: unknown,
  aliases?: Record<string, string>,
): z.infer<T> | null {
  const base: Record<string, unknown> =
    input && typeof input === 'object' && !Array.isArray(input)
      ? {...(input as Record<string, unknown>)}
      : typeof input === 'string'
        ? {label: input}
        : {};

  if (aliases) {
    for (const [legacyKey, canonicalKey] of Object.entries(aliases)) {
      if (base[canonicalKey] === undefined && base[legacyKey] !== undefined) {
        base[canonicalKey] = base[legacyKey];
      }
    }
  }

  const fast = propsSchema.safeParse(base);
  if (fast.success) return fast.data;

  const shape = propsSchema.shape as Record<string, any>;
  for (const [key, fieldSchema] of Object.entries(shape)) {
    const {inner, optional} = unwrapField(fieldSchema);
    const kind = inner?.def?.type;
    const val = base[key];

    if (val === undefined || val === null) {
      if (optional) {
        delete base[key];
        continue;
      }
      if (key === 'label' || kind === 'string') base[key] = key === 'smiles' ? 'C' : key === 'symbol' ? '?' : '';
      else if (kind === 'number') base[key] = 0.5;
      else if (kind === 'boolean') base[key] = false;
      else if (kind === 'enum') base[key] = getEnumValues(inner)[0] ?? '';
      else if (kind === 'array') {
        const {inner: elem} = unwrapField(inner?.def?.element);
        base[key] = elem?.def?.type === 'array' ? [[0, 0], [1, 1]] : ['A'];
      }
      continue;
    }

    if (kind === 'string' && typeof val !== 'string') {
      base[key] = String(val);
    } else if (kind === 'number') {
      const n = typeof val === 'number' ? val : Number(String(val).replace(/[^\d.eE+-]/g, ''));
      if (Number.isFinite(n)) {
        base[key] = n;
      } else if (optional) {
        delete base[key];
      } else {
        base[key] = 0;
      }
    } else if (kind === 'boolean' && typeof val !== 'boolean') {
      const s = String(val).trim().toLowerCase();
      base[key] = s === 'true' || s === '1' || s === 'yes';
    } else if (kind === 'enum') {
      const opts = getEnumValues(inner);
      const matched = matchEnumOption(val, opts);
      if (matched !== undefined) {
        base[key] = matched;
      } else if (optional) {
        delete base[key];
      } else if (opts.length) {
        base[key] = opts[0];
      }
    } else if (kind === 'array') {
      const coerced = parseLooseArray(val, inner?.def?.element);
      if (coerced !== undefined) {
        base[key] = coerced;
      } else if (optional) {
        delete base[key];
      }
    }
  }

  let retry = propsSchema.safeParse(base);
  if (retry.success) return retry.data;

  // Strip any remaining failing optional fields (e.g. out-of-range optional int) and clamp required numbers
  for (const issue of retry.error.issues) {
    const topKey = String(issue.path[0] ?? '');
    if (!topKey || !(topKey in shape)) continue;
    const {inner, optional} = unwrapField(shape[topKey]);
    if (optional) {
      delete base[topKey];
    } else if (inner?.def?.type === 'number' && typeof base[topKey] === 'number') {
      const num = base[topKey] as number;
      if (num >= 1) base[topKey] = 0.5;
      else if (num < 0) base[topKey] = 0;
    } else if (inner?.def?.type === 'string' && !base[topKey]) {
      base[topKey] = '?';
    }
  }
  retry = propsSchema.safeParse(base);
  return retry.success ? retry.data : null;
}

// All dimensions are SVG user units. The label is typeset separately by the figure.
export function defineFigurePart<T extends z.ZodObject>(
  name: string,
  description: string,
  props: T,
  draw: (value: z.infer<T>, ctx: GlyphContext) => Glyph,
  options?: {aliases?: Record<string, string>},
): FigurePart<T> {
  return {
    name,
    description,
    props,
    aliases: options?.aliases,
    glyph(input, ctx = defaultContext) {
      const coerced = coercePartProps(props, input, options?.aliases);
      return coerced ? draw(coerced, ctx) : null;
    },
  };
}

export function glyph(
  width: number,
  height: number,
  content: ReactNode,
  ports?: Record<string, GlyphPort>,
): Glyph {
  return ports ? {width, height, content, ports} : {width, height, content};
}

export const label = z.string();
export const named = () => z.object({label});

export const ink = 'var(--sci-ink, #243957)';
export const slate = 'var(--sci-slate, #506583)';
export const teal = 'var(--sci-teal, #007f82)';
export const blue = 'var(--sci-blue, #3768c7)';
export const violet = 'var(--sci-violet, #7750be)';
export const coral = 'var(--sci-coral, #c25039)';
export const gold = 'var(--sci-gold, #b3750e)';

export const toneColors = {slate, blue, teal, violet, coral, gold} as const;
export type ConnectorTone = keyof typeof toneColors;
export type CompartmentTone = ConnectorTone;
export type CompartmentShape = 'box' | 'cell' | 'nucleus' | 'vesicle';

export function resolveToneHex(tone: string, theme: FigureTheme = 'textbook'): string {
  const pal = themePalettes[theme] ?? themePalettes.textbook;
  if (tone in pal) return pal[tone as keyof ThemePalette];
  return tone;
}

export function symbol(
  name: string,
  description: string,
  content: ReactNode,
  width = 108,
  height = 84,
  ports?: Record<string, GlyphPort>,
) {
  return defineFigurePart(name, description, named(), () => glyph(width, height, content, ports));
}

export function fallbackGlyph(typeName: string, text?: string): Glyph {
  const badge = (typeName || 'Node').slice(0, 14);
  const w = Math.max(92, Math.min(148, badge.length * 8 + 28));
  return glyph(w, 56, <g>
    <rect x={4} y={6} width={w - 8} height={44} rx={10} fill="#eef4ff" fillOpacity={0.75} stroke={blue} strokeWidth={1.8}/>
    <text x={w / 2} y={text ? 32 : 33} textAnchor="middle" fontSize={12} fontWeight={700} fill={blue}>{badge}</text>
  </g>);
}

export const connectorProps = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  sublabel: z.string().optional(),
  kind: z.enum(['arrow', 'both', 'line', 'inhibit', 'dashed', 'equilibrium']).optional(),
  tone: z.enum(['slate', 'blue', 'teal', 'violet', 'coral', 'gold']).optional(),
  fromPort: z.string().optional(),
  toPort: z.string().optional(),
});

export const compartmentProps = z.object({
  label,
  members: z.array(z.union([z.string(), z.any()])),
  tone: z.enum(['slate', 'blue', 'teal', 'violet', 'coral', 'gold']).optional(),
  shape: z.enum(['box', 'cell', 'nucleus', 'vesicle']).optional(),
});

export const placeProps = z.object({
  target: z.union([z.string(), z.any()]),
  col: z.number().int().min(0),
  row: z.number().int().min(0),
});

export const legendProps = z.object({
  label,
  color: z.string(),
});

export const directiveSpecs = {
  Connector: {
    name: 'Connector' as const,
    description: 'Connect two parts or compartments by id, statement name, or unique label (supports kind="equilibrium" for ⇌, optional sublabel below arrow, and optional fromPort/toPort or "id:port").',
    props: connectorProps,
  },
  Compartment: {
    name: 'Compartment' as const,
    description: 'Enclose parts or nested compartments (by id, name, label, or nested node). Optional shape: box, cell (double membrane), nucleus (dashed oval), vesicle.',
    props: compartmentProps,
  },
  Place: {
    name: 'Place' as const,
    description: 'Optional 2D grid slot (col, row >= 0) for a part (or pass col, row directly on any item) to compose compact multi-column textbook illustrations.',
    props: placeProps,
  },
  Legend: {
    name: 'Legend' as const,
    description: 'Color key below the figure.',
    props: legendProps,
  },
};

export const Annotation = defineFigurePart('Annotation', 'Text note.', named(),
  () => glyph(0, 0, null));

export function svgImage(svg: string, width: number, height: number) {
  const href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return <image width={width} height={height} preserveAspectRatio="xMidYMid meet" href={href}/>;
}
