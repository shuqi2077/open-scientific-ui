import { coercePartProps, compartmentProps, connectorProps, fallbackGlyph, legendProps, placeProps, } from './parts.js';
import { typeset } from './text.js';
import { arrange } from './graph.js';
const SIDE_PAD = 10;
const BOTTOM_PAD = 8;
function isSceneNode(value) {
    if (!value || typeof value !== 'object')
        return false;
    const node = value;
    return typeof node.type === 'string' && !!node.props && typeof node.props === 'object';
}
function lookup(entries) {
    const statements = new Map();
    const labels = new Map();
    entries.forEach(({ label, statement }, i) => {
        if (statement)
            statements.set(statement, statements.has(statement) ? -1 : i);
        if (label)
            labels.set(label, labels.has(label) ? -1 : i);
    });
    return (name) => statements.get(name) ?? labels.get(name) ?? -1;
}
function createsCycle(parents, child, candidateParent) {
    let cursor = candidateParent;
    while (cursor >= 0) {
        if (cursor === child)
            return true;
        cursor = parents[cursor];
    }
    return false;
}
function resolvePartCaseInsensitive(parts, rawType) {
    const exact = parts.get(rawType);
    if (exact)
        return exact;
    const norm = rawType.trim().toLowerCase().replace(/[\s_-]+/g, '');
    for (const [k, part] of parts) {
        if (k.toLowerCase().replace(/[\s_-]+/g, '') === norm)
            return part;
    }
    return undefined;
}
export function scene(elements, parts, options = {}) {
    const direction = options.direction ?? 'auto';
    const theme = options.theme ?? 'textbook';
    const streaming = options.streaming ?? false;
    const availWidth = options.width && options.width > 0 ? options.width : 880;
    const mobile = availWidth < 480;
    const rawItems = [];
    const links = [];
    const rawGroups = [];
    const places = [];
    const keys = [];
    const seenKeys = new Set();
    const seenGroups = new Set();
    const maybeInlinePlace = (el, ref) => {
        if (!ref)
            return;
        const rawCol = el.col ?? (typeof el.props?.col === 'number' ? el.props.col : undefined);
        const rawRow = el.row ?? (typeof el.props?.row === 'number' ? el.props.row : undefined);
        if (typeof rawCol === 'number' && typeof rawRow === 'number' && Number.isFinite(rawCol) && Number.isFinite(rawRow)) {
            places.push({ target: ref, col: Math.max(0, Math.round(rawCol)), row: Math.max(0, Math.round(rawRow)) });
        }
    };
    const registerElement = (el) => {
        if (!el || typeof el.type !== 'string')
            return null;
        const typeTrimmed = el.type.trim();
        if (typeTrimmed === 'Connector') {
            const link = coercePartProps(connectorProps, el.props);
            if (link && link.from && link.to)
                links.push(link);
            return null;
        }
        if (typeTrimmed === 'Place') {
            const p = placeProps.safeParse(el.props);
            const data = p.success ? p.data : coercePartProps(placeProps, el.props);
            if (data) {
                let target = null;
                if (typeof data.target === 'string') {
                    target = data.target;
                }
                else if (isSceneNode(data.target)) {
                    target = registerElement(data.target);
                }
                if (target)
                    places.push({ target, col: Math.max(0, Math.round(data.col)), row: Math.max(0, Math.round(data.row)) });
            }
            return null;
        }
        if (typeTrimmed === 'Legend') {
            const key = coercePartProps(legendProps, el.props);
            if (key && key.label)
                keys.push(key);
            return null;
        }
        if (typeTrimmed === 'Compartment') {
            const groupKey = el.key ?? el.id ?? '';
            if (groupKey && seenGroups.has(groupKey)) {
                return el.id ?? (typeof el.props?.label === 'string' ? el.props.label : null);
            }
            const parsed = compartmentProps.safeParse(el.props);
            const data = parsed.success ? parsed.data : coercePartProps(compartmentProps, el.props);
            if (!data)
                return null;
            if (groupKey)
                seenGroups.add(groupKey);
            const memberRefs = [];
            for (const rawMember of data.members) {
                if (typeof rawMember === 'string') {
                    memberRefs.push(rawMember);
                }
                else if (isSceneNode(rawMember)) {
                    const ref = registerElement(rawMember);
                    if (ref)
                        memberRefs.push(ref);
                }
            }
            rawGroups.push({
                label: data.label,
                members: memberRefs,
                tone: data.tone,
                shape: data.shape,
                statement: el.id,
            });
            return el.id ?? (data.label || null);
        }
        const matchedPart = resolvePartCaseInsensitive(parts, typeTrimmed);
        if (!matchedPart && streaming)
            return null;
        const key = el.key ?? el.id ?? typeTrimmed + ':' + rawItems.length;
        const itemLabel = typeof el.props?.label === 'string'
            ? el.props.label
            : (el.props?.label != null ? String(el.props.label) : '');
        const ref = el.id ?? (itemLabel || key);
        if (!seenKeys.has(key)) {
            seenKeys.add(key);
            rawItems.push({
                key,
                type: matchedPart ? matchedPart.name : typeTrimmed,
                statement: el.id,
                label: itemLabel,
                props: (el.props && typeof el.props === 'object') ? el.props : { label: itemLabel },
            });
            maybeInlinePlace(el, ref);
        }
        return ref;
    };
    for (const el of elements) {
        registerElement(el);
    }
    const rawItemIndex = lookup(rawItems);
    const placements = new Map();
    for (const p of places) {
        const idx = rawItemIndex(p.target);
        if (idx >= 0)
            placements.set(idx, { col: p.col, row: p.row });
    }
    // Infer global and per-node flow axis so direction-sensitive glyphs (e.g. TransformerBlock, QuantumGate)
    // align their internal arrows and wire leads with the actual diagram flow.
    let globalAxis = direction === 'TB' ? 'TB'
        : direction === 'BT' ? 'BT'
            : direction === 'cycle' ? 'cycle'
                : 'LR';
    if (direction === 'auto' && placements.size > 0 && links.length > 0) {
        let down = 0, up = 0, horiz = 0;
        for (const l of links) {
            const a = rawItemIndex(l.from), b = rawItemIndex(l.to);
            const pa = placements.get(a), pb = placements.get(b);
            if (!pa || !pb)
                continue;
            if (pb.row > pa.row && pb.col === pa.col)
                down++;
            else if (pb.row < pa.row && pb.col === pa.col)
                up++;
            else if (pb.col !== pa.col && pb.row === pa.row)
                horiz++;
        }
        if (up > down && up >= horiz)
            globalAxis = 'BT';
        else if (down > horiz)
            globalAxis = 'TB';
    }
    const buildItemsForAxis = (axisOverride) => rawItems.map((raw, idx) => {
        let localAxis = axisOverride ?? globalAxis;
        const myPlace = placements.get(idx);
        if (!axisOverride && myPlace && direction === 'auto') {
            let localDown = 0, localUp = 0, localHoriz = 0;
            for (const l of links) {
                const a = rawItemIndex(l.from), b = rawItemIndex(l.to);
                if (a !== idx && b !== idx)
                    continue;
                const pa = placements.get(a), pb = placements.get(b);
                if (!pa || !pb)
                    continue;
                if (pb.row > pa.row)
                    localDown++;
                else if (pb.row < pa.row)
                    localUp++;
                if (pb.col !== pa.col && pb.row === pa.row)
                    localHoriz++;
            }
            if (localUp > localDown && localUp > localHoriz)
                localAxis = 'BT';
            else if (localDown > localUp && localDown >= localHoriz && localDown > 0)
                localAxis = 'TB';
        }
        const part = parts.get(raw.type);
        const art = part?.glyph(raw.props, { direction: localAxis, theme }) ?? fallbackGlyph(raw.type, raw.label);
        return { key: raw.key, statement: raw.statement, label: raw.label, art };
    });
    const items = buildItemsForAxis();
    const itemIndex = lookup(items);
    const groupIndex = lookup(rawGroups);
    // Resolve direct item memberships and explicit nested compartment references.
    const rawParent = rawGroups.map(() => -1);
    const listedItems = rawGroups.map(() => new Set());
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
    const coveredMemo = new Map();
    const coveredItems = (g) => {
        const existing = coveredMemo.get(g);
        if (existing)
            return existing;
        const set = new Set(listedItems[g]);
        rawParent.forEach((p, child) => {
            if (p === g) {
                for (const itemIdx of coveredItems(child))
                    set.add(itemIdx);
            }
        });
        coveredMemo.set(g, set);
        return set;
    };
    rawGroups.forEach((_, g) => coveredItems(g));
    rawGroups.forEach((_, b) => {
        if (rawParent[b] >= 0)
            return;
        const setB = coveredItems(b);
        if (!setB.size)
            return;
        let bestParent = -1;
        let bestSize = Infinity;
        rawGroups.forEach((_, a) => {
            if (a === b)
                return;
            const setA = coveredItems(a);
            if (setA.size <= setB.size || setA.size >= bestSize)
                return;
            for (const itemIdx of setB) {
                if (!setA.has(itemIdx))
                    return;
            }
            if (!createsCycle(rawParent, b, a)) {
                bestParent = a;
                bestSize = setA.size;
            }
        });
        if (bestParent >= 0)
            rawParent[b] = bestParent;
    });
    const rawDepth = (g) => {
        let d = 0, cur = rawParent[g];
        while (cur >= 0) {
            d++;
            cur = rawParent[cur];
        }
        return d;
    };
    // Assign each item to its deepest enclosing compartment.
    const itemOwner = items.map(() => -1);
    const rawOrderByDepth = rawGroups.map((_, g) => g).sort((a, b) => rawDepth(b) - rawDepth(a) || a - b);
    for (const g of rawOrderByDepth) {
        for (const itemIdx of listedItems[g]) {
            if (itemOwner[itemIdx] < 0)
                itemOwner[itemIdx] = g;
        }
    }
    const rawMembers = rawGroups.map(() => []);
    itemOwner.forEach((g, itemIdx) => {
        if (g >= 0)
            rawMembers[g].push(itemIdx);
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
    const remap = new Map();
    keptRaw.forEach((rawIdx, idx) => remap.set(rawIdx, idx));
    const regions = keptRaw.map((rawIdx, idx) => {
        const group = rawGroups[rawIdx];
        const shape = group.shape ?? 'box';
        const caption = typeset(group.label, mobile ? 156 : 190, mobile ? 12.5 : 13);
        const parent = rawParent[rawIdx] >= 0 ? (remap.get(rawParent[rawIdx]) ?? -1) : -1;
        const extraPad = shape === 'cell' ? 14 : shape === 'nucleus' || shape === 'vesicle' ? 10 : 0;
        const headerPad = (caption.height ? caption.height + 10 : 8) + extraPad;
        return {
            caption,
            tone: (group.tone ?? 'blue'),
            shape,
            parent,
            depth: rawDepth(rawIdx),
            members: rawMembers[rawIdx],
            children: [],
            headerPad,
            minWidth: caption.width ? caption.width + (mobile ? 22 : 28) + extraPad * 2 : 0,
            index: idx,
        };
    });
    regions.forEach((r, idx) => {
        if (r.parent >= 0)
            regions[r.parent].children.push(idx);
    });
    const regionFirstItem = (rIdx) => {
        const r = regions[rIdx];
        if (!r)
            return -1;
        if (r.members.length)
            return r.members[0];
        for (const c of r.children) {
            const found = regionFirstItem(c);
            if (found >= 0)
                return found;
        }
        return -1;
    };
    const resolveDirectEndpoint = (ref) => {
        const itemIdx = itemIndex(ref);
        if (itemIdx >= 0)
            return { node: itemIdx, region: -1 };
        const rawG = groupIndex(ref);
        const rIdx = rawG >= 0 ? (remap.get(rawG) ?? -1) : -1;
        if (rIdx >= 0) {
            const anchor = regionFirstItem(rIdx);
            if (anchor >= 0)
                return { node: anchor, region: rIdx };
        }
        return { node: -1, region: -1 };
    };
    // Resolve exact endpoint first (preserving labels with colons like "Class I: dsDNA"),
    // then fall back to "nodeId:portName" shorthand.
    const resolveEndpointWithPort = (ref, explicitPort) => {
        const direct = resolveDirectEndpoint(ref);
        if (direct.node >= 0)
            return { ...direct, port: explicitPort };
        const colon = ref.lastIndexOf(':');
        if (colon > 0) {
            const base = ref.slice(0, colon).trim();
            const suffix = ref.slice(colon + 1).trim();
            const baseRes = resolveDirectEndpoint(base);
            if (baseRes.node >= 0) {
                return { ...baseRes, port: explicitPort ?? (suffix || undefined) };
            }
        }
        return { node: -1, region: -1, port: explicitPort };
    };
    // Resolve edges early so TB/BT header-inset deduplication knows which nodes are internal roots.
    const edges = links.flatMap(({ from: a, to: b, label, sublabel, kind, tone, fromPort, toPort }) => {
        const src = resolveEndpointWithPort(a, fromPort);
        const dst = resolveEndpointWithPort(b, toPort);
        if (src.node < 0 || dst.node < 0)
            return [];
        const caption = typeset(label ?? '', mobile ? 100 : 130, mobile ? 11.5 : 12);
        const subCaption = typeset(sublabel ?? '', mobile ? 106 : 130, mobile ? 10 : 10.5);
        const textW = Math.max(caption.width, subCaption.width);
        const textH = caption.height + (caption.height && subCaption.height ? 3 : 0) + subCaption.height;
        return [{
                from: src.node,
                to: dst.node,
                fromRegion: src.region,
                toRegion: dst.region,
                fromPort: src.port,
                toPort: dst.port,
                kind: kind ?? 'arrow',
                tone: (tone ?? 'slate'),
                caption,
                subCaption,
                width: textW ? textW + (mobile ? 10 : 12) : 0,
                height: textH ? textH + 6 : 0,
            }];
    });
    // Compact textbook proportions when rendering dense multi-step diagrams or narrow mobile viewports.
    const hasStructure = edges.length > 0 || placements.size > 0;
    const dense = hasStructure && (items.length >= 7 || (mobile && items.length >= 4));
    const artScale = mobile && hasStructure
        ? (items.length >= 6 ? 0.74 : 0.84)
        : (dense ? 0.78 : 1);
    const captionFontSize = dense ? 13 : 14.5;
    const nodeDegrees = new Array(items.length).fill(0);
    for (const e of edges) {
        nodeDegrees[e.from]++;
        nodeDegrees[e.to]++;
    }
    const itemAncestors = items.map((_, i) => {
        const list = [];
        let cur = itemOwner[i] >= 0 ? (remap.get(itemOwner[i]) ?? -1) : -1;
        while (cur >= 0) {
            list.push(regions[cur]);
            cur = regions[cur].parent;
        }
        return list;
    });
    const regionAllItems = regions.map((_, rIdx) => {
        const set = new Set();
        itemAncestors.forEach((ancs, i) => {
            if (ancs.some(r => r.index === rIdx))
                set.add(i);
        });
        return set;
    });
    const internalNonTop = regions.map((_, rIdx) => {
        const members = regionAllItems[rIdx];
        const hasInternalIn = new Set();
        for (const e of edges) {
            if (e.from !== e.to && members.has(e.from) && members.has(e.to)) {
                hasInternalIn.add(e.to);
            }
        }
        const hasRoot = [...members].some(i => !hasInternalIn.has(i));
        return hasRoot ? hasInternalIn : new Set();
    });
    let maxPlacedRow = -1, maxPlacedCol = 0;
    for (const p of placements.values()) {
        maxPlacedRow = Math.max(maxPlacedRow, p.row);
        maxPlacedCol = Math.max(maxPlacedCol, p.col);
    }
    let bottomPlacedCount = 0;
    if (maxPlacedRow >= 1) {
        for (const p of placements.values()) {
            if (p.row === maxPlacedRow)
                bottomPlacedCount++;
        }
    }
    const buildSceneNodes = (sourceItems) => sourceItems.map((item, i) => {
        const scaledW = Math.round(item.art.width * artScale);
        const scaledH = Math.round(item.art.height * artScale);
        const myPl = placements.get(i);
        const isFooterSummary = !myPl || (myPl.row === maxPlacedRow && bottomPlacedCount === 1 && maxPlacedCol >= 1);
        const isDetachedNote = item.art.width === 0 && nodeDegrees[i] === 0 && itemOwner[i] < 0 && hasStructure && isFooterSummary;
        const captionLimit = item.art.width === 0
            ? (isDetachedNote
                ? (mobile ? Math.min(280, Math.max(190, availWidth - 48)) : 260)
                : (mobile && hasStructure ? 138 : 250))
            : Math.max(mobile ? 114 : (dense ? 132 : 160), scaledW + (mobile ? 14 : 18));
        const caption = typeset(item.label, captionLimit, captionFontSize);
        const gap = caption.height && scaledH ? (dense ? 5 : 7) : 0;
        const padBox = mobile ? 9 : (dense ? 10 : 14);
        const visualW = Math.max(scaledW, caption.width) + padBox;
        const visualH = scaledH + caption.height + gap + padBox;
        // Precompute scaled ports relative to the glyph's visual center (artCenterX, artCenterY)
        let scaledPorts;
        if (item.art.ports) {
            scaledPorts = {};
            for (const [pName, p] of Object.entries(item.art.ports)) {
                scaledPorts[pName] = {
                    dx: p.x * artScale - scaledW / 2,
                    dy: p.y * artScale - scaledH / 2,
                    side: p.side,
                };
            }
        }
        const ancestors = itemAncestors[i];
        const sideUnit = mobile ? 8 : SIDE_PAD;
        const lrTopInset = ancestors.reduce((sum, r) => sum + r.headerPad, 0);
        const tbTopInset = ancestors.reduce((sum, r) => sum + (internalNonTop[r.index].has(i) ? 0 : r.headerPad), 0);
        const sidePad = ancestors.length * sideUnit;
        const bottomPad = ancestors.length * BOTTOM_PAD;
        let width = visualW + sidePad * 2;
        ancestors.forEach((r, idx) => {
            if (r.members.length + r.children.length === 1 && r.minWidth > 0) {
                const outerPad = (ancestors.length - 1 - idx) * sideUnit * 2;
                width = Math.max(width, r.minWidth + outerPad);
            }
        });
        return {
            ...item,
            artScale,
            scaledW,
            scaledH,
            ports: scaledPorts,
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
    const nodes = buildSceneNodes(items);
    const axisCache = new Map([[globalAxis, nodes]]);
    const nodesForAxis = (axis) => {
        const hit = axisCache.get(axis);
        if (hit)
            return hit;
        const built = buildSceneNodes(buildItemsForAxis(axis));
        axisCache.set(axis, built);
        return built;
    };
    return { nodes, edges, regions, keys, hasPlacements: placements.size > 0, nodesForAxis };
}
export function position(data, direction, available) {
    const { nodes, edges, regions, hasPlacements, nodesForAxis } = data;
    if (direction === 'cycle') {
        const res = arrange(nodes, edges, regions, 'cycle', available, false);
        return { ...res, renderedNodes: nodes };
    }
    if (hasPlacements) {
        const res = arrange(nodes, edges, regions, 'spatial', available, false);
        return { ...res, renderedNodes: nodes };
    }
    const forAxis = (axis) => {
        const axisNodes = nodesForAxis ? nodesForAxis(axis) : nodes;
        const adjusted = axis === 'TB' || axis === 'BT'
            ? axisNodes.map(n => ({ ...n, topInset: n.tbTopInset, height: n.visualH + n.tbTopInset + n.bottomPad }))
            : axisNodes;
        const res = arrange(adjusted, edges, regions, axis, available, direction === 'auto');
        return { ...res, renderedNodes: axisNodes };
    };
    if (direction === 'BT') {
        return forAxis('BT');
    }
    const first = forAxis(direction === 'TB' ? 'TB' : 'LR');
    if (nodes.length < 2)
        return first;
    if (direction === 'auto' && first.width > available) {
        const vertical = forAxis('TB');
        return vertical.width < first.width ? vertical : first;
    }
    if (direction === 'LR' && available < 560 && first.width > available * 1.18) {
        const vertical = forAxis('TB');
        if (vertical.width < first.width * 0.82)
            return vertical;
    }
    if (direction === 'LR' && first.width > Math.max(available * 2.1, 1600)) {
        const vertical = forAxis('TB');
        if (vertical.width < first.width * 0.65)
            return vertical;
    }
    return first;
}
