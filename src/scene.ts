import type {z} from 'zod/v4';
import {
  compartmentProps, connectorProps, legendProps, placeProps,
  type CompartmentShape, type CompartmentTone, type ConnectorTone, type Direction, type FigurePart, type Glyph, type SceneNode,
} from './parts.js';
import {typeset} from './text.js';
import {arrange} from './graph.js';

type Item = {key: string; label: string; statement?: string; art: Glyph};
type RawRegion = {
  label: string;
  members: string[];
  tone?: CompartmentTone;
  shape?: CompartmentShape;
  statement?: string;
};
type Link = z.infer<typeof connectorProps>;
type Placement = {target: string; col: number; row: number};
type Key = z.infer<typeof legendProps>;

const SIDE_PAD = 10;
const BOTTOM_PAD = 8;

function isSceneNode(value: unknown): value is SceneNode {
  if (!value || typeof value !== 'object') return false;
  const node = value as Partial<SceneNode>;
  return typeof node.type === 'string' && !!node.props && typeof node.props === 'object';
}

function lookup(entries: {label: string; statement?: string}[]) {
  const statements = new Map<string, number>();
  const labels = new Map<string, number>();
  entries.forEach(({label, statement}, i) => {
    if (statement) statements.set(statement, statements.has(statement) ? -1 : i);
    if (label) labels.set(label, labels.has(label) ? -1 : i);
  });
  return (name: string) => statements.get(name) ?? labels.get(name) ?? -1;
}

function createsCycle(parents: number[], child: number, candidateParent: number) {
  let cursor = candidateParent;
  while (cursor >= 0) {
    if (cursor === child) return true;
    cursor = parents[cursor];
  }
  return false;
}

export function scene(elements: SceneNode[], parts: Map<string, FigurePart>) {
  const items: Item[] = [], links: Link[] = [], rawGroups: RawRegion[] = [], places: Placement[] = [], keys: Key[] = [];
  const seenKeys = new Set<string>();
  const seenGroups = new Set<string>();

  const registerElement = (el: SceneNode): string | null => {
    if (el.type === 'Connector') {
      const link = connectorProps.safeParse(el.props);
      if (link.success) links.push(link.data);
      return null;
    }
    if (el.type === 'Place') {
      const p = placeProps.safeParse(el.props);
      if (p.success) {
        let target: string | null = null;
        if (typeof p.data.target === 'string') {
          target = p.data.target;
        } else if (isSceneNode(p.data.target)) {
          target = registerElement(p.data.target);
        }
        if (target) places.push({target, col: p.data.col, row: p.data.row});
      }
      return null;
    }
    if (el.type === 'Legend') {
      const key = legendProps.safeParse(el.props);
      if (key.success) keys.push(key.data);
      return null;
    }
    if (el.type === 'Compartment') {
      const groupKey = el.key ?? el.id ?? '';
      if (groupKey && seenGroups.has(groupKey)) return el.id ?? (typeof el.props.label === 'string' ? el.props.label : null);
      const parsed = compartmentProps.safeParse(el.props);
      if (!parsed.success) return null;
      if (groupKey) seenGroups.add(groupKey);
      const memberRefs: string[] = [];
      for (const rawMember of parsed.data.members) {
        if (typeof rawMember === 'string') {
          memberRefs.push(rawMember);
        } else if (isSceneNode(rawMember)) {
          const ref = registerElement(rawMember);
          if (ref) memberRefs.push(ref);
        }
      }
      rawGroups.push({
        label: parsed.data.label,
        members: memberRefs,
        tone: parsed.data.tone,
        shape: parsed.data.shape,
        statement: el.id,
      });
      return el.id ?? (parsed.data.label || null);
    }
    const art = parts.get(el.type)?.glyph(el.props);
    if (!art) return null;
    const key = el.key ?? el.id ?? el.type + ':' + items.length;
    const itemLabel = typeof el.props.label === 'string' ? el.props.label : '';
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      items.push({key, statement: el.id, label: itemLabel, art});
    }
    return el.id ?? (itemLabel || null);
  };

  for (const el of elements) {
    registerElement(el);
  }

  const itemIndex = lookup(items);
  const groupIndex = lookup(rawGroups);

  // Resolve direct item memberships and explicit nested compartment references.
  const rawParent = rawGroups.map(() => -1);
  const listedItems = rawGroups.map(() => new Set<number>());
  rawGroups.forEach((group, g) => {
    for (const ref of group.members) {
      const itemIdx = itemIndex(ref);
      if (itemIdx >= 0) {
        listedItems[g].add(itemIdx);
        continue;
      }
      const childIdx = groupIndex(ref);
      if (childIdx >= 0 && childIdx !== g && rawParent[childIdx] < 0 && !createsCycle(rawParent, childIdx, g)) {
        rawParent[childIdx] = g;
      }
    }
  });

  // Compute full item coverage (including explicit children) for implicit subset nesting.
  const coveredMemo = new Map<number, Set<number>>();
  const coveredItems = (g: number): Set<number> => {
    const existing = coveredMemo.get(g);
    if (existing) return existing;
    const set = new Set<number>(listedItems[g]);
    rawParent.forEach((p, child) => {
      if (p === g) {
        for (const itemIdx of coveredItems(child)) set.add(itemIdx);
      }
    });
    coveredMemo.set(g, set);
    return set;
  };
  rawGroups.forEach((_, g) => coveredItems(g));

  rawGroups.forEach((_, b) => {
    if (rawParent[b] >= 0) return;
    const setB = coveredItems(b);
    if (!setB.size) return;
    let bestParent = -1;
    let bestSize = Infinity;
    rawGroups.forEach((_, a) => {
      if (a === b) return;
      const setA = coveredItems(a);
      if (setA.size <= setB.size || setA.size >= bestSize) return;
      for (const itemIdx of setB) {
        if (!setA.has(itemIdx)) return;
      }
      if (!createsCycle(rawParent, b, a)) {
        bestParent = a;
        bestSize = setA.size;
      }
    });
    if (bestParent >= 0) rawParent[b] = bestParent;
  });

  const rawDepth = (g: number): number => {
    let d = 0, cur = rawParent[g];
    while (cur >= 0) { d++; cur = rawParent[cur]; }
    return d;
  };

  // Assign each item to its deepest enclosing compartment.
  const itemOwner = items.map(() => -1);
  const rawOrderByDepth = rawGroups.map((_, g) => g).sort((a, b) => rawDepth(b) - rawDepth(a) || a - b);
  for (const g of rawOrderByDepth) {
    for (const itemIdx of listedItems[g]) {
      if (itemOwner[itemIdx] < 0) itemOwner[itemIdx] = g;
    }
  }

  const rawMembers = rawGroups.map(() => [] as number[]);
  itemOwner.forEach((g, itemIdx) => {
    if (g >= 0) rawMembers[g].push(itemIdx);
  });
  const alive = rawGroups.map(() => false);
  for (const g of rawOrderByDepth) {
    const hasChild = rawParent.some((p, c) => p === g && alive[c]);
    alive[g] = rawMembers[g].length > 0 || hasChild;
  }

  // Order surviving compartments outer-to-inner and remap indices cleanly.
  const keptRaw = rawGroups
    .map((_, g) => g)
    .filter(g => alive[g])
    .sort((a, b) => rawDepth(a) - rawDepth(b) || a - b);
  const remap = new Map<number, number>();
  keptRaw.forEach((rawIdx, idx) => remap.set(rawIdx, idx));

  const regions = keptRaw.map((rawIdx, idx) => {
    const group = rawGroups[rawIdx];
    const shape: CompartmentShape = group.shape ?? 'box';
    const caption = typeset(group.label, 190, 13);
    const parent = rawParent[rawIdx] >= 0 ? (remap.get(rawParent[rawIdx]) ?? -1) : -1;
    const extraPad = shape === 'cell' ? 14 : shape === 'nucleus' || shape === 'vesicle' ? 10 : 0;
    const headerPad = (caption.height ? caption.height + 10 : 8) + extraPad;
    return {
      caption,
      tone: (group.tone ?? 'blue') as CompartmentTone,
      shape,
      parent,
      depth: rawDepth(rawIdx),
      members: rawMembers[rawIdx],
      children: [] as number[],
      headerPad,
      minWidth: caption.width ? caption.width + 28 + extraPad * 2 : 0,
      index: idx,
    };
  });
  regions.forEach((r, idx) => {
    if (r.parent >= 0) regions[r.parent].children.push(idx);
  });

  // Helper to locate a representative descendant item inside a compartment (for compartment-to-compartment Connectors)
  const regionFirstItem = (rIdx: number): number => {
    const r = regions[rIdx];
    if (!r) return -1;
    if (r.members.length) return r.members[0];
    for (const c of r.children) {
      const found = regionFirstItem(c);
      if (found >= 0) return found;
    }
    return -1;
  };
  const resolveEndpoint = (ref: string) => {
    const itemIdx = itemIndex(ref);
    if (itemIdx >= 0) return {node: itemIdx, region: -1};
    const rawG = groupIndex(ref);
    const rIdx = rawG >= 0 ? (remap.get(rawG) ?? -1) : -1;
    if (rIdx >= 0) {
      const anchor = regionFirstItem(rIdx);
      if (anchor >= 0) return {node: anchor, region: rIdx};
    }
    return {node: -1, region: -1};
  };

  // Resolve explicit 2D placements (Place directives)
  const placements = new Map<number, {col: number; row: number}>();
  for (const p of places) {
    const idx = itemIndex(p.target);
    if (idx >= 0) placements.set(idx, {col: p.col, row: p.row});
  }

  // Resolve edges early so TB header-inset deduplication knows which nodes are internal roots.
  const edges = links.flatMap(({from: a, to: b, label, kind, tone}) => {
    const src = resolveEndpoint(a), dst = resolveEndpoint(b);
    if (src.node < 0 || dst.node < 0) return [];
    const caption = typeset(label ?? '', 126, 12);
    return [{
      from: src.node,
      to: dst.node,
      fromRegion: src.region,
      toRegion: dst.region,
      kind: kind ?? 'arrow',
      tone: (tone ?? 'slate') as ConnectorTone,
      caption,
      width: caption.width ? caption.width + 12 : 0,
      height: caption.height ? caption.height + 6 : 0,
    }];
  });

  // Compact textbook proportions when rendering dense multi-step diagrams (7+ connected or placed nodes).
  const dense = (edges.length > 0 || placements.size > 0) && items.length >= 7;
  const artScale = dense ? 0.78 : 1;
  const captionFontSize = dense ? 13 : 14.5;

  // Build ancestor list per item + region descendant membership sets
  const itemAncestors = items.map((_, i) => {
    const list: (typeof regions)[number][] = [];
    let cur = itemOwner[i] >= 0 ? (remap.get(itemOwner[i]) ?? -1) : -1;
    while (cur >= 0) {
      list.push(regions[cur]);
      cur = regions[cur].parent;
    }
    return list;
  });

  const regionAllItems = regions.map((_, rIdx) => {
    const set = new Set<number>();
    itemAncestors.forEach((ancs, i) => {
      if (ancs.some(r => r.index === rIdx)) set.add(i);
    });
    return set;
  });

  // For TB flows: identify nodes inside a region that have an incoming edge from another node
  // in the same region (so they sit strictly below a predecessor and don't need redundant headerPad).
  const internalNonTop = regions.map((_, rIdx) => {
    const members = regionAllItems[rIdx];
    const hasInternalIn = new Set<number>();
    for (const e of edges) {
      if (e.from !== e.to && members.has(e.from) && members.has(e.to)) {
        hasInternalIn.add(e.to);
      }
    }
    // Only deduplicate if the region still has at least one root node without internal incoming edge.
    const hasRoot = [...members].some(i => !hasInternalIn.has(i));
    return hasRoot ? hasInternalIn : new Set<number>();
  });

  const nodes = items.map((item, i) => {
    const scaledW = Math.round(item.art.width * artScale);
    const scaledH = Math.round(item.art.height * artScale);
    const captionLimit = item.art.width === 0 ? 250 : Math.max(dense ? 132 : 160, scaledW + 18);
    const caption = typeset(item.label, captionLimit, captionFontSize);
    const gap = caption.height && scaledH ? (dense ? 5 : 7) : 0;
    const padBox = dense ? 10 : 14;
    const visualW = Math.max(scaledW, caption.width) + padBox;
    const visualH = scaledH + caption.height + gap + padBox;

    const ancestors = itemAncestors[i];
    const lrTopInset = ancestors.reduce((sum, r) => sum + r.headerPad, 0);
    const tbTopInset = ancestors.reduce((sum, r) => sum + (internalNonTop[r.index].has(i) ? 0 : r.headerPad), 0);
    const sidePad = ancestors.length * SIDE_PAD;
    const bottomPad = ancestors.length * BOTTOM_PAD;

    let width = visualW + sidePad * 2;
    ancestors.forEach((r, idx) => {
      if (r.members.length + r.children.length === 1 && r.minWidth > 0) {
        const outerPad = (ancestors.length - 1 - idx) * SIDE_PAD * 2;
        width = Math.max(width, r.minWidth + outerPad);
      }
    });

    return {
      ...item,
      artScale,
      scaledW,
      scaledH,
      caption,
      gap,
      padBox,
      visualW,
      visualH,
      topInset: lrTopInset,
      tbTopInset,
      bottomPad,
      regionId: itemOwner[i] >= 0 ? (remap.get(itemOwner[i]) ?? -1) : -1,
      place: placements.get(i) ?? null,
      width,
      height: visualH + lrTopInset + bottomPad,
    };
  });

  return {nodes, edges, regions, keys, hasPlacements: placements.size > 0};
}

export type {Direction};
export function position(data: ReturnType<typeof scene>, direction: Direction, available: number) {
  const {nodes, edges, regions, hasPlacements} = data;
  if (hasPlacements) {
    return arrange(nodes, edges, regions, 'spatial', available, false);
  }
  if (direction === 'cycle') {
    return arrange(nodes, edges, regions, 'cycle', available, false);
  }
  const forAxis = (axis: 'LR' | 'TB') => {
    const adjusted = axis === 'TB'
      ? nodes.map(n => ({...n, topInset: n.tbTopInset, height: n.visualH + n.tbTopInset + n.bottomPad}))
      : nodes;
    return arrange(adjusted, edges, regions, axis, available, direction === 'auto');
  };
  const first = forAxis(direction === 'TB' ? 'TB' : 'LR');
  if (nodes.length < 2) return first;
  if (direction === 'auto' && first.width > available) {
    const vertical = forAxis('TB');
    return vertical.width < first.width ? vertical : first;
  }
  // On narrow/mobile containers (< 560px), prefer vertical flow when an explicit LR layout would shrink too tightly.
  if (direction === 'LR' && available < 560 && first.width > available * 1.45) {
    const vertical = forAxis('TB');
    if (vertical.width < first.width * 0.72) return vertical;
  }
  // Guard against extreme horizontal strips (e.g. 5+ multi-node compartments in LR) that become unreadable when scaled down.
  if (direction === 'LR' && first.width > Math.max(available * 2.1, 1600)) {
    const vertical = forAxis('TB');
    if (vertical.width < first.width * 0.65) return vertical;
  }
  return first;
}
