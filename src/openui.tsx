import {
  createLibrary, defineComponent, useIsStreaming,
  type ElementNode, type Library, type LibraryDefinition, type LibraryExtension,
} from '@openuidev/react-lang';
import {z} from 'zod/v4';
import {
  compartmentProps, connectorProps, directiveSpecs, legendProps, placeProps,
  type FigurePart, type FigureTheme, type SceneNode,
} from './parts.js';
import {Figure} from './Figure.js';
import {createPartMap, domainCatalog, loadDomains, type Domain} from './core.js';

export type Components = LibraryDefinition['components'];

export interface ScientificKit {
  library: Library;
  components: Components;
  componentGroups: {name: string; components: string[]}[];
  extension: (slots?: string[]) => LibraryExtension<never>;
}

export interface CoreKitOptions {
  parts?: readonly FigurePart[];
}

export interface LoadKitOptions {
  domains?: readonly Domain[];
  parts?: readonly FigurePart[];
}

function isOpenUIElement(value: unknown): value is ElementNode {
  if (!value || typeof value !== 'object') return false;
  const node = value as Partial<ElementNode>;
  return node.type === 'element' && typeof node.typeName === 'string' && !!node.props;
}

/**
 * Convert an OpenUI Lang `ElementNode` tree (including nested element refs inside
 * `Compartment.members` or `Place.target`) into framework-neutral `SceneNode`s.
 */
export function fromOpenUIElement(el: ElementNode, streaming = false): SceneNode | null {
  if (streaming && el.partial) return null;
  const rawProps = (el.props ?? {}) as Record<string, unknown>;
  let props: Record<string, unknown> = rawProps;

  if (el.typeName === 'Compartment' && Array.isArray(rawProps.members)) {
    const members: unknown[] = [];
    for (const member of rawProps.members) {
      if (isOpenUIElement(member)) {
        const converted = fromOpenUIElement(member, streaming);
        if (converted) members.push(converted);
      } else {
        members.push(member);
      }
    }
    props = {...rawProps, members};
  } else if (el.typeName === 'Place' && isOpenUIElement(rawProps.target)) {
    const converted = fromOpenUIElement(rawProps.target, streaming);
    props = {...rawProps, target: converted ?? ''};
  }

  return {
    type: el.typeName,
    id: el.statementId,
    key: el.componentId,
    props,
  };
}

const ConnectorComponent = defineComponent({
  name: directiveSpecs.Connector.name,
  description: directiveSpecs.Connector.description,
  props: connectorProps,
  component: () => null,
});

const CompartmentComponent = defineComponent({
  name: directiveSpecs.Compartment.name,
  description: directiveSpecs.Compartment.description,
  props: compartmentProps,
  component: () => null,
});

const PlaceComponent = defineComponent({
  name: directiveSpecs.Place.name,
  description: directiveSpecs.Place.description,
  props: placeProps,
  component: () => null,
});

const LegendComponent = defineComponent({
  name: directiveSpecs.Legend.name,
  description: directiveSpecs.Legend.description,
  props: legendProps,
  component: () => null,
});

export function buildScientificKit(selectedParts: readonly FigurePart[] = []): ScientificKit {
  const partMap = createPartMap(selectedParts);
  const records: Components = [ConnectorComponent, CompartmentComponent, PlaceComponent, LegendComponent];
  for (const part of partMap.values()) {
    records.push(defineComponent({
      name: part.name,
      description: part.description,
      props: part.props,
      component: () => null,
    }));
  }

  const figure = defineComponent({
    name: 'ScientificFigure',
    description: 'Auto-layout scientific diagram. Include every drawn part in items (or as element refs in Compartment/Place). direction: auto, LR, TB, BT, or cycle; use Place(target, col, row) for 2D scenes.',
    props: z.object({
      items: z.array(z.union(records.map(record => record.ref))),
      title: z.string().optional(),
      direction: z.enum(['auto', 'LR', 'TB', 'BT', 'cycle']).optional(),
      theme: z.enum(['textbook', 'journal', 'monochrome', 'dark']).optional(),
    }),
    component: function ScientificFigureView({props, bindSource}) {
      const streaming = useIsStreaming();
      const elements: SceneNode[] = [];
      for (const el of Array.isArray(props.items) ? props.items.flat() : []) {
        if (!isOpenUIElement(el)) continue;
        const node = fromOpenUIElement(el, streaming);
        if (node) elements.push(node);
      }
      return <div {...bindSource?.()} style={{width: '100%', minWidth: 0}}>
        <Figure
          elements={elements}
          parts={partMap}
          direction={props.direction ?? 'auto'}
          title={props.title}
          theme={(props.theme as FigureTheme | undefined) ?? 'textbook'}
          streaming={streaming}
        />
      </div>;
    },
  });

  const components: Components = [figure, ...records];
  const componentGroups = [{name: 'Scientific figures', components: components.map(c => c.name)}];
  const library = createLibrary({
    id: 'open-scientific-ui', root: figure.name, components, componentGroups,
  });
  function extension(slots?: string[]): LibraryExtension<never> {
    return {components: {add: [slots?.length ? {component: figure, slots} : figure, ...records]}};
  }
  return {library, components, componentGroups, extension};
}

export function createCoreScientificKit(options: CoreKitOptions = {}): ScientificKit {
  return buildScientificKit(options.parts ?? []);
}

export async function loadScientificKit(options: LoadKitOptions = {}): Promise<ScientificKit> {
  const selected = options.domains ?? (Object.keys(domainCatalog) as Domain[]);
  const loaded = await loadDomains(selected);
  return buildScientificKit([...loaded, ...(options.parts ?? [])]);
}
