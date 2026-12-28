import {z} from 'zod/v4';
import type {ReactNode} from 'react';

export type Glyph = {width: number; height: number; content: ReactNode};

export type FigurePart<T extends z.ZodObject = z.ZodObject> = {
  name: string;
  description: string;
  props: T;
  glyph: (props: unknown) => Glyph | null;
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
  props: Record<string, unknown>;
};

export type Direction = 'auto' | 'LR' | 'TB' | 'cycle';

export type ScientificFigureSpec = {
  title?: string;
  direction?: Direction;
  items: SceneNode[];
};

// All dimensions are SVG user units. The label is typeset separately by the figure.
export function defineFigurePart<T extends z.ZodObject>(
  name: string, description: string, props: T, draw: (value: z.infer<T>) => Glyph,
): FigurePart<T> {
  return {
    name,
    description,
    props,
    glyph(input) {
      const parsed = props.safeParse(input);
      return parsed.success ? draw(parsed.data) : null;
    },
  };
}

export function glyph(width: number, height: number, content: ReactNode): Glyph {
  return {width, height, content};
}

export const label = z.string();
export const named = () => z.object({label});
export const ink = '#243957';
export const slate = '#506583';
export const teal = '#007f82';
export const blue = '#3768c7';
export const violet = '#7750be';
export const coral = '#c25039';
export const gold = '#b3750e';

export const toneColors = {slate, blue, teal, violet, coral, gold} as const;
export type ConnectorTone = keyof typeof toneColors;
export type CompartmentTone = ConnectorTone;
export type CompartmentShape = 'box' | 'cell' | 'nucleus' | 'vesicle';

export function symbol(name: string, description: string, content: ReactNode, width = 108, height = 84) {
  return defineFigurePart(name, description, named(), () => glyph(width, height, content));
}

export const connectorProps = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  kind: z.enum(['arrow', 'both', 'line', 'inhibit', 'dashed']).optional(),
  tone: z.enum(['slate', 'blue', 'teal', 'violet', 'coral', 'gold']).optional(),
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
    description: 'Connect two parts or compartments by id, statement name, or unique label.',
    props: connectorProps,
  },
  Compartment: {
    name: 'Compartment' as const,
    description: 'Enclose parts or nested compartments (by id, name, label, or nested node). Optional shape: box, cell (double membrane), nucleus (dashed oval), vesicle.',
    props: compartmentProps,
  },
  Place: {
    name: 'Place' as const,
    description: 'Optional 2D grid slot (col, row >= 0) for a part (by id, name, label, or nested node) to compose compact multi-column textbook illustrations.',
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
