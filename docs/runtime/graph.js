import { Graph, layout } from '@dagrejs/dagre';
/** @typedef {{x:number, y:number}} Point */
/** @typedef {{width:number, height:number}} Size */
/** @typedef {Point & Size} Box */
/** @typedef {{dx:number, dy:number, side?:'left'|'right'|'top'|'bottom'}} ScaledPort */
/** @typedef {Size & {visualW:number, visualH:number, scaledW?:number, scaledH?:number, padBox?:number, topInset:number, regionId?:number, place?:{col:number, row:number}|null, ports?:Record<string, ScaledPort>}} LayoutNode */
/** @typedef {{members:number[], children:number[], parent:number, headerPad:number, minWidth:number, shape?:string}} LayoutRegion */
/** @typedef {Size & {from:number, to:number, fromRegion?:number, toRegion?:number, fromPort?:string, toPort?:string}} LayoutEdge */
const PAD = 10;
const GRID_GAP_X = 24;
const GRID_GAP_Y = 20;
const MARGIN = 14;
/**
 * Lay out unconnected, ungrouped specimens into balanced rows fitting within available width.
 * @param {LayoutNode[]} nodes
 * @param {number} available
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
function arrangeGrid(nodes, available) {
    const maxWidth = Math.max(240, available - MARGIN * 2);
    let greedyRows = 1;
    let rowW = 0;
    for (const n of nodes) {
        const next = rowW ? rowW + GRID_GAP_X + n.width : n.width;
        if (rowW > 0 && next > maxWidth) {
            greedyRows++;
            rowW = n.width;
        }
        else {
            rowW = next;
        }
    }
    const targetPerRow = Math.ceil(nodes.length / greedyRows);
    /** @type {number[][]} */
    const rows = [];
    /** @type {number[]} */
    let current = [];
    rowW = 0;
    for (let i = 0; i < nodes.length; i++) {
        const w = nodes[i].width;
        const next = rowW ? rowW + GRID_GAP_X + w : w;
        if (current.length > 0 && (next > maxWidth || current.length >= targetPerRow)) {
            rows.push(current);
            current = [i];
            rowW = w;
        }
        else {
            current.push(i);
            rowW = next;
        }
    }
    if (current.length)
        rows.push(current);
    const rowMetrics = rows.map(indices => {
        const width = indices.reduce((s, idx, k) => s + nodes[idx].width + (k ? GRID_GAP_X : 0), 0);
        const height = Math.max(...indices.map(idx => nodes[idx].height));
        return { indices, width, height };
    });
    const totalWidth = Math.max(...rowMetrics.map(r => r.width)) + MARGIN * 2;
    let y = MARGIN;
    /** @type {(Box & {topInset?:number})[]} */
    const nodeBoxes = new Array(nodes.length);
    for (const row of rowMetrics) {
        let x = (totalWidth - row.width) / 2;
        for (const idx of row.indices) {
            const n = nodes[idx];
            nodeBoxes[idx] = {
                x: x + n.width / 2,
                y: y + row.height / 2,
                width: n.width,
                height: n.height,
                topInset: 0,
            };
            x += n.width + GRID_GAP_X;
        }
        y += row.height + GRID_GAP_Y;
    }
    const totalHeight = y - GRID_GAP_Y + MARGIN;
    return { width: totalWidth, height: totalHeight, nodes: nodeBoxes, regions: [], edges: [] };
}
/**
 * Find the exit point on a centered bounding box along the ray toward (tx, ty).
 * @param {Box} box
 * @param {number} tx
 * @param {number} ty
 * @param {number} [pad]
 * @returns {Point}
 */
function boxExit(box, tx, ty, pad = 4) {
    const dx = tx - box.x, dy = ty - box.y;
    if (dx === 0 && dy === 0)
        return { x: box.x, y: box.y };
    const hw = box.width / 2 + pad, hh = box.height / 2 + pad;
    const sx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
    const sy = dy !== 0 ? hh / Math.abs(dy) : Infinity;
    const t = Math.min(sx, sy);
    return { x: box.x + dx * t, y: box.y + dy * t };
}
/**
 * Compute the visual bounding box of a node (excluding outer Dagre compartment header inset)
 * and its inner glyph artwork bounding box (above the text caption).
 * @param {LayoutNode | undefined} meta
 * @param {Box & {topInset?:number}} box
 */
function getNodeGeometry(meta, box) {
    if (!meta)
        return { visual: box, art: box };
    const inset = box.topInset ?? meta.topInset ?? 0;
    const top = box.y - box.height / 2 + inset;
    const visual = {
        x: box.x,
        y: top + meta.visualH / 2,
        width: meta.visualW || box.width,
        height: meta.visualH || box.height,
    };
    const sw = meta.scaledW ?? 0;
    const sh = meta.scaledH ?? 0;
    if (sw <= 0 || sh <= 0)
        return { visual, art: visual };
    const padBox = meta.padBox ?? 12;
    const art = {
        x: box.x,
        y: top + padBox / 2 + sh / 2,
        width: Math.max(sw, Math.min(visual.width - 4, sw + 8)),
        height: sh,
    };
    return { visual, art };
}
/**
 * Compute coaxial exit point from a node: honors explicit/auto ports first, aligns lateral
 * and upward rays coaxially with the glyph artwork center, and exits below the caption for steep downward rays.
 * @param {LayoutNode | undefined} meta
 * @param {Box & {topInset?:number}} box
 * @param {number} tx
 * @param {number} ty
 * @param {string} [portName]
 * @returns {Point}
 */
function smartNodeExit(meta, box, tx, ty, portName) {
    if (!meta)
        return boxExit(box, tx, ty);
    const { visual, art } = getNodeGeometry(meta, box);
    if (portName && meta.ports && meta.ports[portName]) {
        const p = meta.ports[portName];
        const stub = 4;
        const ox = p.side === 'left' ? -stub : p.side === 'right' ? stub : 0;
        const oy = p.side === 'top' ? -stub : p.side === 'bottom' ? stub : 0;
        return { x: art.x + p.dx + ox, y: art.y + p.dy + oy };
    }
    const candidate = boxExit(art, tx, ty, 4);
    const captionTop = art.y + art.height / 2;
    // If exiting out the bottom of the artwork would cross the node's own bottom caption, exit from full visual box
    if (visual.height > art.height + 16 && candidate.y > captionTop + 1 && Math.abs(candidate.x - visual.x) < visual.width * 0.48) {
        return boxExit(visual, tx, ty, 4);
    }
    return candidate;
}
/**
 * Automatically bind dual-wire components (CNOT, SWAP, 2-input LogicGate, OpAmp) to upper/lower
 * ports when 2 unported edges connect on the same side.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 */
function resolveAutoPorts(nodes, edges, nodeBoxes) {
    /** @type {(string | undefined)[]} */
    const fromPorts = edges.map(e => e.fromPort);
    /** @type {(string | undefined)[]} */
    const toPorts = edges.map(e => e.toPort);
    for (let i = 0; i < nodes.length; i++) {
        const ports = nodes[i]?.ports;
        const box = nodeBoxes[i];
        if (!ports || !box)
            continue;
        if (ports.in1 && ports.in2) {
            const inVertical = ports.in1.side === 'top' || ports.in1.side === 'bottom';
            const incoming = [];
            edges.forEach((e, idx) => {
                if (e.to === i && (e.toRegion ?? -1) < 0 && !toPorts[idx] && nodeBoxes[e.from]) {
                    const src = nodeBoxes[e.from];
                    if (inVertical) {
                        const ok = ports.in1.side === 'top'
                            ? src.y <= box.y + box.height * 0.25
                            : src.y >= box.y - box.height * 0.25;
                        if (ok)
                            incoming.push(idx);
                    }
                    else if (src.x <= box.x + box.width * 0.25) {
                        incoming.push(idx);
                    }
                }
            });
            if (incoming.length === 2) {
                incoming.sort((a, b) => inVertical
                    ? nodeBoxes[edges[a].from].x - nodeBoxes[edges[b].from].x
                    : nodeBoxes[edges[a].from].y - nodeBoxes[edges[b].from].y);
                toPorts[incoming[0]] = 'in1';
                toPorts[incoming[1]] = 'in2';
            }
        }
        if (ports.out1 && ports.out2) {
            const outVertical = ports.out1.side === 'top' || ports.out1.side === 'bottom';
            const outgoing = [];
            edges.forEach((e, idx) => {
                if (e.from === i && (e.fromRegion ?? -1) < 0 && !fromPorts[idx] && nodeBoxes[e.to]) {
                    const dst = nodeBoxes[e.to];
                    if (outVertical) {
                        const ok = ports.out1.side === 'bottom'
                            ? dst.y >= box.y - box.height * 0.25
                            : dst.y <= box.y + box.height * 0.25;
                        if (ok)
                            outgoing.push(idx);
                    }
                    else if (dst.x >= box.x - box.width * 0.25) {
                        outgoing.push(idx);
                    }
                }
            });
            if (outgoing.length === 2) {
                outgoing.sort((a, b) => outVertical
                    ? nodeBoxes[edges[a].to].x - nodeBoxes[edges[b].to].x
                    : nodeBoxes[edges[a].to].y - nodeBoxes[edges[b].to].y);
                fromPorts[outgoing[0]] = 'out1';
                fromPorts[outgoing[1]] = 'out2';
            }
        }
    }
    return { fromPorts, toPorts };
}
/**
 * Sample a smooth 5-point quadratic Bezier polyline between node/box borders.
 * @param {Box & {topInset?:number}} a
 * @param {Box & {topInset?:number}} b
 * @param {number} cx
 * @param {number} cy
 * @param {LayoutNode} [metaA]
 * @param {LayoutNode} [metaB]
 * @param {string} [fromPort]
 * @param {string} [toPort]
 * @returns {Point & {points: Point[]}}
 */
function bezierRoute(a, b, cx, cy, metaA, metaB, fromPort, toPort) {
    const p0 = metaA ? smartNodeExit(metaA, a, cx, cy, fromPort) : boxExit(a, cx, cy);
    const p2 = metaB ? smartNodeExit(metaB, b, cx, cy, toPort) : boxExit(b, cx, cy);
    /** @type {Point[]} */
    const points = [0, 0.25, 0.5, 0.75, 1].map(t => {
        const u = 1 - t;
        return {
            x: u * u * p0.x + 2 * u * t * cx + t * t * p2.x,
            y: u * u * p0.y + 2 * u * t * cy + t * t * p2.y,
        };
    });
    return { x: points[2].x, y: points[2].y, points };
}
/**
 * Spread high-degree fan-in or fan-out edge attachment points evenly along shared node borders
 * so converging arrows (e.g. 5+ pathways entering one hub) never pile up or cross at the arrowhead.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {(string | undefined)[]} fromPorts
 * @param {(string | undefined)[]} toPorts
 */
function spreadHubEndpoints(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts) {
    /** @param {Box} targetBox @param {Point} pt @returns {'left'|'right'|'top'|'bottom'} */
    const classifySide = (targetBox, pt) => {
        const dx = (pt.x - targetBox.x) / Math.max(1, targetBox.width / 2);
        const dy = (pt.y - targetBox.y) / Math.max(1, targetBox.height / 2);
        if (Math.abs(dx) >= Math.abs(dy))
            return dx <= 0 ? 'left' : 'right';
        return dy <= 0 ? 'top' : 'bottom';
    };
    for (let nIdx = 0; nIdx < nodes.length; nIdx++) {
        const box = nodeBoxes[nIdx];
        if (!box)
            continue;
        const { visual, art } = getNodeGeometry(nodes[nIdx], box);
        /** @type {Record<'left'|'right'|'top'|'bottom', {eIdx:number, isEnd:boolean, refCoord:number}[]>} */
        const buckets = { left: [], right: [], top: [], bottom: [] };
        edges.forEach((e, eIdx) => {
            const r = edgeRoutes[eIdx];
            if (!r?.points || r.points.length < 2)
                return;
            if (e.to === nIdx && (e.toRegion ?? -1) < 0 && !toPorts[eIdx]) {
                const endPt = r.points[r.points.length - 1];
                const prevPt = r.points[Math.max(0, r.points.length - 2)];
                const side = classifySide(visual, endPt);
                buckets[side].push({
                    eIdx,
                    isEnd: true,
                    refCoord: side === 'left' || side === 'right' ? prevPt.y : prevPt.x,
                });
            }
            if (e.from === nIdx && (e.fromRegion ?? -1) < 0 && !fromPorts[eIdx]) {
                const startPt = r.points[0];
                const nextPt = r.points[Math.min(r.points.length - 1, 1)];
                const side = classifySide(visual, startPt);
                buckets[side].push({
                    eIdx,
                    isEnd: false,
                    refCoord: side === 'left' || side === 'right' ? nextPt.y : nextPt.x,
                });
            }
        });
        for (const side of /** @type {const} */ (['left', 'right', 'top', 'bottom'])) {
            const list = buckets[side];
            if (list.length < 3)
                continue;
            list.sort((a, b) => a.refCoord - b.refCoord);
            const anchorBox = (side === 'left' || side === 'right') && art.height >= 28 ? art : visual;
            const span = (side === 'left' || side === 'right' ? anchorBox.height : anchorBox.width) * 0.72;
            const center = side === 'left' || side === 'right' ? anchorBox.y : anchorBox.x;
            const fixed = side === 'left' ? anchorBox.x - anchorBox.width / 2 - 4
                : side === 'right' ? anchorBox.x + anchorBox.width / 2 + 4
                    : side === 'top' ? visual.y - visual.height / 2 - 4
                        : visual.y + visual.height / 2 + 4;
            list.forEach((item, rank) => {
                const offset = ((rank / (list.length - 1)) - 0.5) * span;
                const pts = edgeRoutes[item.eIdx].points;
                const newPt = side === 'left' || side === 'right'
                    ? { x: fixed, y: center + offset }
                    : { x: center + offset, y: fixed };
                if (item.isEnd) {
                    pts[pts.length - 1] = newPt;
                }
                else {
                    pts[0] = newPt;
                }
            });
        }
    }
}
/**
 * Liang-Barsky segment vs padded centered rectangle intersection check.
 * @param {Point} p1
 * @param {Point} p2
 * @param {Box} box
 * @param {number} pad
 */
function segmentHitsBox(p1, p2, box, pad = 6) {
    const left = box.x - box.width / 2 - pad;
    const right = box.x + box.width / 2 + pad;
    const top = box.y - box.height / 2 - pad;
    const bottom = box.y + box.height / 2 + pad;
    let t0 = 0, t1 = 1;
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const checks = [[-dx, p1.x - left], [dx, right - p1.x], [-dy, p1.y - top], [dy, bottom - p1.y]];
    for (let i = 0; i < 4; i++) {
        const p = checks[i][0], q = checks[i][1];
        if (p === 0) {
            if (q < 0)
                return false;
        }
        else {
            const r = q / p;
            if (p < 0) {
                if (r > t1)
                    return false;
                if (r > t0)
                    t0 = r;
            }
            else {
                if (r < t0)
                    return false;
                if (r < t1)
                    t1 = r;
            }
        }
    }
    return t0 <= t1;
}
/**
 * Count how many non-incident visual node boxes a polyline cuts through.
 * @param {Point[]} pts
 * @param {Box[]} visualBoxes
 * @param {number} fromIdx
 * @param {number} toIdx
 * @param {number} [pad]
 */
function countPolylineHits(pts, visualBoxes, fromIdx, toIdx, pad = 5) {
    let hits = 0;
    for (let n = 0; n < visualBoxes.length; n++) {
        if (n === fromIdx || n === toIdx || !visualBoxes[n])
            continue;
        const vb = visualBoxes[n];
        for (let s = 0; s < pts.length - 1; s++) {
            if (segmentHitsBox(pts[s], pts[s + 1], vb, pad)) {
                hits++;
                break;
            }
        }
    }
    return hits;
}
/**
 * Deflect any Bezier or Dagre spline edge that cuts across an intermediate node's visual box
 * (such as cross-compartment diagonal edges in Dagre TB/LR) by bowing cleanly around the obstacle.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {(string | undefined)[]} fromPorts
 * @param {(string | undefined)[]} toPorts
 */
function deflectBlockedEdges(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts) {
    const visualBoxes = nodeBoxes.map((b, i) => (b ? getNodeGeometry(nodes[i], b).visual : null));
    edges.forEach((edge, eIdx) => {
        if (edge.from === edge.to)
            return;
        if ((edge.fromRegion ?? -1) >= 0 || (edge.toRegion ?? -1) >= 0)
            return;
        const route = edgeRoutes[eIdx];
        const a = nodeBoxes[edge.from], b = nodeBoxes[edge.to];
        if (!route?.points?.length || !a || !b)
            return;
        const initialHits = countPolylineHits(route.points, /** @type {Box[]} */ (visualBoxes), edge.from, edge.to, 4);
        if (initialHits === 0)
            return;
        const va = visualBoxes[edge.from], vb = visualBoxes[edge.to];
        if (!va || !vb)
            return;
        const mx = (va.x + vb.x) / 2, my = (va.y + vb.y) / 2;
        const dx = vb.x - va.x, dy = vb.y - va.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        let bestRoute = route;
        let bestScore = initialHits * 100000;
        const offsets = [54, -54, 84, -84, 118, -118, 156, -156, 198, -198, 245, -245];
        for (const off of offsets) {
            const cx = mx + nx * off;
            const cy = my + ny * off;
            const cand = bezierRoute(a, b, cx, cy, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
            const hits = countPolylineHits(cand.points, /** @type {Box[]} */ (visualBoxes), edge.from, edge.to, 5);
            const score = hits * 100000 + Math.abs(off);
            if (score < bestScore) {
                bestScore = score;
                bestRoute = cand;
                if (hits === 0)
                    break;
            }
        }
        // Fallback orthogonal corridor channels (center aisle + local flanks + global outer margins)
        if (bestScore >= 100000) {
            let globalLeft = Infinity, globalRight = -Infinity;
            for (const vbItem of visualBoxes) {
                if (!vbItem)
                    continue;
                globalLeft = Math.min(globalLeft, vbItem.x - vbItem.width / 2);
                globalRight = Math.max(globalRight, vbItem.x + vbItem.width / 2);
            }
            const corridorXs = [
                (va.x + vb.x) / 2,
                0,
                Math.min(va.x - va.width / 2, vb.x - vb.width / 2) - 28,
                Math.max(va.x + va.width / 2, vb.x + vb.width / 2) + 28,
                globalLeft - 22 - (eIdx % 3) * 8,
                globalRight + 22 + (eIdx % 3) * 8,
            ];
            for (const flankX of corridorXs) {
                if (!Number.isFinite(flankX))
                    continue;
                const p0 = smartNodeExit(nodes[edge.from], a, flankX, va.y, fromPorts[eIdx]);
                const p3 = smartNodeExit(nodes[edge.to], b, flankX, vb.y, toPorts[eIdx]);
                const pts = [
                    p0,
                    { x: flankX, y: p0.y },
                    { x: flankX, y: p3.y },
                    p3,
                ];
                const hits = countPolylineHits(pts, /** @type {Box[]} */ (visualBoxes), edge.from, edge.to, 3.5);
                const widthCost = flankX < globalLeft
                    ? (globalLeft - flankX) * 2.2
                    : flankX > globalRight
                        ? (flankX - globalRight) * 2.2
                        : 0;
                const score = hits * 100000 + Math.abs(flankX - mx) * 0.9 + widthCost;
                if (score < bestScore) {
                    bestScore = score;
                    bestRoute = { x: flankX, y: (p0.y + p3.y) / 2, points: pts };
                }
            }
        }
        edgeRoutes[eIdx] = bestRoute;
    });
}
/**
 * Compute nested compartment boxes bottom-up from actual visual content bounds.
 * @param {LayoutNode[]} nodes
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 * @param {LayoutRegion[]} regions
 * @param {Graph | null} g
 * @returns {Box[]}
 */
function computeRegionBoxes(nodes, nodeBoxes, regions, g) {
    /** @type {Box[]} */
    const regionBoxes = new Array(regions.length);
    for (let i = regions.length - 1; i >= 0; i--) {
        const region = regions[i];
        let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
        for (const n of region.members) {
            const box = nodeBoxes[n];
            if (!box)
                continue;
            const meta = nodes[n];
            const inset = box.topInset ?? meta.topInset;
            const nTop = box.y - box.height / 2 + inset;
            left = Math.min(left, box.x - meta.visualW / 2);
            right = Math.max(right, box.x + meta.visualW / 2);
            top = Math.min(top, nTop);
            bottom = Math.max(bottom, nTop + meta.visualH);
        }
        for (const c of region.children) {
            const cb = regionBoxes[c];
            if (!cb)
                continue;
            left = Math.min(left, cb.x - cb.width / 2);
            right = Math.max(right, cb.x + cb.width / 2);
            top = Math.min(top, cb.y - cb.height / 2);
            bottom = Math.max(bottom, cb.y + cb.height / 2);
        }
        if (!Number.isFinite(left)) {
            const raw = g?.node('r' + i);
            regionBoxes[i] = raw
                ? { x: raw.x, y: raw.y, width: raw.width, height: raw.height }
                : { x: 0, y: 0, width: 0, height: 0 };
            continue;
        }
        const extraSide = region.shape === 'cell' ? 16 : region.shape === 'nucleus' || region.shape === 'vesicle' ? 12 : 0;
        const padX = PAD + extraSide;
        const padBottom = PAD + (region.shape === 'cell' ? 10 : region.shape === 'nucleus' ? 8 : 0);
        left -= padX;
        right += padX;
        top -= region.headerPad;
        bottom += padBottom;
        if (right - left < region.minWidth) {
            const cx = (left + right) / 2;
            left = cx - region.minWidth / 2;
            right = cx + region.minWidth / 2;
        }
        // Expand rounded organic chrome (cell, nucleus, vesicle) if any member corner approaches the curved corner arc
        if (region.shape === 'cell' || region.shape === 'nucleus' || region.shape === 'vesicle') {
            let w = right - left, h = bottom - top;
            const elongatedCap = Math.max(w, h) > Math.min(w, h) * 1.5 ? 76 : Infinity;
            const rx = region.shape === 'cell'
                ? Math.min(68, Math.min(w, h) * 0.24)
                : Math.min(elongatedCap, w / 2, h / 2, Math.max(38, Math.min(w, h) * (region.shape === 'nucleus' ? 0.42 : 0.46)));
            if (rx > 22) {
                const cx = (left + right) / 2, cy = (top + bottom) / 2;
                const innerR = Math.max(8, rx - 8);
                let maxDeficit = 0;
                for (const n of region.members) {
                    const box = nodeBoxes[n];
                    if (!box)
                        continue;
                    const v = getNodeGeometry(nodes[n], box).visual;
                    const dx = Math.abs(v.x - cx) + v.width / 2 - (w / 2 - rx);
                    const dy = Math.abs(v.y - cy) + v.height / 2 - (h / 2 - rx);
                    if (dx > 0 && dy > 0) {
                        const dist = Math.hypot(dx, dy);
                        if (dist > innerR)
                            maxDeficit = Math.max(maxDeficit, dist - innerR);
                    }
                }
                if (maxDeficit > 0) {
                    const expand = Math.ceil(maxDeficit * 1.15);
                    left -= expand;
                    right += expand;
                    bottom += Math.ceil(expand * 0.65);
                }
            }
        }
        regionBoxes[i] = {
            x: (left + right) / 2,
            y: (top + bottom) / 2,
            width: right - left,
            height: bottom - top,
        };
    }
    return regionBoxes;
}
/**
 * Extract header title boxes and thin border-wall obstacle strips from compartment boxes
 * so edge labels avoid covering compartment titles or sitting across cell membranes.
 * @param {Box[]} regionBoxes
 * @param {LayoutRegion[]} regions
 */
function buildRegionObstacles(regionBoxes, regions) {
    /** @type {Box[]} */
    const headers = [];
    /** @type {Box[]} */
    const walls = [];
    regionBoxes.forEach((rb, i) => {
        const r = regions[i];
        if (!rb || !rb.width || !rb.height)
            return;
        if (r?.headerPad && r.headerPad > 12) {
            const h = Math.max(18, r.headerPad - 6);
            headers.push({
                x: rb.x,
                y: rb.y - rb.height / 2 + h / 2 + 4,
                width: Math.max(80, Math.min(rb.width - 12, r.minWidth || rb.width * 0.75)),
                height: h,
            });
        }
        const wallT = r?.shape === 'cell' ? 12 : 8;
        walls.push({ x: rb.x - rb.width / 2, y: rb.y, width: wallT, height: rb.height }, { x: rb.x + rb.width / 2, y: rb.y, width: wallT, height: rb.height }, { x: rb.x, y: rb.y - rb.height / 2, width: rb.width, height: wallT }, { x: rb.x, y: rb.y + rb.height / 2, width: rb.width, height: wallT });
    });
    return { headers, walls };
}
/**
 * Normalize coordinates so all nodes, regions, edge curves, and edge labels fit inside positive viewBox.
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 * @param {Box[]} regionBoxes
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {LayoutEdge[]} edges
 * @param {number} pad
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
function normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, pad = MARGIN) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const b of nodeBoxes) {
        if (!b)
            continue;
        minX = Math.min(minX, b.x - b.width / 2);
        maxX = Math.max(maxX, b.x + b.width / 2);
        minY = Math.min(minY, b.y - b.height / 2);
        maxY = Math.max(maxY, b.y + b.height / 2);
    }
    for (const b of regionBoxes) {
        if (!b || !b.width)
            continue;
        minX = Math.min(minX, b.x - b.width / 2);
        maxX = Math.max(maxX, b.x + b.width / 2);
        minY = Math.min(minY, b.y - b.height / 2);
        maxY = Math.max(maxY, b.y + b.height / 2);
    }
    edgeRoutes.forEach((e, i) => {
        if (!e)
            return;
        const ew = (edges[i]?.width ?? 0) / 2, eh = (edges[i]?.height ?? 0) / 2;
        if (e.x != null && e.y != null) {
            minX = Math.min(minX, e.x - ew);
            maxX = Math.max(maxX, e.x + ew);
            minY = Math.min(minY, e.y - eh);
            maxY = Math.max(maxY, e.y + eh);
        }
        for (const p of e.points) {
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        }
    });
    if (!Number.isFinite(minX))
        return { width: 0, height: 0, nodes: nodeBoxes, regions: regionBoxes, edges: edgeRoutes };
    const dx = pad - minX;
    const dy = pad - minY;
    for (const b of nodeBoxes) {
        if (b) {
            b.x += dx;
            b.y += dy;
        }
    }
    for (const b of regionBoxes) {
        if (b) {
            b.x += dx;
            b.y += dy;
        }
    }
    for (const e of edgeRoutes) {
        if (!e)
            continue;
        if (e.x != null)
            e.x += dx;
        if (e.y != null)
            e.y += dy;
        for (const p of e.points) {
            p.x += dx;
            p.y += dy;
        }
    }
    return {
        width: Math.ceil(maxX - minX + pad * 2),
        height: Math.ceil(maxY - minY + pad * 2),
        nodes: nodeBoxes,
        regions: regionBoxes,
        edges: edgeRoutes,
    };
}
/**
 * Sample a point and unit normal at arc-length fraction t in [0, 1] along a polyline.
 * @param {Point[]} points
 * @param {number} t
 * @returns {{x:number, y:number, nx:number, ny:number}}
 */
function samplePolyline(points, t) {
    if (points.length < 2) {
        const p = points[0] ?? { x: 0, y: 0 };
        return { x: p.x, y: p.y, nx: 0, ny: -1 };
    }
    const segLens = [];
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
        const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
        segLens.push(d);
        total += d;
    }
    if (total === 0)
        return { x: points[0].x, y: points[0].y, nx: 0, ny: -1 };
    let target = Math.max(0, Math.min(1, t)) * total;
    for (let i = 0; i < segLens.length; i++) {
        const len = segLens[i];
        if (target <= len || i === segLens.length - 1) {
            const f = len > 0 ? target / len : 0;
            const a = points[i], b = points[i + 1];
            const dx = b.x - a.x, dy = b.y - a.y;
            const inv = len > 0 ? 1 / len : 0;
            return { x: a.x + dx * f, y: a.y + dy * f, nx: -dy * inv, ny: dx * inv };
        }
        target -= len;
    }
    const last = points[points.length - 1];
    return { x: last.x, y: last.y, nx: 0, ny: -1 };
}
/**
 * Overlap area between two centered rectangles (with optional padding).
 * @param {Box} a
 * @param {Box} b
 * @param {number} pad
 */
function boxOverlapArea(a, b, pad = 4) {
    const ox = Math.min(a.x + a.width / 2, b.x + b.width / 2) - Math.max(a.x - a.width / 2, b.x - b.width / 2) + pad;
    if (ox <= 0)
        return 0;
    const oy = Math.min(a.y + a.height / 2, b.y + b.height / 2) - Math.max(a.y - a.height / 2, b.y - b.height / 2) + pad;
    return oy > 0 ? ox * oy : 0;
}
/**
 * Resolve edge-label collisions against node boxes, compartment headers/membranes, and other edge labels
 * by sliding colliding labels along their curves or perpendicular to their segments.
 * @param {LayoutEdge[]} edges
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {Box[]} hardBoxes
 * @param {Box[]} [wallBoxes]
 */
function resolveEdgeLabels(edges, edgeRoutes, hardBoxes, wallBoxes = []) {
    /** @type {Box[]} */
    const placedLabels = [];
    const tCandidates = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.20, 0.80, 0.14, 0.86];
    const perpCandidates = [0, -16, 16, -28, 28];
    for (let i = 0; i < edges.length; i++) {
        const w = edges[i].width || 0, h = edges[i].height || 0;
        if (!w || !h)
            continue;
        const route = edgeRoutes[i];
        if (!route?.points?.length)
            continue;
        const scoreBox = (cx, cy, dev) => {
            const cand = { x: cx, y: cy, width: w, height: h };
            let cost = dev;
            for (const nb of hardBoxes) {
                cost += boxOverlapArea(cand, nb, 4) * 120;
            }
            for (const lb of placedLabels) {
                cost += boxOverlapArea(cand, lb, 5) * 105;
            }
            for (const wb of wallBoxes) {
                cost += boxOverlapArea(cand, wb, 2) * 26;
            }
            return cost;
        };
        let bestX = route.x, bestY = route.y;
        let bestCost = scoreBox(bestX, bestY, 0);
        if (bestCost > 0.01) {
            for (const perp of perpCandidates) {
                for (const t of tCandidates) {
                    const s = samplePolyline(route.points, t);
                    const cx = s.x + s.nx * perp;
                    const cy = s.y + s.ny * perp;
                    const dev = Math.abs(t - 0.5) * 30 + Math.abs(perp) * 1.4;
                    const cost = scoreBox(cx, cy, dev);
                    if (cost < bestCost) {
                        bestCost = cost;
                        bestX = cx;
                        bestY = cy;
                    }
                }
            }
        }
        route.x = bestX;
        route.y = bestY;
        placedLabels.push({ x: bestX, y: bestY, width: w, height: h });
    }
}
/**
 * Re-route edges whose source or target is a Compartment so the arrow connects
 * cleanly to the outer border of the compartment box rather than an inner child.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 * @param {Box[]} regionBoxes
 */
function rerouteRegionEdges(nodes, edges, edgeRoutes, nodeBoxes, regionBoxes) {
    edges.forEach((edge, i) => {
        const fr = edge.fromRegion ?? -1;
        const tr = edge.toRegion ?? -1;
        if (fr < 0 && tr < 0)
            return;
        const a = fr >= 0 && regionBoxes[fr] ? regionBoxes[fr] : nodeBoxes[edge.from];
        const b = tr >= 0 && regionBoxes[tr] ? regionBoxes[tr] : nodeBoxes[edge.to];
        if (!a || !b)
            return;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        edgeRoutes[i] = bezierRoute(a, b, mx, my, fr >= 0 ? undefined : nodes[edge.from], tr >= 0 ? undefined : nodes[edge.to], fr >= 0 ? undefined : edge.fromPort, tr >= 0 ? undefined : edge.toPort);
    });
}
/**
 * Coarse 2D spatial grid layout driven by Place(target, col, row) or inline col/row props.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} [available]
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
function arrangeSpatial(nodes, edges, regions, available = 720) {
    const compact = available < 560;
    const ultraCompact = available < 430;
    const n = nodes.length;
    const degree = new Array(n).fill(0);
    for (const e of edges) {
        degree[e.from]++;
        degree[e.to]++;
    }
    const hasAnyPlaced = nodes.some(nd => Boolean(nd.place));
    let maxPlacedRow = -1, maxPlacedCol = 0;
    for (let i = 0; i < n; i++) {
        if (nodes[i].place) {
            maxPlacedRow = Math.max(maxPlacedRow, nodes[i].place.row);
            maxPlacedCol = Math.max(maxPlacedCol, nodes[i].place.col);
        }
    }
    const bottomRowCount = maxPlacedRow >= 1
        ? nodes.filter(nd => nd.place && nd.place.row === maxPlacedRow).length
        : 0;
    /** @type {number[]} */
    const footerNodes = [];
    /** @type {Set<number>} */
    const footerSet = new Set();
    if (hasAnyPlaced) {
        for (let i = 0; i < n; i++) {
            const unplacedNote = !nodes[i].place && degree[i] === 0 && (nodes[i].regionId ?? -1) < 0;
            const placedBottomSummary = Boolean(nodes[i].place)
                && nodes[i].place.row === maxPlacedRow
                && bottomRowCount === 1
                && maxPlacedCol >= 1
                && degree[i] === 0
                && (nodes[i].scaledW ?? 0) === 0
                && (nodes[i].regionId ?? -1) < 0;
            if (unplacedNote || placedBottomSummary) {
                footerNodes.push(i);
                footerSet.add(i);
            }
        }
    }
    /** @type {({col: number, row: number} | null)[]} */
    const coords = new Array(n).fill(null);
    let maxRow = 0;
    for (let i = 0; i < n; i++) {
        if (nodes[i].place && !footerSet.has(i)) {
            coords[i] = { col: nodes[i].place.col, row: nodes[i].place.row };
            maxRow = Math.max(maxRow, coords[i].row);
        }
    }
    let extraCol = 0;
    let extraRow = maxRow + 1;
    for (let i = 0; i < n; i++) {
        if (!coords[i] && !footerSet.has(i)) {
            coords[i] = { col: extraCol, row: extraRow };
            extraCol++;
            if (extraCol > 1) {
                extraCol = 0;
                extraRow++;
            }
        }
    }
    /** @type {Set<number>[]} */
    const regionNodeSets = new Array(regions.length);
    for (let i = regions.length - 1; i >= 0; i--) {
        const s = new Set(regions[i].members);
        for (const c of regions[i].children) {
            for (const id of regionNodeSets[c])
                s.add(id);
        }
        regionNodeSets[i] = s;
    }
    for (let pass = 0; pass < 2; pass++) {
        let moved = false;
        for (let i = regions.length - 1; i >= 0; i--) {
            const members = regionNodeSets[i];
            if (!members.size)
                continue;
            let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
            for (const m of members) {
                const cm = coords[m];
                if (!cm)
                    continue;
                minC = Math.min(minC, cm.col);
                maxC = Math.max(maxC, cm.col);
                minR = Math.min(minR, cm.row);
                maxR = Math.max(maxR, cm.row);
            }
            if (!Number.isFinite(minC))
                continue;
            for (let u = 0; u < n; u++) {
                if (members.has(u) || !coords[u])
                    continue;
                const { col: c, row: r } = coords[u];
                if (c < minC || c > maxC || r < minR || r > maxR)
                    continue;
                const dBot = maxR - r;
                const dTop = r - minR;
                const dRight = maxC - c;
                const dLeft = c - minC;
                if (r === maxR && r > minR) {
                    coords[u] = { col: c, row: maxR + 1 };
                }
                else if (r === minR && minR > 0) {
                    coords[u] = { col: c, row: minR - 1 };
                }
                else if (dBot <= dRight && (dBot <= dTop || minR === 0) && (dBot <= dLeft || minC === 0)) {
                    coords[u] = { col: c, row: maxR + 1 };
                }
                else if (dTop < dRight && minR > 0) {
                    coords[u] = { col: c, row: minR - 1 };
                }
                else if (dLeft < dRight && minC > 0) {
                    coords[u] = { col: minC - 1, row: r };
                }
                else {
                    coords[u] = { col: maxC + 1, row: r };
                }
                moved = true;
            }
        }
        if (!moved)
            break;
    }
    if (compact) {
        let rawCols = 0;
        for (let i = 0; i < n; i++) {
            if (coords[i])
                rawCols = Math.max(rawCols, coords[i].col + 1);
        }
        if (rawCols >= 3) {
            const twoColStarts = new Set();
            for (let i = 0; i < regions.length; i++) {
                let minC = Infinity, maxC = -Infinity;
                for (const m of regionNodeSets[i]) {
                    if (!coords[m])
                        continue;
                    minC = Math.min(minC, coords[m].col);
                    maxC = Math.max(maxC, coords[m].col);
                }
                if (Number.isFinite(minC) && maxC - minC === 1)
                    twoColStarts.add(minC);
            }
            /** @type {[number, number][]} */
            const bands = [];
            let c = 0;
            while (c < rawCols) {
                if (c + 1 < rawCols && twoColStarts.has(c + 1)) {
                    bands.push([c, c]);
                    c += 1;
                }
                else {
                    const endC = Math.min(c + 1, rawCols - 1);
                    bands.push([c, endC]);
                    c = endC + 1;
                }
            }
            let rowOffset = 0;
            for (const [startC, endC] of bands) {
                let minR = Infinity, maxR = -Infinity;
                for (let i = 0; i < n; i++) {
                    const ci = coords[i];
                    if (ci && ci.col >= startC && ci.col <= endC) {
                        minR = Math.min(minR, ci.row);
                        maxR = Math.max(maxR, ci.row);
                    }
                }
                if (!Number.isFinite(minR))
                    continue;
                for (let i = 0; i < n; i++) {
                    const ci = coords[i];
                    if (ci && ci.col >= startC && ci.col <= endC) {
                        coords[i] = { col: ci.col - startC, row: rowOffset + (ci.row - minR) };
                    }
                }
                rowOffset += (maxR - minR + 1);
            }
        }
    }
    /** @type {Map<string, number[]>} */
    const cells = new Map();
    let numCols = 0, numRows = 0;
    for (let i = 0; i < n; i++) {
        const ci = coords[i];
        if (!ci)
            continue;
        numCols = Math.max(numCols, ci.col + 1);
        numRows = Math.max(numRows, ci.row + 1);
        const key = `${ci.col}:${ci.row}`;
        const list = cells.get(key) ?? [];
        list.push(i);
        cells.set(key, list);
    }
    const colW = new Array(numCols).fill(110);
    const rowH = new Array(numRows).fill(64);
    for (const [key, list] of cells) {
        const [c, r] = key.split(':').map(Number);
        const cellW = Math.max(...list.map(i => nodes[i].visualW));
        const cellH = list.reduce((s, i, k) => s + nodes[i].visualH + (k ? 14 : 0), 0);
        colW[c] = Math.max(colW[c], cellW);
        rowH[r] = Math.max(rowH[r], cellH);
    }
    const regSpan = regions.map((_, i) => {
        let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
        for (const m of regionNodeSets[i]) {
            minC = Math.min(minC, coords[m].col);
            maxC = Math.max(maxC, coords[m].col);
            minR = Math.min(minR, coords[m].row);
            maxR = Math.max(maxR, coords[m].row);
        }
        return { minC, maxC, minR, maxR, valid: Number.isFinite(minC) };
    });
    const regTopRise = new Array(regions.length).fill(0);
    const regBotDrop = new Array(regions.length).fill(0);
    const regLeftPad = new Array(regions.length).fill(0);
    const regRightPad = new Array(regions.length).fill(0);
    for (let i = regions.length - 1; i >= 0; i--) {
        const reg = regions[i];
        const sp = regSpan[i];
        if (!sp.valid)
            continue;
        const extraSide = reg.shape === 'cell' ? 16 : reg.shape === 'nucleus' || reg.shape === 'vesicle' ? 12 : 0;
        const padX = PAD + extraSide;
        const padBottom = PAD + (reg.shape === 'cell' ? 10 : reg.shape === 'nucleus' ? 8 : 0);
        let childTop = 0, childBot = 0, childLeft = 0, childRight = 0;
        for (const c of reg.children) {
            if (!regSpan[c].valid)
                continue;
            if (regSpan[c].minR === sp.minR)
                childTop = Math.max(childTop, regTopRise[c]);
            if (regSpan[c].maxR === sp.maxR)
                childBot = Math.max(childBot, regBotDrop[c]);
            if (regSpan[c].minC === sp.minC)
                childLeft = Math.max(childLeft, regLeftPad[c]);
            if (regSpan[c].maxC === sp.maxC)
                childRight = Math.max(childRight, regRightPad[c]);
        }
        regTopRise[i] = reg.headerPad + childTop;
        regBotDrop[i] = padBottom + childBot;
        regLeftPad[i] = padX + childLeft;
        regRightPad[i] = padX + childRight;
    }
    const colGap = new Array(Math.max(0, numCols - 1)).fill(ultraCompact ? 30 : compact ? 40 : 56);
    const rowGap = new Array(Math.max(0, numRows - 1)).fill(ultraCompact ? 30 : compact ? 36 : 46);
    /** @type {Map<number, {gapRow: number, enterGap: number, exitGap: number, dir: number}>} */
    const corridorBypass = new Map();
    /** @type {number[][]} */
    const corridorLanes = Array.from({ length: Math.max(0, numRows - 1) }, () => []);
    const gutterTraffic = new Array(Math.max(0, numCols - 1)).fill(0);
    if (numRows >= 2) {
        edges.forEach((e, eIdx) => {
            const a = coords[e.from], b = coords[e.to];
            if (!a || !b || Math.abs(a.col - b.col) <= 1)
                return;
            const minC = Math.min(a.col, b.col), maxC = Math.max(a.col, b.col);
            const minR = Math.min(a.row, b.row), maxR = Math.max(a.row, b.row);
            let blocked = false;
            for (let c = minC + 1; c < maxC && !blocked; c++) {
                for (let r = minR; r <= maxR; r++) {
                    if (cells.has(`${c}:${r}`)) {
                        blocked = true;
                        break;
                    }
                }
            }
            if (!blocked)
                return;
            let gapRow;
            if (a.row < b.row) {
                gapRow = Math.min(numRows - 2, a.row);
            }
            else if (a.row > b.row) {
                gapRow = Math.min(numRows - 2, b.row);
            }
            else {
                const above = a.row - 1;
                const below = a.row;
                if (above >= 0 && below <= numRows - 2) {
                    gapRow = corridorLanes[above].length <= corridorLanes[below].length ? above : below;
                }
                else {
                    gapRow = above >= 0 ? above : below;
                }
            }
            const dir = b.col > a.col ? 1 : -1;
            const enterGap = dir > 0 ? a.col : a.col - 1;
            const exitGap = dir > 0 ? b.col - 1 : b.col;
            corridorBypass.set(eIdx, { gapRow, enterGap, exitGap, dir });
            corridorLanes[gapRow].push(eIdx);
            gutterTraffic[enterGap]++;
            gutterTraffic[exitGap]++;
        });
    }
    /** @type {Map<number, {channel: 'left'|'right'|'gap', gapCol: number, dirY: number, turnGapRow: number}>} */
    const verticalBypass = new Map();
    /** @type {Map<string, number[]>} */
    const verticalLanes = new Map();
    const addVertLane = (key, idx) => {
        const list = verticalLanes.get(key) ?? [];
        list.push(idx);
        verticalLanes.set(key, list);
    };
    if (numRows >= 3) {
        edges.forEach((e, eIdx) => {
            if (corridorBypass.has(eIdx))
                return;
            const a = coords[e.from], b = coords[e.to];
            if (!a || !b || Math.abs(a.row - b.row) <= 1)
                return;
            const minC = Math.min(a.col, b.col), maxC = Math.max(a.col, b.col);
            const minR = Math.min(a.row, b.row), maxR = Math.max(a.row, b.row);
            let blocked = false;
            for (let r = minR + 1; r < maxR && !blocked; r++) {
                for (let c = minC; c <= maxC; c++) {
                    if (cells.has(`${c}:${r}`)) {
                        blocked = true;
                        break;
                    }
                }
            }
            if (!blocked)
                return;
            const dirY = b.row > a.row ? 1 : -1;
            const turnGapRow = dirY > 0 ? b.row - 1 : b.row;
            if (a.col !== b.col) {
                const gapCol = Math.min(a.col, b.col);
                verticalBypass.set(eIdx, { channel: 'gap', gapCol, dirY, turnGapRow });
                addVertLane(`gap:${gapCol}`, eIdx);
                gutterTraffic[gapCol]++;
            }
            else {
                const channel = a.col === 0 ? 'left' : 'right';
                verticalBypass.set(eIdx, { channel, gapCol: -1, dirY, turnGapRow });
                addVertLane(channel, eIdx);
            }
        });
    }
    for (const e of edges) {
        const a = coords[e.from], b = coords[e.to];
        if (!a || !b)
            continue;
        if (Math.abs(a.col - b.col) === 1) {
            const gIdx = Math.min(a.col, b.col);
            const maxColCap = ultraCompact ? 128 : compact ? 144 : 168;
            const horizPad = a.row === b.row ? (ultraCompact ? 36 : compact ? 44 : 54) : (ultraCompact ? 26 : compact ? 36 : 46);
            colGap[gIdx] = Math.max(colGap[gIdx], Math.min(maxColCap, (e.width || 0) + horizPad));
        }
        if (a.col === b.col && Math.abs(a.row - b.row) === 1) {
            const gIdx = Math.min(a.row, b.row);
            rowGap[gIdx] = Math.max(rowGap[gIdx], Math.min(ultraCompact ? 90 : compact ? 98 : 116, (e.height || 0) + (ultraCompact ? 28 : compact ? 34 : 42)));
        }
    }
    for (let c = 0; c < numCols - 1; c++) {
        let leftOut = 0, rightIn = 0;
        for (let i = 0; i < regions.length; i++) {
            if (!regSpan[i].valid)
                continue;
            if (regSpan[i].maxC === c)
                leftOut = Math.max(leftOut, regRightPad[i]);
            if (regSpan[i].minC === c + 1)
                rightIn = Math.max(rightIn, regLeftPad[i]);
        }
        const extraGutter = gutterTraffic[c] > 0 ? 18 + gutterTraffic[c] * 10 : 0;
        if (leftOut + rightIn + extraGutter > 0) {
            colGap[c] = Math.max(colGap[c], leftOut + rightIn + 22 + extraGutter);
        }
    }
    for (let r = 0; r < numRows - 1; r++) {
        let belowDrop = 0, aboveRise = 0;
        for (let i = 0; i < regions.length; i++) {
            if (!regSpan[i].valid)
                continue;
            if (regSpan[i].maxR === r)
                belowDrop = Math.max(belowDrop, regBotDrop[i]);
            if (regSpan[i].minR === r + 1)
                aboveRise = Math.max(aboveRise, regTopRise[i]);
        }
        if (belowDrop + aboveRise > 0) {
            let crossLabelH = 0;
            for (const e of edges) {
                const a = coords[e.from], b = coords[e.to];
                if (a && b && a.col === b.col && Math.min(a.row, b.row) === r && Math.max(a.row, b.row) === r + 1) {
                    crossLabelH = Math.max(crossLabelH, e.height || 0);
                }
            }
            rowGap[r] = Math.max(rowGap[r], belowDrop + aboveRise + Math.max(22, crossLabelH + 18));
        }
        const lanes = corridorLanes[r];
        if (lanes.length > 0) {
            const maxLabelH = lanes.reduce((m, idx) => Math.max(m, edges[idx].height || 0), 0);
            rowGap[r] = Math.max(rowGap[r], 28 + lanes.length * 24 + maxLabelH);
        }
    }
    const colCenter = new Array(numCols).fill(0);
    let cx = 0;
    for (let c = 0; c < numCols; c++) {
        colCenter[c] = cx + colW[c] / 2;
        cx += colW[c] + (colGap[c] ?? 0);
    }
    const rowCenter = new Array(numRows).fill(0);
    let cy = 0;
    for (let r = 0; r < numRows; r++) {
        rowCenter[r] = cy + rowH[r] / 2;
        cy += rowH[r] + (rowGap[r] ?? 0);
    }
    const totalW = cx;
    /** @type {(Box & {topInset?:number})[]} */
    const nodeBoxes = new Array(n);
    for (const [key, list] of cells) {
        const [c, r] = key.split(':').map(Number);
        const totalCellH = list.reduce((s, i, k) => s + nodes[i].visualH + (k ? 14 : 0), 0);
        let y = rowCenter[r] - totalCellH / 2;
        for (const i of list) {
            const w = nodes[i].visualW, h = nodes[i].visualH;
            nodeBoxes[i] = { x: colCenter[c], y: y + h / 2, width: w, height: h, topInset: 0 };
            y += h + 14;
        }
    }
    const { fromPorts, toPorts } = resolveAutoPorts(nodes, edges, nodeBoxes);
    const gutterUsed = new Array(Math.max(0, numCols - 1)).fill(0);
    const edgeRoutes = edges.map((edge, eIdx) => {
        const a = nodeBoxes[edge.from];
        const b = nodeBoxes[edge.to];
        const ca = coords[edge.from], cb = coords[edge.to];
        const bypass = corridorBypass.get(eIdx);
        if (bypass) {
            const { gapRow, enterGap, exitGap } = bypass;
            const lanes = corridorLanes[gapRow];
            const laneIdx = lanes.indexOf(eIdx);
            const topY = rowCenter[gapRow] + rowH[gapRow] / 2;
            const botY = rowCenter[gapRow + 1] - rowH[gapRow + 1] / 2;
            const laneY = topY + ((laneIdx + 1) / (lanes.length + 1)) * (botY - topY);
            const enterMid = (colCenter[enterGap] + colW[enterGap] / 2 + colCenter[enterGap + 1] - colW[enterGap + 1] / 2) / 2;
            const exitMid = (colCenter[exitGap] + colW[exitGap] / 2 + colCenter[exitGap + 1] - colW[exitGap + 1] / 2) / 2;
            const enterShift = (gutterUsed[enterGap]++ - (gutterTraffic[enterGap] - 1) / 2) * 8;
            const exitShift = (gutterUsed[exitGap]++ - (gutterTraffic[exitGap] - 1) / 2) * 8;
            const xEnter = enterMid + enterShift;
            const xExit = exitMid + exitShift;
            const artA = getNodeGeometry(nodes[edge.from], a).art;
            const artB = getNodeGeometry(nodes[edge.to], b).art;
            const sourceY = artA.y + Math.max(-artA.height * 0.25, Math.min(artA.height * 0.25, (laneY - artA.y) * 0.25));
            const targetY = artB.y + Math.max(-artB.height * 0.32, Math.min(artB.height * 0.32, (laneY - artB.y) * 0.35));
            const p0 = smartNodeExit(nodes[edge.from], a, xEnter, sourceY, fromPorts[eIdx]);
            const pEnd = smartNodeExit(nodes[edge.to], b, xExit, targetY, toPorts[eIdx]);
            const points = [
                p0,
                { x: xEnter, y: p0.y },
                { x: xEnter, y: laneY },
                { x: xExit, y: laneY },
                { x: xExit, y: pEnd.y },
                pEnd,
            ];
            const frac = lanes.length === 1 ? 0.5 : 0.32 + (laneIdx / Math.max(1, lanes.length - 1)) * 0.36;
            return { x: xEnter + (xExit - xEnter) * frac, y: laneY, points };
        }
        const vBypass = verticalBypass.get(eIdx);
        if (vBypass) {
            const { channel, gapCol, turnGapRow } = vBypass;
            const laneKey = channel === 'gap' ? `gap:${gapCol}` : channel;
            const lanes = verticalLanes.get(laneKey) ?? [eIdx];
            const laneIdx = lanes.indexOf(eIdx);
            const spread = (laneIdx - (lanes.length - 1) / 2) * 9;
            let laneX;
            if (channel === 'gap') {
                const gapMid = (colCenter[gapCol] + colW[gapCol] / 2 + colCenter[gapCol + 1] - colW[gapCol + 1] / 2) / 2;
                laneX = gapMid + spread;
            }
            else if (channel === 'left') {
                const leftWall = colCenter[0] - colW[0] / 2 - 24;
                laneX = leftWall - laneIdx * 11;
            }
            else {
                const lastC = numCols - 1;
                const rightWall = colCenter[lastC] + colW[lastC] / 2 + 24;
                laneX = rightWall + laneIdx * 11;
            }
            const turnTop = rowCenter[turnGapRow] + rowH[turnGapRow] / 2;
            const turnBot = rowCenter[turnGapRow + 1] - rowH[turnGapRow + 1] / 2;
            const turnY = turnTop + ((laneIdx + 1) / (lanes.length + 1)) * (turnBot - turnTop);
            const targetX = b.x + Math.max(-b.width * 0.32, Math.min(b.width * 0.32, (laneX - b.x) * 0.35));
            const p0 = smartNodeExit(nodes[edge.from], a, laneX, a.y, fromPorts[eIdx]);
            const pEnd = smartNodeExit(nodes[edge.to], b, targetX, turnY, toPorts[eIdx]);
            const points = [
                p0,
                { x: laneX, y: p0.y },
                { x: laneX, y: turnY },
                { x: pEnd.x, y: turnY },
                pEnd,
            ];
            const midY = p0.y + (turnY - p0.y) * (0.35 + (laneIdx / Math.max(1, lanes.length)) * 0.35);
            return { x: laneX, y: midY, points };
        }
        const artA = getNodeGeometry(nodes[edge.from], a).art;
        const artB = getNodeGeometry(nodes[edge.to], b).art;
        const sameRowHoriz = ca && cb && ca.row === cb.row && Math.abs(ca.col - cb.col) === 1;
        const mx = (artA.x + artB.x) / 2;
        const my = sameRowHoriz ? (artA.y + artB.y) / 2 : (a.y + b.y) / 2;
        let ctrlX = mx, ctrlY = my;
        if (ca && cb) {
            if (ca.col === cb.col && Math.abs(ca.row - cb.row) > 1) {
                const bowDir = a.x >= totalW / 2 ? 1 : -1;
                ctrlX = mx + bowDir * (colW[ca.col] / 2 + 44);
            }
            else if (ca.row === cb.row && Math.abs(ca.col - cb.col) > 1) {
                ctrlY = my - (rowH[ca.row] / 2 + 34);
            }
            else if (ca.col !== cb.col && ca.row !== cb.row) {
                const corner1Occupied = cells.has(`${cb.col}:${ca.row}`);
                const corner2Occupied = cells.has(`${ca.col}:${cb.row}`);
                const useCorner2 = corner1Occupied && !corner2Occupied;
                const elbowX = useCorner2 ? a.x : b.x;
                const elbowY = useCorner2 ? b.y : a.y;
                ctrlX = mx * 0.45 + elbowX * 0.55;
                ctrlY = my * 0.45 + elbowY * 0.55;
            }
        }
        return bezierRoute(a, b, ctrlX, ctrlY, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
    });
    const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
    rerouteRegionEdges(nodes, edges, edgeRoutes, nodeBoxes, regionBoxes);
    deflectBlockedEdges(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    spreadHubEndpoints(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    const activeVisualBoxes = nodeBoxes
        .map((b, i) => (b ? getNodeGeometry(nodes[i], b).visual : null))
        .filter(/** @returns {b is Box} */ /** @returns {b is Box} */ b => Boolean(b));
    const { headers, walls } = buildRegionObstacles(regionBoxes, regions);
    resolveEdgeLabels(edges, edgeRoutes, [...activeVisualBoxes, ...headers], walls);
    if (footerNodes.length) {
        let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const b of nodeBoxes) {
            if (!b)
                continue;
            minX = Math.min(minX, b.x - b.width / 2);
            maxX = Math.max(maxX, b.x + b.width / 2);
            maxY = Math.max(maxY, b.y + b.height / 2);
        }
        for (const rb of regionBoxes) {
            if (!rb?.width)
                continue;
            minX = Math.min(minX, rb.x - rb.width / 2);
            maxX = Math.max(maxX, rb.x + rb.width / 2);
            maxY = Math.max(maxY, rb.y + rb.height / 2);
        }
        const centerX = Number.isFinite(minX) ? (minX + maxX) / 2 : 0;
        let fy = (Number.isFinite(maxY) ? maxY : 0) + 22;
        for (const i of footerNodes) {
            const w = nodes[i].visualW, h = nodes[i].visualH;
            nodeBoxes[i] = { x: centerX, y: fy + h / 2, width: w, height: h, topInset: 0 };
            fy += h + 12;
        }
    }
    return normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, ultraCompact ? 9 : compact ? 12 : 18);
}
/**
 * Lay out cyclic processes on narrow mobile screens (< 480px) as a 2-column vertical capsule
 * racetrack loop with feeders stacked above and products stacked below, keeping full inline legibility.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number[]} order
 * @param {number[]} slotOf
 * @param {number[]} tributaries
 * @param {number[]} detached
 */
function arrangeCycleRacetrack(nodes, edges, regions, order, slotOf, tributaries, detached) {
    const n = nodes.length;
    const ringCount = order.length;
    const even = ringCount % 2 === 0;
    const rightLen = even ? ringCount / 2 : Math.floor((ringCount - 1) / 2);
    const numRows = even ? rightLen : rightLen + 1;
    /** @type {{side: -1 | 0 | 1, row: number}[]} */
    const slotPos = new Array(ringCount);
    if (even) {
        for (let s = 0; s < rightLen; s++)
            slotPos[s] = { side: 1, row: s };
        for (let s = rightLen; s < ringCount; s++)
            slotPos[s] = { side: -1, row: ringCount - 1 - s };
    }
    else {
        slotPos[0] = { side: 0, row: 0 };
        for (let s = 1; s <= rightLen; s++)
            slotPos[s] = { side: 1, row: s };
        for (let s = rightLen + 1; s < ringCount; s++)
            slotPos[s] = { side: -1, row: ringCount - s };
    }
    let leftW = 104, rightW = 104;
    for (let s = 0; s < ringCount; s++) {
        const w = nodes[order[s]].visualW;
        if (slotPos[s].side < 0)
            leftW = Math.max(leftW, w);
        else if (slotPos[s].side > 0)
            rightW = Math.max(rightW, w);
    }
    for (const tIdx of tributaries) {
        const w = nodes[tIdx].visualW;
        leftW = Math.max(leftW, Math.min(165, w));
        rightW = Math.max(rightW, Math.min(165, w));
    }
    let horizTurnLabelW = 0;
    const rowVertLabelH = new Array(Math.max(0, numRows - 1)).fill(0);
    for (const e of edges) {
        const sa = slotOf[e.from], sb = slotOf[e.to];
        if (sa < 0 || sb < 0)
            continue;
        const pa = slotPos[sa], pb = slotPos[sb];
        if (pa.side !== pb.side) {
            horizTurnLabelW = Math.max(horizTurnLabelW, e.width || 0);
        }
        else if (Math.abs(pa.row - pb.row) === 1) {
            const r = Math.min(pa.row, pb.row);
            rowVertLabelH[r] = Math.max(rowVertLabelH[r], e.height || 0);
        }
    }
    const centerGap = Math.max(52, Math.min(108, horizTurnLabelW + 22));
    const leftX = -(centerGap / 2 + leftW / 2);
    const rightX = +(centerGap / 2 + rightW / 2);
    const rowH = new Array(numRows).fill(56);
    for (let s = 0; s < ringCount; s++) {
        const r = slotPos[s].row;
        rowH[r] = Math.max(rowH[r], nodes[order[s]].visualH);
    }
    const rowCenterY = new Array(numRows).fill(0);
    let cy = 0;
    for (let r = 0; r < numRows; r++) {
        rowCenterY[r] = cy + rowH[r] / 2;
        const gap = r < numRows - 1 ? Math.max(42, rowVertLabelH[r] + 24) : 0;
        cy += rowH[r] + gap;
    }
    /** @type {(Box & {topInset?:number})[]} */
    const nodeBoxes = new Array(n);
    for (let s = 0; s < ringCount; s++) {
        const idx = order[s];
        const { side, row } = slotPos[s];
        nodeBoxes[idx] = {
            x: side < 0 ? leftX : side > 0 ? rightX : 0,
            y: rowCenterY[row],
            width: nodes[idx].visualW,
            height: nodes[idx].visualH,
            topInset: 0,
        };
    }
    const prelimRegions = computeRegionBoxes(nodes, nodeBoxes, regions, null);
    /** @type {number[]} */
    const feeders = [];
    /** @type {number[]} */
    const products = [];
    for (const tIdx of tributaries) {
        const hasOutToRing = edges.some(e => e.from === tIdx && slotOf[e.to] >= 0);
        const hasInFromRing = edges.some(e => e.to === tIdx && slotOf[e.from] >= 0);
        if (hasOutToRing && !hasInFromRing)
            feeders.push(tIdx);
        else
            products.push(tIdx);
    }
    if (feeders.length > 0) {
        let topEdge = 0;
        for (let s = 0; s < ringCount; s++) {
            const b = nodeBoxes[order[s]];
            topEdge = Math.min(topEdge, b.y - b.height / 2);
        }
        prelimRegions.forEach((rb, rIdx) => {
            if (!rb?.height)
                return;
            const allFeedersInside = feeders.every(f => (nodes[f].regionId ?? -1) === rIdx);
            if (!allFeedersInside) {
                topEdge = Math.min(topEdge, rb.y - rb.height / 2);
            }
        });
        let maxFeederEdgeLabelH = 0;
        for (const e of edges) {
            if (feeders.includes(e.from))
                maxFeederEdgeLabelH = Math.max(maxFeederEdgeLabelH, e.height || 0);
        }
        let curBottom = topEdge - Math.max(44, maxFeederEdgeLabelH + 24);
        for (let i = feeders.length - 1; i >= 0; i -= 2) {
            const pair = i >= 1 ? [feeders[i - 1], feeders[i]] : [feeders[0]];
            const rH = Math.max(...pair.map(idx => nodes[idx].visualH));
            const yCenter = curBottom - rH / 2;
            if (pair.length === 1) {
                const fIdx = pair[0];
                const targets = edges.filter(e => e.from === fIdx && slotOf[e.to] >= 0).map(e => nodeBoxes[e.to]);
                const targetX = targets.length
                    ? targets.reduce((sum, b) => sum + b.x, 0) / targets.length
                    : 0;
                nodeBoxes[fIdx] = {
                    x: Math.max(leftX, Math.min(rightX, targetX)),
                    y: yCenter,
                    width: nodes[fIdx].visualW,
                    height: nodes[fIdx].visualH,
                    topInset: 0,
                };
            }
            else {
                nodeBoxes[pair[0]] = { x: leftX, y: yCenter, width: nodes[pair[0]].visualW, height: nodes[pair[0]].visualH, topInset: 0 };
                nodeBoxes[pair[1]] = { x: rightX, y: yCenter, width: nodes[pair[1]].visualW, height: nodes[pair[1]].visualH, topInset: 0 };
            }
            curBottom -= rH + 34;
        }
    }
    if (products.length > 0) {
        products.sort((a, b) => {
            const srcsA = edges.filter(e => e.to === a && slotOf[e.from] >= 0).map(e => nodeBoxes[e.from]);
            const srcsB = edges.filter(e => e.to === b && slotOf[e.from] >= 0).map(e => nodeBoxes[e.from]);
            const yA = srcsA.length ? srcsA.reduce((s, bx) => s + bx.y, 0) / srcsA.length : 0;
            const yB = srcsB.length ? srcsB.reduce((s, bx) => s + bx.y, 0) / srcsB.length : 0;
            if (Math.abs(yB - yA) > 28)
                return yB - yA;
            const xA = srcsA.length ? srcsA.reduce((s, bx) => s + bx.x, 0) / srcsA.length : 0;
            const xB = srcsB.length ? srcsB.reduce((s, bx) => s + bx.x, 0) / srcsB.length : 0;
            return xA - xB;
        });
        let botEdge = cy;
        for (let s = 0; s < ringCount; s++) {
            const b = nodeBoxes[order[s]];
            botEdge = Math.max(botEdge, b.y + b.height / 2);
        }
        prelimRegions.forEach((rb, rIdx) => {
            if (!rb?.height)
                return;
            const anyOutside = products.some(p => (nodes[p].regionId ?? -1) !== rIdx);
            if (anyOutside)
                botEdge = Math.max(botEdge, rb.y + rb.height / 2);
        });
        let curTop = botEdge + 54;
        for (let i = 0; i < products.length; i += 2) {
            const pair = i + 1 < products.length ? [products[i], products[i + 1]] : [products[i]];
            if (pair.length === 2) {
                const srcs0 = edges.filter(e => e.to === pair[0] && slotOf[e.from] >= 0).map(e => nodeBoxes[e.from]);
                const srcs1 = edges.filter(e => e.to === pair[1] && slotOf[e.from] >= 0).map(e => nodeBoxes[e.from]);
                const x0 = srcs0.length ? srcs0.reduce((s, bx) => s + bx.x, 0) / srcs0.length : -1;
                const x1 = srcs1.length ? srcs1.reduce((s, bx) => s + bx.x, 0) / srcs1.length : 1;
                if (x0 > x1)
                    pair.reverse();
            }
            const rH = Math.max(...pair.map(idx => nodes[idx].visualH));
            const yCenter = curTop + rH / 2;
            if (pair.length === 1) {
                nodeBoxes[pair[0]] = { x: 0, y: yCenter, width: nodes[pair[0]].visualW, height: nodes[pair[0]].visualH, topInset: 0 };
            }
            else {
                nodeBoxes[pair[0]] = { x: leftX, y: yCenter, width: nodes[pair[0]].visualW, height: nodes[pair[0]].visualH, topInset: 0 };
                nodeBoxes[pair[1]] = { x: rightX, y: yCenter, width: nodes[pair[1]].visualW, height: nodes[pair[1]].visualH, topInset: 0 };
            }
            curTop += rH + 46;
        }
    }
    const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
    let sceneBottom = -Infinity;
    for (const b of nodeBoxes) {
        if (b)
            sceneBottom = Math.max(sceneBottom, b.y + b.height / 2);
    }
    for (const rb of regionBoxes) {
        if (rb?.height)
            sceneBottom = Math.max(sceneBottom, rb.y + rb.height / 2);
    }
    let noteY = (Number.isFinite(sceneBottom) ? sceneBottom : cy) + 24;
    for (const idx of detached) {
        nodeBoxes[idx] = {
            x: 0,
            y: noteY + nodes[idx].visualH / 2,
            width: nodes[idx].visualW,
            height: nodes[idx].visualH,
            topInset: 0,
        };
        noteY += nodes[idx].visualH + 12;
    }
    const { fromPorts, toPorts } = resolveAutoPorts(nodes, edges, nodeBoxes);
    const edgeRoutes = edges.map((edge, eIdx) => {
        const a = nodeBoxes[edge.from];
        const b = nodeBoxes[edge.to];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const sa = slotOf[edge.from], sb = slotOf[edge.to];
        const step = sa >= 0 && sb >= 0 ? (sb - sa + ringCount) % ringCount : -1;
        const isRingEdge = sa >= 0 && sb >= 0 && (step === 1 || step === ringCount - 1);
        let cx = mx, cy = my;
        if (isRingEdge) {
            const pa = slotPos[sa], pb = slotPos[sb];
            if (pa.side === pb.side && pa.side !== 0) {
                cx = mx + pa.side * 16;
            }
            else if (pa.row === numRows - 1 && pb.row === numRows - 1) {
                cy = my + 24;
            }
            else if (pa.row <= 1 && pb.row <= 1) {
                cy = my - 22;
            }
        }
        return bezierRoute(a, b, cx, cy, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
    });
    rerouteRegionEdges(nodes, edges, edgeRoutes, nodeBoxes, regionBoxes);
    deflectBlockedEdges(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    spreadHubEndpoints(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    const activeVisualBoxes = nodeBoxes
        .map((b, i) => (b ? getNodeGeometry(nodes[i], b).visual : null))
        .filter(/** @returns {b is Box} */ /** @returns {b is Box} */ b => Boolean(b));
    const { headers, walls } = buildRegionObstacles(regionBoxes, regions);
    resolveEdgeLabels(edges, edgeRoutes, [...activeVisualBoxes, ...headers], walls);
    return normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, 10);
}
/**
 * Lay out cyclic processes (Krebs cycle, Calvin cycle, Carnot cycle) on a clean ring,
 * automatically separating tributary feeder/product branches outside the ring and enclosing compartments.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} [available]
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
function arrangeCycle(nodes, edges, regions, available = 720) {
    const compact = available < 560;
    const n = nodes.length;
    const connected = new Set();
    for (const e of edges) {
        connected.add(e.from);
        connected.add(e.to);
    }
    const useRingSubset = connected.size >= 2 && connected.size < n;
    /** @type {number[]} */
    const detached = [];
    for (let i = 0; i < n; i++) {
        if (useRingSubset && !connected.has(i))
            detached.push(i);
    }
    // Iteratively prune in-degree=0 feeders and out-degree=0 products to isolate the true cycle core (>=3 nodes)
    const coreSet = new Set(useRingSubset ? [...connected] : Array.from({ length: n }, (_, i) => i));
    let pruned = true;
    while (pruned && coreSet.size > 3) {
        pruned = false;
        for (const id of [...coreSet]) {
            const hasIn = edges.some(e => e.to === id && e.from !== id && coreSet.has(e.from));
            const hasOut = edges.some(e => e.from === id && e.to !== id && coreSet.has(e.to));
            if (!hasIn || !hasOut) {
                if (coreSet.size - 1 >= 3) {
                    coreSet.delete(id);
                    pruned = true;
                }
            }
        }
    }
    /** @type {number[]} */
    const order = [];
    const visited = new Set();
    for (let start = 0; start < n; start++) {
        if (!coreSet.has(start) || visited.has(start))
            continue;
        let cur = start;
        while (cur >= 0 && !visited.has(cur)) {
            visited.add(cur);
            order.push(cur);
            const nextEdge = edges.find(e => e.from === cur && !visited.has(e.to) && coreSet.has(e.to));
            cur = nextEdge ? nextEdge.to : -1;
        }
    }
    /** @type {number[]} */
    const tributaries = [];
    for (let i = 0; i < n; i++) {
        if (!coreSet.has(i) && !detached.includes(i))
            tributaries.push(i);
    }
    const ringCount = order.length;
    /** @type {number[]} */
    const slotOf = new Array(n).fill(-1);
    order.forEach((nodeIdx, slot) => { slotOf[nodeIdx] = slot; });
    if (available < 480 && ringCount >= 3) {
        return arrangeCycleRacetrack(nodes, edges, regions, order, slotOf, tributaries, detached);
    }
    const avgSpan = order.reduce((s, idx) => s + Math.max(nodes[idx].visualW, nodes[idx].visualH), 0) / Math.max(1, ringCount);
    const maxEdgeW = edges.reduce((m, e) => Math.max(m, e.width), 0);
    const chord = avgSpan + Math.max(compact ? 76 : 96, maxEdgeW + (compact ? 28 : 44));
    const baseR = Math.max(compact ? 145 : 175, (ringCount * chord) / (2 * Math.PI));
    const rx = ringCount >= 4 ? baseR * 1.12 : baseR;
    const ry = ringCount >= 4 ? baseR * 0.94 : baseR;
    /** @type {(Box & {topInset?:number})[]} */
    const nodeBoxes = new Array(n);
    /** @type {number[]} */
    const slotAngles = new Array(ringCount);
    for (let slot = 0; slot < ringCount; slot++) {
        const idx = order[slot];
        const theta = -Math.PI / 2 + (2 * Math.PI * slot) / ringCount;
        slotAngles[slot] = theta;
        nodeBoxes[idx] = {
            x: rx * Math.cos(theta),
            y: ry * Math.sin(theta),
            width: nodes[idx].visualW,
            height: nodes[idx].visualH,
            topInset: 0,
        };
    }
    // Compute preliminary compartment bounds around the core ring so external feeder nodes clear headers cleanly
    const prelimRegions = computeRegionBoxes(nodes, nodeBoxes, regions, null);
    tributaries.forEach((tIdx, k) => {
        const outTargets = edges.filter(e => e.from === tIdx && slotOf[e.to] >= 0).map(e => slotOf[e.to]);
        const inSources = edges.filter(e => e.to === tIdx && slotOf[e.from] >= 0).map(e => slotOf[e.from]);
        const linkedSlots = outTargets.length ? outTargets : inSources.length ? inSources : [0];
        let sinSum = 0, cosSum = 0;
        for (const sl of linkedSlots) {
            const a = slotAngles[sl] ?? -Math.PI / 2;
            sinSum += Math.sin(a);
            cosSum += Math.cos(a);
        }
        const meanTheta = (Math.abs(sinSum) < 1e-6 && Math.abs(cosSum) < 1e-6)
            ? (slotAngles[linkedSlots[0]] ?? -Math.PI / 2)
            : Math.atan2(sinSum, cosSum);
        const angleShift = outTargets.length ? -0.18 : 0.18;
        const baseExtraR = Math.max(nodes[tIdx].visualW, nodes[tIdx].visualH) * 0.55 + (compact ? 84 : 112);
        const myRegion = nodes[tIdx].regionId ?? -1;
        const candidateCoords = (angOff, radAdd) => {
            const theta = meanTheta + angleShift + angOff;
            let tx = (rx + baseExtraR + radAdd) * Math.cos(theta);
            let ty = (ry + baseExtraR + radAdd) * Math.sin(theta);
            prelimRegions.forEach((rb, rIdx) => {
                if (!rb || !rb.width || rIdx === myRegion)
                    return;
                const halfW = rb.width / 2 + nodes[tIdx].visualW / 2 + 24;
                const halfH = rb.height / 2 + nodes[tIdx].visualH / 2 + 28;
                if (Math.abs(tx - rb.x) < halfW && Math.abs(ty - rb.y) < halfH) {
                    if (Math.abs(Math.sin(theta)) >= Math.abs(Math.cos(theta))) {
                        ty = Math.sin(theta) < 0 ? rb.y - halfH : rb.y + halfH;
                    }
                    else {
                        tx = Math.cos(theta) < 0 ? rb.x - halfW : rb.x + halfW;
                    }
                }
            });
            return { x: tx, y: ty };
        };
        let chosen = candidateCoords(k % 2 ? 0.06 : -0.06, 0);
        const w = nodes[tIdx].visualW, h = nodes[tIdx].visualH;
        let foundClean = false;
        for (const radAdd of [0, 62, 124]) {
            for (const angOff of [0, 0.26, -0.26, 0.52, -0.52, 0.78, -0.78, 1.04, -1.04]) {
                const pt = candidateCoords(angOff, radAdd);
                const candBox = { x: pt.x, y: pt.y, width: w, height: h };
                let collides = false;
                for (const existing of nodeBoxes) {
                    if (existing && boxOverlapArea(candBox, existing, 18) > 0) {
                        collides = true;
                        break;
                    }
                }
                if (!collides) {
                    chosen = pt;
                    foundClean = true;
                    break;
                }
            }
            if (foundClean)
                break;
        }
        nodeBoxes[tIdx] = {
            x: chosen.x,
            y: chosen.y,
            width: w,
            height: h,
            topInset: 0,
        };
    });
    const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
    let sceneBottom = -Infinity;
    for (const b of nodeBoxes) {
        if (b)
            sceneBottom = Math.max(sceneBottom, b.y + b.height / 2);
    }
    for (const rb of regionBoxes) {
        if (rb?.height)
            sceneBottom = Math.max(sceneBottom, rb.y + rb.height / 2);
    }
    let noteY = (Number.isFinite(sceneBottom) ? sceneBottom : ry) + 28;
    for (const idx of detached) {
        nodeBoxes[idx] = {
            x: 0,
            y: noteY + nodes[idx].visualH / 2,
            width: nodes[idx].visualW,
            height: nodes[idx].visualH,
            topInset: 0,
        };
        noteY += nodes[idx].visualH + 14;
    }
    const { fromPorts, toPorts } = resolveAutoPorts(nodes, edges, nodeBoxes);
    const edgeRoutes = edges.map((edge, eIdx) => {
        const a = nodeBoxes[edge.from];
        const b = nodeBoxes[edge.to];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const step = (slotOf[edge.to] - slotOf[edge.from] + ringCount) % ringCount;
        const isRingEdge = slotOf[edge.from] >= 0 && slotOf[edge.to] >= 0 && (step === 1 || step === ringCount - 1);
        let cx = mx, cy = my;
        if (isRingEdge) {
            const rad = Math.hypot(mx, my) || 1;
            const bow = Math.min(52, Math.max(26, dist * 0.22));
            cx = mx + (mx / rad) * bow;
            cy = my + (my / rad) * bow;
        }
        else {
            const nx = -(b.y - a.y) / dist, ny = (b.x - a.x) / dist;
            cx = mx + nx * 22;
            cy = my + ny * 22;
        }
        return bezierRoute(a, b, cx, cy, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
    });
    rerouteRegionEdges(nodes, edges, edgeRoutes, nodeBoxes, regionBoxes);
    deflectBlockedEdges(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    const activeVisualBoxes = nodeBoxes
        .map((b, i) => (b ? getNodeGeometry(nodes[i], b).visual : null))
        .filter(/** @returns {b is Box} */ /** @returns {b is Box} */ b => Boolean(b));
    const { headers, walls } = buildRegionObstacles(regionBoxes, regions);
    resolveEdgeLabels(edges, edgeRoutes, [...activeVisualBoxes, ...headers], walls);
    return normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, 18);
}
/**
 * Fold a long single-path linear chain into a compact serpentine multi-row grid.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} available
 * @param {boolean} forceCompactMobile
 * @returns {LayoutNode[] | null}
 */
function trySerpentineChain(nodes, edges, regions, available, forceCompactMobile = false) {
    const n = nodes.length;
    if (n < 4 || edges.length < 3)
        return null;
    for (const r of regions) {
        if (r.parent >= 0 || r.children.length > 0)
            return null;
    }
    const inDeg = new Array(n).fill(0);
    const outDeg = new Array(n).fill(0);
    const next = new Array(n).fill(-1);
    for (const e of edges) {
        if (e.from === e.to || next[e.from] >= 0)
            return null;
        next[e.from] = e.to;
        outDeg[e.from]++;
        inDeg[e.to]++;
        if (inDeg[e.to] > 1)
            return null;
    }
    /** @type {number[]} */
    const connected = [];
    for (let i = 0; i < n; i++) {
        if (inDeg[i] + outDeg[i] > 0)
            connected.push(i);
        else if ((nodes[i].regionId ?? -1) >= 0)
            return null;
    }
    const m = connected.length;
    if (m < 4 || edges.length !== m - 1)
        return null;
    const start = connected.find(i => inDeg[i] === 0);
    if (start == null)
        return null;
    /** @type {number[]} */
    const order = [];
    for (let cur = start; cur >= 0 && order.length <= m; cur = next[cur]) {
        order.push(cur);
    }
    if (order.length !== m)
        return null;
    const seenRegions = new Set();
    /** @type {{regId: number, items: number[]}[]} */
    const runs = [];
    for (const idx of order) {
        const regId = nodes[idx].regionId ?? -1;
        const last = runs[runs.length - 1];
        if (last && last.regId === regId) {
            last.items.push(idx);
        }
        else {
            if (regId >= 0 && seenRegions.has(regId))
                return null;
            if (regId >= 0)
                seenRegions.add(regId);
            runs.push({ regId, items: [idx] });
        }
    }
    const estRowW = order.reduce((s, idx) => s + nodes[idx].visualW, 0)
        + edges.reduce((s, e) => s + Math.max(56, (e.width || 0) + 46), 0);
    if (!forceCompactMobile && estRowW <= Math.max(available, 780))
        return null;
    const cols = available < 560 || m <= 4 ? 2 : 3;
    const placed = nodes.slice();
    if (regions.length === 0) {
        order.forEach((nodeIdx, pos) => {
            const row = Math.floor(pos / cols);
            const offset = pos % cols;
            const col = row % 2 === 0 ? offset : cols - 1 - offset;
            placed[nodeIdx] = { ...nodes[nodeIdx], place: { col, row } };
        });
    }
    else {
        let curRow = 0;
        let entryCol = 0;
        for (const run of runs) {
            let col = entryCol;
            let dir = col === 0 ? 1 : -1;
            for (let k = 0; k < run.items.length; k++) {
                placed[run.items[k]] = { ...nodes[run.items[k]], place: { col, row: curRow } };
                if (k < run.items.length - 1) {
                    const nextCol = col + dir;
                    if (nextCol >= 0 && nextCol < cols) {
                        col = nextCol;
                    }
                    else {
                        curRow++;
                        dir = -dir;
                    }
                }
            }
            entryCol = col;
            curRow++;
        }
    }
    return placed;
}
/**
 * On narrow/mobile screens, stack sibling compartments vertically (top-to-bottom).
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} available
 * @returns {(Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}) | null}
 */
function arrangeStackedRegions(nodes, edges, regions, available) {
    if (regions.length < 2)
        return null;
    const topRegions = regions.map((_, i) => i).filter(i => regions[i].parent < 0);
    /** @type {number[]} */
    let stackIds = [];
    if (topRegions.length >= 2) {
        stackIds = topRegions;
    }
    else if (topRegions.length === 1 && regions[topRegions[0]].children.length >= 2) {
        stackIds = regions[topRegions[0]].children.slice();
    }
    else {
        return null;
    }
    /** @type {Map<number, number[]>} */
    const stackMembers = new Map();
    /** @type {Map<number, number>} */
    const nodeToStack = new Map();
    const collectSubtree = (rIdx, out) => {
        for (const m of regions[rIdx].members)
            out.push(m);
        for (const c of regions[rIdx].children)
            collectSubtree(c, out);
    };
    for (const rId of stackIds) {
        /** @type {number[]} */
        const list = [];
        collectSubtree(rId, list);
        if (!list.length)
            continue;
        stackMembers.set(rId, list);
        for (const m of list)
            nodeToStack.set(m, rId);
    }
    if (stackMembers.size < 2)
        return null;
    /** @type {number[]} */
    const looseBefore = [];
    /** @type {number[]} */
    const looseAfter = [];
    for (let i = 0; i < nodes.length; i++) {
        if (nodeToStack.has(i))
            continue;
        const hasOutToStack = edges.some(e => e.from === i && nodeToStack.has(e.to));
        if (hasOutToStack)
            looseBefore.push(i);
        else
            looseAfter.push(i);
    }
    /** @type {({rId: number, members: number[], boxes: Map<number, Box>, width: number, height: number})[]} */
    const blocks = [];
    for (const rId of stackIds) {
        const members = stackMembers.get(rId);
        if (!members?.length)
            continue;
        const memberSet = new Set(members);
        const localEdges = edges.filter(e => memberSet.has(e.from) && memberSet.has(e.to));
        const sg = new Graph({ multigraph: true });
        sg.setGraph({ rankdir: 'TB', nodesep: 18, edgesep: 16, ranksep: 32, marginx: 0, marginy: 0 });
        for (const m of members) {
            sg.setNode('n' + m, { width: nodes[m].visualW, height: nodes[m].visualH });
        }
        localEdges.forEach((e, k) => {
            sg.setEdge('n' + e.from, 'n' + e.to, { width: e.width, height: e.height, labelpos: 'c' }, 'le' + k);
        });
        layout(sg);
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        /** @type {Map<number, Box>} */
        const boxes = new Map();
        for (const m of members) {
            const b = sg.node('n' + m);
            boxes.set(m, { x: b.x, y: b.y, width: nodes[m].visualW, height: nodes[m].visualH });
            minX = Math.min(minX, b.x - nodes[m].visualW / 2);
            maxX = Math.max(maxX, b.x + nodes[m].visualW / 2);
            minY = Math.min(minY, b.y - nodes[m].visualH / 2);
            maxY = Math.max(maxY, b.y + nodes[m].visualH / 2);
        }
        const cx = (minX + maxX) / 2;
        for (const [m, b] of boxes) {
            boxes.set(m, { x: b.x - cx, y: b.y - minY, width: b.width, height: b.height });
        }
        blocks.push({ rId, members, boxes, width: maxX - minX, height: maxY - minY });
    }
    /** @type {(Box & {topInset?:number})[]} */
    const nodeBoxes = new Array(nodes.length);
    let curY = 0;
    for (const i of looseBefore) {
        const w = nodes[i].visualW, h = nodes[i].visualH;
        nodeBoxes[i] = { x: 0, y: curY + h / 2, width: w, height: h, topInset: 0 };
        curY += h + 46;
    }
    blocks.forEach((blk, bIdx) => {
        const reg = regions[blk.rId];
        const padBottom = PAD + (reg.shape === 'cell' ? 10 : reg.shape === 'nucleus' ? 8 : 0);
        if (bIdx > 0)
            curY += reg.headerPad + 56;
        for (const [m, b] of blk.boxes) {
            nodeBoxes[m] = { x: b.x, y: curY + b.y, width: b.width, height: b.height, topInset: 0 };
        }
        curY += blk.height + padBottom;
    });
    if (looseAfter.length) {
        curY += 32;
        for (const i of looseAfter) {
            const w = nodes[i].visualW, h = nodes[i].visualH;
            nodeBoxes[i] = { x: 0, y: curY + h / 2, width: w, height: h, topInset: 0 };
            curY += h + 16;
        }
    }
    const { fromPorts, toPorts } = resolveAutoPorts(nodes, edges, nodeBoxes);
    const maxBlockW = blocks.reduce((m, b) => Math.max(m, b.width), 260);
    const edgeRoutes = edges.map((edge, eIdx) => {
        const a = nodeBoxes[edge.from];
        const b = nodeBoxes[edge.to];
        const sa = nodeToStack.get(edge.from) ?? -1;
        const sb = nodeToStack.get(edge.to) ?? -1;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (sa >= 0 && sb >= 0 && sa !== sb) {
            const ia = stackIds.indexOf(sa), ib = stackIds.indexOf(sb);
            const span = Math.abs(ia - ib);
            if (ib < ia) {
                const bowX = Math.max(a.x, b.x) + maxBlockW * 0.42 + span * 26;
                return bezierRoute(a, b, bowX, my, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
            }
            if (span > 1) {
                const bowX = Math.min(a.x, b.x) - maxBlockW * 0.42 - span * 24;
                return bezierRoute(a, b, bowX, my, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
            }
            const srcSub = blocks[ia], dstSub = blocks[ib];
            const srcBottom = Math.max(...srcSub.members.map(m => nodeBoxes[m].y));
            const dstTop = Math.min(...dstSub.members.map(m => nodeBoxes[m].y));
            const crossesInternal = a.y < srcBottom - 16 || b.y > dstTop + 16;
            const ctrlX = crossesInternal
                ? Math.min(a.x, b.x) - maxBlockW * 0.36
                : mx + (b.x === a.x ? 0 : (b.x - a.x) * 0.15);
            return bezierRoute(a, b, ctrlX, my, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
        }
        return bezierRoute(a, b, mx, my, nodes[edge.from], nodes[edge.to], fromPorts[eIdx], toPorts[eIdx]);
    });
    const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
    rerouteRegionEdges(nodes, edges, edgeRoutes, nodeBoxes, regionBoxes);
    deflectBlockedEdges(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    const activeVisualBoxes = nodeBoxes
        .map((b, i) => (b ? getNodeGeometry(nodes[i], b).visual : null))
        .filter(/** @returns {b is Box} */ /** @returns {b is Box} */ b => Boolean(b));
    const { headers, walls } = buildRegionObstacles(regionBoxes, regions);
    resolveEdgeLabels(edges, edgeRoutes, [...activeVisualBoxes, ...headers], walls);
    return normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, 12);
}
/**
 * Main deterministic layout router supporting 'LR', 'TB', 'BT', 'cycle', and 'spatial' (Place) modes.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {'LR'|'TB'|'BT'|'cycle'|'spatial'} direction
 * @param {number} [available]
 * @param {boolean} [autoWrap]
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
export function arrange(nodes, edges, regions, direction, available = 720, autoWrap = false) {
    if (direction === 'spatial' && nodes.length >= 1) {
        return arrangeSpatial(nodes, edges, regions, available);
    }
    if (direction === 'cycle' && nodes.length >= 2) {
        return arrangeCycle(nodes, edges, regions, available);
    }
    if (autoWrap && edges.length === 0 && regions.length === 0 && nodes.length > 1) {
        return arrangeGrid(nodes, available);
    }
    const mobileCompactChain = available >= 440 && available < 560 && nodes.length >= 5;
    if (direction === 'LR' || autoWrap) {
        const folded = trySerpentineChain(nodes, edges, regions, available, mobileCompactChain);
        if (folded)
            return arrangeSpatial(folded, edges, regions, available);
    }
    const degree = new Array(nodes.length).fill(0);
    for (const e of edges) {
        degree[e.from]++;
        degree[e.to]++;
    }
    /** @type {number[]} */
    const detached = [];
    /** @type {Set<number>} */
    const detachedSet = new Set();
    if (edges.length > 0) {
        for (let i = 0; i < nodes.length; i++) {
            if (degree[i] === 0 && (nodes[i].regionId ?? -1) < 0) {
                detached.push(i);
                detachedSet.add(i);
            }
        }
    }
    const g = new Graph({ multigraph: true, compound: true });
    const horizontal = direction === 'LR';
    const rankdir = edges.length
        ? (direction === 'BT' ? 'BT' : direction === 'TB' ? 'TB' : 'LR')
        : horizontal ? 'TB' : 'LR';
    const isVert = rankdir === 'TB' || rankdir === 'BT';
    const regionEdges = edges.filter(e => (e.fromRegion ?? -1) >= 0 || (e.toRegion ?? -1) >= 0);
    const maxRegEdgeSpan = regionEdges.reduce((m, e) => Math.max(m, isVert ? (e.height || 0) : (e.width || 0)), 0);
    const baseRanksep = isVert ? (regions.length ? 38 : 34) : (regions.length ? 54 : 42);
    const ranksep = regionEdges.length
        ? Math.max(baseRanksep, maxRegEdgeSpan + (isVert ? 68 : 74))
        : baseRanksep;
    g.setGraph({
        rankdir,
        nodesep: 24,
        edgesep: 20,
        ranksep,
        marginx: MARGIN,
        marginy: MARGIN,
    });
    nodes.forEach(({ width, height }, i) => {
        if (!detachedSet.has(i))
            g.setNode('n' + i, { width, height });
    });
    regions.forEach((_, i) => g.setNode('r' + i, {}));
    regions.forEach(({ members, parent }, i) => {
        if (parent >= 0)
            g.setParent('r' + i, 'r' + parent);
        for (const n of members)
            g.setParent('n' + n, 'r' + i);
    });
    edges.forEach(({ from, to, width, height }, i) => {
        g.setEdge('n' + from, 'n' + to, { width, height, labelpos: 'c' }, 'e' + i);
    });
    layout(g);
    /** @type {(Box & {topInset?:number})[]} */
    const nodeBoxes = new Array(nodes.length);
    nodes.forEach((nd, i) => {
        if (detachedSet.has(i))
            return;
        const b = g.node('n' + i);
        nodeBoxes[i] = { x: b.x, y: b.y, width: b.width, height: b.height, topInset: nd.topInset };
    });
    const { fromPorts, toPorts } = resolveAutoPorts(nodes, edges, nodeBoxes);
    const edgeRoutes = edges.map(({ from, to }, i) => {
        const e = g.edge('n' + from, 'n' + to, 'e' + i);
        const pts = e.points.map(p => ({ x: p.x, y: p.y }));
        const a = nodeBoxes[from], b = nodeBoxes[to];
        if (a && pts.length >= 2) {
            pts[0] = smartNodeExit(nodes[from], a, pts[1].x, pts[1].y, fromPorts[i]);
        }
        if (b && pts.length >= 2) {
            const prev = pts[pts.length - 2];
            pts[pts.length - 1] = smartNodeExit(nodes[to], b, prev.x, prev.y, toPorts[i]);
        }
        return { x: e.x, y: e.y, points: pts };
    });
    const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, g);
    rerouteRegionEdges(nodes, edges, edgeRoutes, nodeBoxes, regionBoxes);
    deflectBlockedEdges(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    spreadHubEndpoints(nodes, edges, nodeBoxes, edgeRoutes, fromPorts, toPorts);
    const activeVisualBoxes = nodeBoxes
        .map((b, i) => (b ? getNodeGeometry(nodes[i], b).visual : null))
        .filter(/** @returns {b is Box} */ /** @returns {b is Box} */ b => Boolean(b));
    const { headers, walls } = buildRegionObstacles(regionBoxes, regions);
    resolveEdgeLabels(edges, edgeRoutes, [...activeVisualBoxes, ...headers], walls);
    if (detached.length) {
        let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const b of nodeBoxes) {
            if (!b)
                continue;
            minX = Math.min(minX, b.x - b.width / 2);
            maxX = Math.max(maxX, b.x + b.width / 2);
            maxY = Math.max(maxY, b.y + b.height / 2);
        }
        for (const rb of regionBoxes) {
            if (!rb?.width)
                continue;
            minX = Math.min(minX, rb.x - rb.width / 2);
            maxX = Math.max(maxX, rb.x + rb.width / 2);
            maxY = Math.max(maxY, rb.y + rb.height / 2);
        }
        const centerX = Number.isFinite(minX) ? (minX + maxX) / 2 : 0;
        let dy = (Number.isFinite(maxY) ? maxY : 0) + 22;
        for (const i of detached) {
            const w = nodes[i].width, h = nodes[i].height;
            nodeBoxes[i] = { x: centerX, y: dy + h / 2, width: w, height: h, topInset: nodes[i].topInset };
            dy += h + 12;
        }
    }
    const res = normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, MARGIN);
    if (available < 560 && regions.length >= 2 && res.width > available * 1.65) {
        const stacked = arrangeStackedRegions(nodes, edges, regions, available);
        if (stacked && stacked.width < res.width * 0.78)
            return stacked;
    }
    return res;
}
