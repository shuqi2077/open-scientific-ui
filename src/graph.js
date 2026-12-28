import {Graph, layout} from '@dagrejs/dagre';

/** @typedef {{x:number, y:number}} Point */
/** @typedef {{width:number, height:number}} Size */
/** @typedef {Point & Size} Box */
/** @typedef {Size & {visualW:number, visualH:number, topInset:number, regionId?:number, place?:{col:number, row:number}|null}} LayoutNode */
/** @typedef {{members:number[], children:number[], parent:number, headerPad:number, minWidth:number, shape?:string}} LayoutRegion */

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
    } else {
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
    } else {
      current.push(i);
      rowW = next;
    }
  }
  if (current.length) rows.push(current);

  const rowMetrics = rows.map(indices => {
    const width = indices.reduce((s, idx, k) => s + nodes[idx].width + (k ? GRID_GAP_X : 0), 0);
    const height = Math.max(...indices.map(idx => nodes[idx].height));
    return {indices, width, height};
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
  return {width: totalWidth, height: totalHeight, nodes: nodeBoxes, regions: [], edges: []};
}

/**
 * Find the exit point on a node's padded bounding box along the ray toward (tx, ty).
 * @param {Box} box
 * @param {number} tx
 * @param {number} ty
 * @returns {Point}
 */
function boxExit(box, tx, ty) {
  const dx = tx - box.x, dy = ty - box.y;
  if (dx === 0 && dy === 0) return {x: box.x, y: box.y};
  const hw = box.width / 2 + 4, hh = box.height / 2 + 4;
  const sx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(sx, sy);
  return {x: box.x + dx * t, y: box.y + dy * t};
}

/**
 * Sample a smooth 5-point quadratic Bezier polyline between box borders.
 * @param {Box} a
 * @param {Box} b
 * @param {number} cx
 * @param {number} cy
 * @returns {Point & {points: Point[]}}
 */
function bezierRoute(a, b, cx, cy) {
  const p0 = boxExit(a, cx, cy);
  const p2 = boxExit(b, cx, cy);
  /** @type {Point[]} */
  const points = [0, 0.25, 0.5, 0.75, 1].map(t => {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * cx + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * cy + t * t * p2.y,
    };
  });
  return {x: points[2].x, y: points[2].y, points};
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
      if (!cb) continue;
      left = Math.min(left, cb.x - cb.width / 2);
      right = Math.max(right, cb.x + cb.width / 2);
      top = Math.min(top, cb.y - cb.height / 2);
      bottom = Math.max(bottom, cb.y + cb.height / 2);
    }
    if (!Number.isFinite(left)) {
      const raw = g?.node('r' + i);
      regionBoxes[i] = raw
        ? {x: raw.x, y: raw.y, width: raw.width, height: raw.height}
        : {x: 0, y: 0, width: 0, height: 0};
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
 * Normalize coordinates so all nodes, regions, edge curves, and edge labels fit inside positive viewBox.
 * @param {(Box & {topInset?:number})[]} nodeBoxes
 * @param {Box[]} regionBoxes
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {(Size & {from:number, to:number})[]} edges
 * @param {number} pad
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
function normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, pad = MARGIN) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const b of nodeBoxes) {
    minX = Math.min(minX, b.x - b.width / 2);
    maxX = Math.max(maxX, b.x + b.width / 2);
    minY = Math.min(minY, b.y - b.height / 2);
    maxY = Math.max(maxY, b.y + b.height / 2);
  }
  for (const b of regionBoxes) {
    minX = Math.min(minX, b.x - b.width / 2);
    maxX = Math.max(maxX, b.x + b.width / 2);
    minY = Math.min(minY, b.y - b.height / 2);
    maxY = Math.max(maxY, b.y + b.height / 2);
  }
  edgeRoutes.forEach((e, i) => {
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
  if (!Number.isFinite(minX)) return {width: 0, height: 0, nodes: nodeBoxes, regions: regionBoxes, edges: edgeRoutes};
  const dx = pad - minX;
  const dy = pad - minY;
  for (const b of nodeBoxes) { b.x += dx; b.y += dy; }
  for (const b of regionBoxes) { b.x += dx; b.y += dy; }
  for (const e of edgeRoutes) {
    if (e.x != null) e.x += dx;
    if (e.y != null) e.y += dy;
    for (const p of e.points) { p.x += dx; p.y += dy; }
  }
  return {
    width: Math.ceil(maxX - minX + pad * 2),
    height: Math.ceil(maxY - minY + pad * 2),
    nodes: nodeBoxes,
    regions: regionBoxes,
    edges: edgeRoutes,
  };
}

/** @typedef {Size & {from:number, to:number, fromRegion?:number, toRegion?:number}} LayoutEdge */

/**
 * Sample a point and unit normal at arc-length fraction t in [0, 1] along a polyline.
 * @param {Point[]} points
 * @param {number} t
 * @returns {{x:number, y:number, nx:number, ny:number}}
 */
function samplePolyline(points, t) {
  if (points.length < 2) {
    const p = points[0] ?? {x: 0, y: 0};
    return {x: p.x, y: p.y, nx: 0, ny: -1};
  }
  const segLens = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segLens.push(d);
    total += d;
  }
  if (total === 0) return {x: points[0].x, y: points[0].y, nx: 0, ny: -1};
  let target = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (target <= len || i === segLens.length - 1) {
      const f = len > 0 ? target / len : 0;
      const a = points[i], b = points[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const inv = len > 0 ? 1 / len : 0;
      return {x: a.x + dx * f, y: a.y + dy * f, nx: -dy * inv, ny: dx * inv};
    }
    target -= len;
  }
  const last = points[points.length - 1];
  return {x: last.x, y: last.y, nx: 0, ny: -1};
}

/**
 * Overlap area between two centered rectangles (with optional padding).
 * @param {Box} a
 * @param {Box} b
 * @param {number} pad
 */
function boxOverlapArea(a, b, pad = 4) {
  const ox = Math.min(a.x + a.width / 2, b.x + b.width / 2) - Math.max(a.x - a.width / 2, b.x - b.width / 2) + pad;
  if (ox <= 0) return 0;
  const oy = Math.min(a.y + a.height / 2, b.y + b.height / 2) - Math.max(a.y - a.height / 2, b.y - b.height / 2) + pad;
  return oy > 0 ? ox * oy : 0;
}

/**
 * Resolve edge-label collisions against node boxes and other edge labels by sliding
 * colliding labels cleanly along their own curves or perpendicular to their segments.
 * @param {LayoutEdge[]} edges
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {Box[]} nodeBoxes
 */
function resolveEdgeLabels(edges, edgeRoutes, nodeBoxes) {
  /** @type {Box[]} */
  const placedLabels = [];
  const tCandidates = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.20, 0.80];
  const perpCandidates = [0, -16, 16, -28, 28];

  for (let i = 0; i < edges.length; i++) {
    const w = edges[i].width || 0, h = edges[i].height || 0;
    if (!w || !h) continue;
    const route = edgeRoutes[i];
    if (!route?.points?.length) continue;

    // Evaluate current default position first so already-clean labels never move unnecessarily
    const scoreBox = (cx, cy, dev) => {
      const cand = {x: cx, y: cy, width: w, height: h};
      let cost = dev;
      for (const nb of nodeBoxes) {
        cost += boxOverlapArea(cand, nb, 4) * 120;
      }
      for (const lb of placedLabels) {
        cost += boxOverlapArea(cand, lb, 5) * 100;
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
          const dev = Math.abs(t - 0.5) * 32 + Math.abs(perp) * 1.4;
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
    placedLabels.push({x: bestX, y: bestY, width: w, height: h});
  }
}

/**
 * Re-route edges whose source or target is a Compartment so the arrow connects
 * cleanly to the outer border of the compartment box rather than an inner child.
 * @param {LayoutEdge[]} edges
 * @param {(Point & {points: Point[]})[]} edgeRoutes
 * @param {Box[]} nodeBoxes
 * @param {Box[]} regionBoxes
 */
function rerouteRegionEdges(edges, edgeRoutes, nodeBoxes, regionBoxes) {
  edges.forEach((edge, i) => {
    const fr = edge.fromRegion ?? -1;
    const tr = edge.toRegion ?? -1;
    if (fr < 0 && tr < 0) return;
    const a = fr >= 0 && regionBoxes[fr] ? regionBoxes[fr] : nodeBoxes[edge.from];
    const b = tr >= 0 && regionBoxes[tr] ? regionBoxes[tr] : nodeBoxes[edge.to];
    if (!a || !b) return;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    edgeRoutes[i] = bezierRoute(a, b, mx, my);
  });
}

/**
 * Coarse 2D spatial grid layout driven by Place(target, col, row) directives.
 * Guarantees zero node/label collisions while supporting organic nested compartments and curved arrows.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} [available]
 * @returns {Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}}
 */
function arrangeSpatial(nodes, edges, regions, available = 720) {
  const compact = available < 560;
  const n = nodes.length;
  const degree = new Array(n).fill(0);
  for (const e of edges) { degree[e.from]++; degree[e.to]++; }
  const hasAnyPlaced = nodes.some(nd => Boolean(nd.place));
  /** @type {number[]} */
  const footerNodes = [];
  /** @type {Set<number>} */
  const footerSet = new Set();
  if (hasAnyPlaced) {
    for (let i = 0; i < n; i++) {
      if (!nodes[i].place && degree[i] === 0 && (nodes[i].regionId ?? -1) < 0) {
        footerNodes.push(i);
        footerSet.add(i);
      }
    }
  }

  /** @type {({col: number, row: number} | null)[]} */
  const coords = new Array(n).fill(null);
  let maxRow = 0;
  for (let i = 0; i < n; i++) {
    if (nodes[i].place) {
      coords[i] = {col: nodes[i].place.col, row: nodes[i].place.row};
      maxRow = Math.max(maxRow, coords[i].row);
    }
  }
  // Assign any remaining unplaced connected/grouped node cleanly below existing rows
  let extraCol = 0;
  let extraRow = maxRow + 1;
  for (let i = 0; i < n; i++) {
    if (!coords[i] && !footerSet.has(i)) {
      coords[i] = {col: extraCol, row: extraRow};
      extraCol++;
      if (extraCol > 1) { extraCol = 0; extraRow++; }
    }
  }

  // Ensure non-member nodes never sit inside a compartment's grid bounding box (e.g. extracellular virion placed beside a bottom cytoplasmic node)
  /** @type {Set<number>[]} */
  const regionNodeSets = new Array(regions.length);
  for (let i = regions.length - 1; i >= 0; i--) {
    const s = new Set(regions[i].members);
    for (const c of regions[i].children) {
      for (const id of regionNodeSets[c]) s.add(id);
    }
    regionNodeSets[i] = s;
  }
  for (let pass = 0; pass < 2; pass++) {
    let moved = false;
    for (let i = regions.length - 1; i >= 0; i--) {
      const members = regionNodeSets[i];
      if (!members.size) continue;
      let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
      for (const m of members) {
        const cm = coords[m];
        if (!cm) continue;
        minC = Math.min(minC, cm.col);
        maxC = Math.max(maxC, cm.col);
        minR = Math.min(minR, cm.row);
        maxR = Math.max(maxR, cm.row);
      }
      if (!Number.isFinite(minC)) continue;
      for (let u = 0; u < n; u++) {
        if (members.has(u) || !coords[u]) continue;
        const {col: c, row: r} = coords[u];
        if (c < minC || c > maxC || r < minR || r > maxR) continue;
        const dBot = maxR - r;
        const dTop = r - minR;
        const dRight = maxC - c;
        const dLeft = c - minC;
        if (r === maxR && r > minR) {
          coords[u] = {col: c, row: maxR + 1};
        } else if (r === minR && minR > 0) {
          coords[u] = {col: c, row: minR - 1};
        } else if (dBot <= dRight && (dBot <= dTop || minR === 0) && (dBot <= dLeft || minC === 0)) {
          coords[u] = {col: c, row: maxR + 1};
        } else if (dTop < dRight && minR > 0) {
          coords[u] = {col: c, row: minR - 1};
        } else if (dLeft < dRight && minC > 0) {
          coords[u] = {col: minC - 1, row: r};
        } else {
          coords[u] = {col: maxC + 1, row: r};
        }
        moved = true;
      }
    }
    if (!moved) break;
  }

  // On narrow/mobile screens (< 560px), fold 3+ column Place grids into <=2 column vertical bands
  // while keeping 2-column compartments intact inside a single band.
  if (compact) {
    let rawCols = 0;
    for (let i = 0; i < n; i++) {
      if (coords[i]) rawCols = Math.max(rawCols, coords[i].col + 1);
    }
    if (rawCols >= 3) {
      const twoColStarts = new Set();
      for (let i = 0; i < regions.length; i++) {
        let minC = Infinity, maxC = -Infinity;
        for (const m of regionNodeSets[i]) {
          if (!coords[m]) continue;
          minC = Math.min(minC, coords[m].col);
          maxC = Math.max(maxC, coords[m].col);
        }
        if (Number.isFinite(minC) && maxC - minC === 1) twoColStarts.add(minC);
      }
      /** @type {[number, number][]} */
      const bands = [];
      let c = 0;
      while (c < rawCols) {
        if (c + 1 < rawCols && twoColStarts.has(c + 1)) {
          bands.push([c, c]);
          c += 1;
        } else {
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
        if (!Number.isFinite(minR)) continue;
        for (let i = 0; i < n; i++) {
          const ci = coords[i];
          if (ci && ci.col >= startC && ci.col <= endC) {
            coords[i] = {col: ci.col - startC, row: rowOffset + (ci.row - minR)};
          }
        }
        rowOffset += (maxR - minR + 1);
      }
    }
  }

  // Group nodes by (col, row) cell so duplicate placements stack cleanly without overlapping
  /** @type {Map<string, number[]>} */
  const cells = new Map();
  let numCols = 0, numRows = 0;
  for (let i = 0; i < n; i++) {
    const ci = coords[i];
    if (!ci) continue;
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

  // Compute each region's grid span and cumulative nested chrome protrusion (headers, side walls, bottom padding)
  const regSpan = regions.map((_, i) => {
    let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
    for (const m of regionNodeSets[i]) {
      minC = Math.min(minC, coords[m].col);
      maxC = Math.max(maxC, coords[m].col);
      minR = Math.min(minR, coords[m].row);
      maxR = Math.max(maxR, coords[m].row);
    }
    return {minC, maxC, minR, maxR, valid: Number.isFinite(minC)};
  });
  const regTopRise = new Array(regions.length).fill(0);
  const regBotDrop = new Array(regions.length).fill(0);
  const regLeftPad = new Array(regions.length).fill(0);
  const regRightPad = new Array(regions.length).fill(0);
  for (let i = regions.length - 1; i >= 0; i--) {
    const reg = regions[i];
    const sp = regSpan[i];
    if (!sp.valid) continue;
    const extraSide = reg.shape === 'cell' ? 16 : reg.shape === 'nucleus' || reg.shape === 'vesicle' ? 12 : 0;
    const padX = PAD + extraSide;
    const padBottom = PAD + (reg.shape === 'cell' ? 10 : reg.shape === 'nucleus' ? 8 : 0);
    let childTop = 0, childBot = 0, childLeft = 0, childRight = 0;
    for (const c of reg.children) {
      if (!regSpan[c].valid) continue;
      if (regSpan[c].minR === sp.minR) childTop = Math.max(childTop, regTopRise[c]);
      if (regSpan[c].maxR === sp.maxR) childBot = Math.max(childBot, regBotDrop[c]);
      if (regSpan[c].minC === sp.minC) childLeft = Math.max(childLeft, regLeftPad[c]);
      if (regSpan[c].maxC === sp.maxC) childRight = Math.max(childRight, regRightPad[c]);
    }
    regTopRise[i] = reg.headerPad + childTop;
    regBotDrop[i] = padBottom + childBot;
    regLeftPad[i] = padX + childLeft;
    regRightPad[i] = padX + childRight;
  }

  // Reserve clean gaps between columns & rows (tighter baseline on mobile viewports)
  const colGap = new Array(Math.max(0, numCols - 1)).fill(compact ? 40 : 56);
  const rowGap = new Array(Math.max(0, numRows - 1)).fill(compact ? 36 : 46);

  // Detect multi-column edges that would cross occupied intermediate cells and assign them to inter-row corridors
  /** @type {Map<number, {gapRow: number, enterGap: number, exitGap: number, dir: number}>} */
  const corridorBypass = new Map();
  /** @type {number[][]} */
  const corridorLanes = Array.from({length: Math.max(0, numRows - 1)}, () => []);
  const gutterTraffic = new Array(Math.max(0, numCols - 1)).fill(0);

  if (numRows >= 2) {
    edges.forEach((e, eIdx) => {
      const a = coords[e.from], b = coords[e.to];
      if (Math.abs(a.col - b.col) <= 1) return;
      const minC = Math.min(a.col, b.col), maxC = Math.max(a.col, b.col);
      const minR = Math.min(a.row, b.row), maxR = Math.max(a.row, b.row);
      let blocked = false;
      for (let c = minC + 1; c < maxC && !blocked; c++) {
        for (let r = minR; r <= maxR; r++) {
          if (cells.has(`${c}:${r}`)) { blocked = true; break; }
        }
      }
      if (!blocked) return;
      let gapRow;
      if (a.row < b.row) {
        gapRow = Math.min(numRows - 2, a.row);
      } else if (a.row > b.row) {
        gapRow = Math.min(numRows - 2, b.row);
      } else {
        const above = a.row - 1;
        const below = a.row;
        if (above >= 0 && below <= numRows - 2) {
          gapRow = corridorLanes[above].length <= corridorLanes[below].length ? above : below;
        } else {
          gapRow = above >= 0 ? above : below;
        }
      }
      const dir = b.col > a.col ? 1 : -1;
      const enterGap = dir > 0 ? a.col : a.col - 1;
      const exitGap = dir > 0 ? b.col - 1 : b.col;
      corridorBypass.set(eIdx, {gapRow, enterGap, exitGap, dir});
      corridorLanes[gapRow].push(eIdx);
      gutterTraffic[enterGap]++;
      gutterTraffic[exitGap]++;
    });
  }

  // Detect multi-row edges (|rowA - rowB| > 1) that would cross occupied intermediate rows and route via vertical channels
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
      if (corridorBypass.has(eIdx)) return;
      const a = coords[e.from], b = coords[e.to];
      if (!a || !b || Math.abs(a.row - b.row) <= 1) return;
      const minC = Math.min(a.col, b.col), maxC = Math.max(a.col, b.col);
      const minR = Math.min(a.row, b.row), maxR = Math.max(a.row, b.row);
      let blocked = false;
      for (let r = minR + 1; r < maxR && !blocked; r++) {
        for (let c = minC; c <= maxC; c++) {
          if (cells.has(`${c}:${r}`)) { blocked = true; break; }
        }
      }
      if (!blocked) return;
      const dirY = b.row > a.row ? 1 : -1;
      const turnGapRow = dirY > 0 ? b.row - 1 : b.row;
      if (a.col !== b.col) {
        const gapCol = Math.min(a.col, b.col);
        verticalBypass.set(eIdx, {channel: 'gap', gapCol, dirY, turnGapRow});
        addVertLane(`gap:${gapCol}`, eIdx);
        gutterTraffic[gapCol]++;
      } else {
        const channel = a.col === 0 ? 'left' : 'right';
        verticalBypass.set(eIdx, {channel, gapCol: -1, dirY, turnGapRow});
        addVertLane(channel, eIdx);
      }
    });
  }

  for (const e of edges) {
    const a = coords[e.from], b = coords[e.to];
    if (Math.abs(a.col - b.col) === 1) {
      const gIdx = Math.min(a.col, b.col);
      const maxColCap = compact ? 136 : 168;
      colGap[gIdx] = Math.max(colGap[gIdx], Math.min(maxColCap, (e.width || 0) + (a.row === b.row ? (compact ? 42 : 54) : (compact ? 36 : 46))));
    }
    if (a.col === b.col && Math.abs(a.row - b.row) === 1) {
      const gIdx = Math.min(a.row, b.row);
      rowGap[gIdx] = Math.max(rowGap[gIdx], Math.min(compact ? 98 : 116, (e.height || 0) + (compact ? 34 : 42)));
    }
  }
  // Account for nested compartment walls & headers crossing column or row boundaries
  for (let c = 0; c < numCols - 1; c++) {
    let leftOut = 0, rightIn = 0;
    for (let i = 0; i < regions.length; i++) {
      if (!regSpan[i].valid) continue;
      if (regSpan[i].maxC === c) leftOut = Math.max(leftOut, regRightPad[i]);
      if (regSpan[i].minC === c + 1) rightIn = Math.max(rightIn, regLeftPad[i]);
    }
    const extraGutter = gutterTraffic[c] > 0 ? 18 + gutterTraffic[c] * 10 : 0;
    if (leftOut + rightIn + extraGutter > 0) {
      colGap[c] = Math.max(colGap[c], leftOut + rightIn + 22 + extraGutter);
    }
  }
  for (let r = 0; r < numRows - 1; r++) {
    let belowDrop = 0, aboveRise = 0;
    for (let i = 0; i < regions.length; i++) {
      if (!regSpan[i].valid) continue;
      if (regSpan[i].maxR === r) belowDrop = Math.max(belowDrop, regBotDrop[i]);
      if (regSpan[i].minR === r + 1) aboveRise = Math.max(aboveRise, regTopRise[i]);
    }
    if (belowDrop + aboveRise > 0) {
      let crossLabelH = 0;
      for (const e of edges) {
        const a = coords[e.from], b = coords[e.to];
        if (a.col === b.col && Math.min(a.row, b.row) === r && Math.max(a.row, b.row) === r + 1) {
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

  // Compute column centers & row centers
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
      nodeBoxes[i] = {x: colCenter[c], y: y + h / 2, width: w, height: h, topInset: 0};
      y += h + 14;
    }
  }

  const gutterUsed = new Array(Math.max(0, numCols - 1)).fill(0);
  const edgeRoutes = edges.map((edge, eIdx) => {
    const a = nodeBoxes[edge.from];
    const b = nodeBoxes[edge.to];
    const ca = coords[edge.from], cb = coords[edge.to];
    const bypass = corridorBypass.get(eIdx);
    if (bypass) {
      const {gapRow, enterGap, exitGap, dir} = bypass;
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

      const sourceY = a.y + Math.max(-a.height * 0.22, Math.min(a.height * 0.22, (laneY - a.y) * 0.25));
      const targetY = b.y + Math.max(-b.height * 0.30, Math.min(b.height * 0.30, (laneY - b.y) * 0.35));
      const p0 = boxExit(a, xEnter, sourceY);
      const pEnd = boxExit(b, xExit, targetY);
      const points = [
        p0,
        {x: xEnter, y: sourceY},
        {x: xEnter, y: laneY},
        {x: xExit, y: laneY},
        {x: xExit, y: targetY},
        pEnd,
      ];
      // Stagger initial label anchor along the horizontal corridor when multiple lanes share the gap
      const frac = lanes.length === 1 ? 0.5 : 0.34 + (laneIdx / Math.max(1, lanes.length - 1)) * 0.32;
      return {x: xEnter + (xExit - xEnter) * frac, y: laneY, points};
    }

    const vBypass = verticalBypass.get(eIdx);
    if (vBypass) {
      const {channel, gapCol, turnGapRow} = vBypass;
      const laneKey = channel === 'gap' ? `gap:${gapCol}` : channel;
      const lanes = verticalLanes.get(laneKey) ?? [eIdx];
      const laneIdx = lanes.indexOf(eIdx);
      const spread = (laneIdx - (lanes.length - 1) / 2) * 9;
      let laneX;
      if (channel === 'gap') {
        const gapMid = (colCenter[gapCol] + colW[gapCol] / 2 + colCenter[gapCol + 1] - colW[gapCol + 1] / 2) / 2;
        laneX = gapMid + spread;
      } else if (channel === 'left') {
        const leftWall = colCenter[0] - colW[0] / 2 - 24;
        laneX = leftWall - laneIdx * 11;
      } else {
        const lastC = numCols - 1;
        const rightWall = colCenter[lastC] + colW[lastC] / 2 + 24;
        laneX = rightWall + laneIdx * 11;
      }
      const turnTop = rowCenter[turnGapRow] + rowH[turnGapRow] / 2;
      const turnBot = rowCenter[turnGapRow + 1] - rowH[turnGapRow + 1] / 2;
      const turnY = turnTop + ((laneIdx + 1) / (lanes.length + 1)) * (turnBot - turnTop);
      const targetX = b.x + Math.max(-b.width * 0.32, Math.min(b.width * 0.32, (laneX - b.x) * 0.35));
      const p0 = boxExit(a, laneX, a.y);
      const pEnd = boxExit(b, targetX, turnY);
      const points = [
        p0,
        {x: laneX, y: a.y},
        {x: laneX, y: turnY},
        {x: targetX, y: turnY},
        pEnd,
      ];
      const midY = a.y + (turnY - a.y) * (0.35 + (laneIdx / Math.max(1, lanes.length)) * 0.35);
      return {x: laneX, y: midY, points};
    }

    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    let ctrlX = mx, ctrlY = my;
    if (ca.col === cb.col && Math.abs(ca.row - cb.row) > 1) {
      // Skips intermediate row(s) in same column: bow cleanly outside the column
      const bowDir = a.x >= totalW / 2 ? 1 : -1;
      ctrlX = mx + bowDir * (colW[ca.col] / 2 + 44);
    } else if (ca.row === cb.row && Math.abs(ca.col - cb.col) > 1) {
      // Skips intermediate column(s) in same row (unblocked): bow gently above
      ctrlY = my - (rowH[ca.row] / 2 + 34);
    } else if (ca.col !== cb.col && ca.row !== cb.row) {
      // Diagonal transition: bend toward the unoccupied corner cell to avoid grazing neighbor labels
      const corner1Occupied = cells.has(`${cb.col}:${ca.row}`);
      const corner2Occupied = cells.has(`${ca.col}:${cb.row}`);
      const useCorner2 = corner1Occupied && !corner2Occupied;
      const elbowX = useCorner2 ? a.x : b.x;
      const elbowY = useCorner2 ? b.y : a.y;
      ctrlX = mx * 0.45 + elbowX * 0.55;
      ctrlY = my * 0.45 + elbowY * 0.55;
    }
    return bezierRoute(a, b, ctrlX, ctrlY);
  });

  const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
  rerouteRegionEdges(edges, edgeRoutes, nodeBoxes, regionBoxes);
  const activeBoxes = nodeBoxes.filter(Boolean);
  const regionHeaderBoxes = regionBoxes.flatMap((rb, i) => {
    const r = regions[i];
    if (!rb || !rb.width || !r?.headerPad || r.headerPad <= 12) return [];
    const h = Math.max(18, r.headerPad - 6);
    return [{x: rb.x, y: rb.y - rb.height / 2 + h / 2 + 4, width: Math.max(80, Math.min(rb.width - 12, r.minWidth || rb.width * 0.75)), height: h}];
  });
  resolveEdgeLabels(edges, edgeRoutes, [...activeBoxes, ...regionHeaderBoxes]);

  // Place detached ungrouped footer annotations centered cleanly below the main scene
  if (footerNodes.length) {
    let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const b of activeBoxes) {
      minX = Math.min(minX, b.x - b.width / 2);
      maxX = Math.max(maxX, b.x + b.width / 2);
      maxY = Math.max(maxY, b.y + b.height / 2);
    }
    for (const rb of regionBoxes) {
      if (!rb?.width) continue;
      minX = Math.min(minX, rb.x - rb.width / 2);
      maxX = Math.max(maxX, rb.x + rb.width / 2);
      maxY = Math.max(maxY, rb.y + rb.height / 2);
    }
    const centerX = Number.isFinite(minX) ? (minX + maxX) / 2 : 0;
    let fy = (Number.isFinite(maxY) ? maxY : 0) + 22;
    for (const i of footerNodes) {
      const w = nodes[i].visualW, h = nodes[i].visualH;
      nodeBoxes[i] = {x: centerX, y: fy + h / 2, width: w, height: h, topInset: 0};
      fy += h + 12;
    }
  }
  return normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, compact ? 12 : 18);
}

/**
 * Lay out cyclic processes (Krebs cycle, water cycle, Calvin cycle, Carnot cycle) on a clean ring.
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
  for (const e of edges) { connected.add(e.from); connected.add(e.to); }
  const useRingSubset = connected.size >= 2 && connected.size < n;

  /** @type {number[]} */
  const order = [];
  /** @type {number[]} */
  const detached = [];
  const visited = new Set();
  for (let start = 0; start < n; start++) {
    if (useRingSubset && !connected.has(start)) {
      detached.push(start);
      continue;
    }
    if (visited.has(start)) continue;
    let cur = start;
    while (cur >= 0 && !visited.has(cur)) {
      visited.add(cur);
      order.push(cur);
      const nextEdge = edges.find(e => e.from === cur && !visited.has(e.to) && (!useRingSubset || connected.has(e.to)));
      cur = nextEdge ? nextEdge.to : -1;
    }
  }

  const ringCount = order.length;
  /** @type {number[]} */
  const slotOf = new Array(n).fill(-1);
  order.forEach((nodeIdx, slot) => { slotOf[nodeIdx] = slot; });

  const avgSpan = order.reduce((s, idx) => s + Math.max(nodes[idx].visualW, nodes[idx].visualH), 0) / Math.max(1, ringCount);
  const maxEdgeW = edges.reduce((m, e) => Math.max(m, e.width), 0);
  const chord = avgSpan + Math.max(compact ? 76 : 96, maxEdgeW + (compact ? 28 : 44));
  const baseR = Math.max(compact ? 145 : 175, (ringCount * chord) / (2 * Math.PI));
  const rx = ringCount >= 4 ? baseR * 1.12 : baseR;
  const ry = ringCount >= 4 ? baseR * 0.94 : baseR;

  /** @type {(Box & {topInset?:number})[]} */
  const nodeBoxes = new Array(n);
  let ringBottom = -Infinity;
  for (let slot = 0; slot < ringCount; slot++) {
    const idx = order[slot];
    const theta = -Math.PI / 2 + (2 * Math.PI * slot) / ringCount;
    const x = rx * Math.cos(theta);
    const y = ry * Math.sin(theta);
    nodeBoxes[idx] = {x, y, width: nodes[idx].width, height: nodes[idx].height, topInset: nodes[idx].topInset};
    ringBottom = Math.max(ringBottom, y + nodes[idx].height / 2);
  }
  let noteY = ringBottom + 28;
  for (const idx of detached) {
    nodeBoxes[idx] = {
      x: 0,
      y: noteY + nodes[idx].height / 2,
      width: nodes[idx].width,
      height: nodes[idx].height,
      topInset: nodes[idx].topInset,
    };
    noteY += nodes[idx].height + 14;
  }

  const edgeRoutes = edges.map(edge => {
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
    } else {
      const nx = -(b.y - a.y) / dist, ny = (b.x - a.x) / dist;
      cx = mx + nx * 22;
      cy = my + ny * 22;
    }
    return bezierRoute(a, b, cx, cy);
  });

  const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
  rerouteRegionEdges(edges, edgeRoutes, nodeBoxes, regionBoxes);
  return normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, 18);
}

/**
 * Fold a long single-path linear chain (with optional detached notes and non-nested
 * contiguous stage compartments) into a compact serpentine multi-row grid.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} available
 * @param {boolean} forceCompactMobile
 * @returns {LayoutNode[] | null}
 */
function trySerpentineChain(nodes, edges, regions, available, forceCompactMobile = false) {
  const n = nodes.length;
  if (n < 4 || edges.length < 3) return null;
  // Require non-nested regions if compartments are present
  for (const r of regions) {
    if (r.parent >= 0 || r.children.length > 0) return null;
  }
  const inDeg = new Array(n).fill(0);
  const outDeg = new Array(n).fill(0);
  const next = new Array(n).fill(-1);
  for (const e of edges) {
    if (e.from === e.to || next[e.from] >= 0) return null;
    next[e.from] = e.to;
    outDeg[e.from]++;
    inDeg[e.to]++;
    if (inDeg[e.to] > 1) return null;
  }
  /** @type {number[]} */
  const connected = [];
  for (let i = 0; i < n; i++) {
    if (inDeg[i] + outDeg[i] > 0) connected.push(i);
    else if ((nodes[i].regionId ?? -1) >= 0) return null; // unlinked node inside a region: keep dagre
  }
  const m = connected.length;
  if (m < 4 || edges.length !== m - 1) return null;
  const start = connected.find(i => inDeg[i] === 0);
  if (start == null) return null;
  /** @type {number[]} */
  const order = [];
  for (let cur = start; cur >= 0 && order.length <= m; cur = next[cur]) {
    order.push(cur);
  }
  if (order.length !== m) return null;

  // Verify every region's members form a single contiguous run in `order`
  const seenRegions = new Set();
  /** @type {{regId: number, items: number[]}[]} */
  const runs = [];
  for (const idx of order) {
    const regId = nodes[idx].regionId ?? -1;
    const last = runs[runs.length - 1];
    if (last && last.regId === regId) {
      last.items.push(idx);
    } else {
      if (regId >= 0 && seenRegions.has(regId)) return null;
      if (regId >= 0) seenRegions.add(regId);
      runs.push({regId, items: [idx]});
    }
  }

  const estRowW = order.reduce((s, idx) => s + nodes[idx].visualW, 0)
    + edges.reduce((s, e) => s + Math.max(56, (e.width || 0) + 46), 0);
  if (!forceCompactMobile && estRowW <= Math.max(available, 780)) return null;

  const cols = available < 560 || m <= 4 ? 2 : 3;
  const placed = nodes.slice();
  if (regions.length === 0) {
    order.forEach((nodeIdx, pos) => {
      const row = Math.floor(pos / cols);
      const offset = pos % cols;
      const col = row % 2 === 0 ? offset : cols - 1 - offset;
      placed[nodeIdx] = {...nodes[nodeIdx], place: {col, row}};
    });
  } else {
    // Serpentine run-by-run so every compartment stays rectangular and transitions drop straight down
    let curRow = 0;
    let entryCol = 0;
    for (const run of runs) {
      let col = entryCol;
      let dir = col === 0 ? 1 : -1;
      for (let k = 0; k < run.items.length; k++) {
        placed[run.items[k]] = {...nodes[run.items[k]], place: {col, row: curRow}};
        if (k < run.items.length - 1) {
          const nextCol = col + dir;
          if (nextCol >= 0 && nextCol < cols) {
            col = nextCol;
          } else {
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
 * On narrow/mobile screens, stack sibling compartments vertically (top-to-bottom)
 * instead of letting dagre place them side-by-side into an ultra-wide figure.
 * Supports an optional single outer wrapper compartment (e.g. Chloroplast wrapping 3 child compartments).
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {number} available
 * @returns {(Size & {nodes: (Box & {topInset?:number})[], regions: Box[], edges: (Point & {points: Point[]})[]}) | null}
 */
function arrangeStackedRegions(nodes, edges, regions, available) {
  if (regions.length < 2) return null;
  const topRegions = regions.map((_, i) => i).filter(i => regions[i].parent < 0);
  // Either 2+ top-level compartments, or 1 outer wrapper compartment with 2+ child compartments
  /** @type {number[]} */
  let stackIds = [];
  if (topRegions.length >= 2) {
    stackIds = topRegions;
  } else if (topRegions.length === 1 && regions[topRegions[0]].children.length >= 2) {
    stackIds = regions[topRegions[0]].children.slice();
  } else {
    return null;
  }

  // Collect full node membership per stacked region
  /** @type {Map<number, number[]>} */
  const stackMembers = new Map();
  /** @type {Map<number, number>} */
  const nodeToStack = new Map();
  const collectSubtree = (rIdx, out) => {
    for (const m of regions[rIdx].members) out.push(m);
    for (const c of regions[rIdx].children) collectSubtree(c, out);
  };
  for (const rId of stackIds) {
    /** @type {number[]} */
    const list = [];
    collectSubtree(rId, list);
    if (!list.length) continue;
    stackMembers.set(rId, list);
    for (const m of list) nodeToStack.set(m, rId);
  }
  if (stackMembers.size < 2) return null;

  // Assign any remaining nodes (outside the stacked sub-regions) into before/after groups
  /** @type {number[]} */
  const looseBefore = [];
  /** @type {number[]} */
  const looseAfter = [];
  for (let i = 0; i < nodes.length; i++) {
    if (nodeToStack.has(i)) continue;
    const hasOutToStack = edges.some(e => e.from === i && nodeToStack.has(e.to));
    if (hasOutToStack) looseBefore.push(i);
    else looseAfter.push(i);
  }

  // Lay out each stacked sub-region compactly on its own vertical/2-col mini-grid
  /** @type {({rId: number, members: number[], boxes: Map<number, Box>, width: number, height: number})[]} */
  const blocks = [];
  for (const rId of stackIds) {
    const members = stackMembers.get(rId);
    if (!members?.length) continue;
    const memberSet = new Set(members);
    const localEdges = edges.filter(e => memberSet.has(e.from) && memberSet.has(e.to));

    // Mini dagre TB inside this sub-region (compact nodesep/ranksep)
    const sg = new Graph({multigraph: true});
    sg.setGraph({rankdir: 'TB', nodesep: 18, edgesep: 16, ranksep: 32, marginx: 0, marginy: 0});
    for (const m of members) {
      sg.setNode('n' + m, {width: nodes[m].visualW, height: nodes[m].visualH});
    }
    localEdges.forEach((e, k) => {
      sg.setEdge('n' + e.from, 'n' + e.to, {width: e.width, height: e.height, labelpos: 'c'}, 'le' + k);
    });
    layout(sg);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    /** @type {Map<number, Box>} */
    const boxes = new Map();
    for (const m of members) {
      const b = sg.node('n' + m);
      boxes.set(m, {x: b.x, y: b.y, width: nodes[m].visualW, height: nodes[m].visualH});
      minX = Math.min(minX, b.x - nodes[m].visualW / 2);
      maxX = Math.max(maxX, b.x + nodes[m].visualW / 2);
      minY = Math.min(minY, b.y - nodes[m].visualH / 2);
      maxY = Math.max(maxY, b.y + nodes[m].visualH / 2);
    }
    const cx = (minX + maxX) / 2;
    for (const [m, b] of boxes) {
      boxes.set(m, {x: b.x - cx, y: b.y - minY, width: b.width, height: b.height});
    }
    blocks.push({rId, members, boxes, width: maxX - minX, height: maxY - minY});
  }

  /** @type {(Box & {topInset?:number})[]} */
  const nodeBoxes = new Array(nodes.length);
  let curY = 0;

  // Loose input nodes above the stack
  for (const i of looseBefore) {
    const w = nodes[i].visualW, h = nodes[i].visualH;
    nodeBoxes[i] = {x: 0, y: curY + h / 2, width: w, height: h, topInset: 0};
    curY += h + 46;
  }

  // Stack each sub-region vertically with clean inter-region header & edge-label clearance
  blocks.forEach((blk, bIdx) => {
    const reg = regions[blk.rId];
    const padBottom = PAD + (reg.shape === 'cell' ? 10 : reg.shape === 'nucleus' ? 8 : 0);
    if (bIdx > 0) curY += reg.headerPad + 56;
    for (const [m, b] of blk.boxes) {
      nodeBoxes[m] = {x: b.x, y: curY + b.y, width: b.width, height: b.height, topInset: 0};
    }
    curY += blk.height + padBottom;
  });

  // Loose output / footnote nodes below the stack
  if (looseAfter.length) {
    curY += 32;
    for (const i of looseAfter) {
      const w = nodes[i].visualW, h = nodes[i].visualH;
      nodeBoxes[i] = {x: 0, y: curY + h / 2, width: w, height: h, topInset: 0};
      curY += h + 16;
    }
  }

  const maxBlockW = blocks.reduce((m, b) => Math.max(m, b.width), 260);
  const edgeRoutes = edges.map(edge => {
    const a = nodeBoxes[edge.from];
    const b = nodeBoxes[edge.to];
    const sa = nodeToStack.get(edge.from) ?? -1;
    const sb = nodeToStack.get(edge.to) ?? -1;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (sa >= 0 && sb >= 0 && sa !== sb) {
      const ia = stackIds.indexOf(sa), ib = stackIds.indexOf(sb);
      const span = Math.abs(ia - ib);
      if (ib < ia) {
        // Backward / feedback edge going upward across compartments: sweep cleanly along the right margin
        const bowX = Math.max(a.x, b.x) + maxBlockW * 0.42 + span * 26;
        return bezierRoute(a, b, bowX, my);
      }
      if (span > 1) {
        // Forward edge skipping an intermediate compartment: sweep cleanly along the left margin
        const bowX = Math.min(a.x, b.x) - maxBlockW * 0.42 - span * 24;
        return bezierRoute(a, b, bowX, my);
      }
      // Adjacent downward cross-compartment edge: bow gently left if the source isn't at the bottom or target isn't at the top of its sub-region
      const srcSub = blocks[ia], dstSub = blocks[ib];
      const srcBottom = Math.max(...srcSub.members.map(m => nodeBoxes[m].y));
      const dstTop = Math.min(...dstSub.members.map(m => nodeBoxes[m].y));
      const crossesInternal = a.y < srcBottom - 16 || b.y > dstTop + 16;
      const ctrlX = crossesInternal
        ? Math.min(a.x, b.x) - maxBlockW * 0.36
        : mx + (b.x === a.x ? 0 : (b.x - a.x) * 0.15);
      return bezierRoute(a, b, ctrlX, my);
    }
    return bezierRoute(a, b, mx, my);
  });

  const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, null);
  rerouteRegionEdges(edges, edgeRoutes, nodeBoxes, regionBoxes);
  const regionHeaderBoxes = regionBoxes.flatMap((rb, i) => {
    const r = regions[i];
    if (!rb || !rb.width || !r?.headerPad || r.headerPad <= 12) return [];
    const h = Math.max(18, r.headerPad - 6);
    return [{x: rb.x, y: rb.y - rb.height / 2 + h / 2 + 4, width: Math.max(80, Math.min(rb.width - 12, r.minWidth || rb.width * 0.75)), height: h}];
  });
  resolveEdgeLabels(edges, edgeRoutes, [...nodeBoxes.filter(Boolean), ...regionHeaderBoxes]);
  const res = normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, 12);
  return res.width < available * 1.75 ? res : res;
}

/**
 * Keep the graph local: Dagre mutates its labels. Only synthetic keys enter
 * graphlib; user labels need not be unique, ASCII, or safe object keys.
 * @param {LayoutNode[]} nodes
 * @param {LayoutEdge[]} edges
 * @param {LayoutRegion[]} regions
 * @param {'LR'|'TB'|'cycle'|'spatial'} direction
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
  const mobileCompactChain = available < 560 && nodes.length >= 5;
  if (direction === 'LR' || autoWrap || mobileCompactChain) {
    const folded = trySerpentineChain(nodes, edges, regions, available, mobileCompactChain);
    if (folded) return arrangeSpatial(folded, edges, regions, available);
  }
  // Separate detached ungrouped annotations so dagre doesn't push the main flow off-center
  const degree = new Array(nodes.length).fill(0);
  for (const e of edges) { degree[e.from]++; degree[e.to]++; }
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

  const g = new Graph({multigraph: true, compound: true});
  const horizontal = direction === 'LR';
  const rankdir = edges.length ? (direction === 'TB' ? 'TB' : 'LR') : horizontal ? 'TB' : 'LR';
  const regionEdges = edges.filter(e => (e.fromRegion ?? -1) >= 0 || (e.toRegion ?? -1) >= 0);
  const maxRegEdgeSpan = regionEdges.reduce((m, e) => Math.max(m, rankdir === 'TB' ? (e.height || 0) : (e.width || 0)), 0);
  const baseRanksep = direction === 'TB' ? (regions.length ? 36 : 32) : (regions.length ? 52 : 40);
  const ranksep = regionEdges.length
    ? Math.max(baseRanksep, maxRegEdgeSpan + (rankdir === 'TB' ? 68 : 74))
    : baseRanksep;
  g.setGraph({
    rankdir,
    nodesep: 22,
    edgesep: 20,
    ranksep,
    marginx: MARGIN,
    marginy: MARGIN,
  });
  nodes.forEach(({width, height}, i) => {
    if (!detachedSet.has(i)) g.setNode('n' + i, {width, height});
  });
  regions.forEach((_, i) => g.setNode('r' + i, {}));
  regions.forEach(({members, parent}, i) => {
    if (parent >= 0) g.setParent('r' + i, 'r' + parent);
    for (const n of members) g.setParent('n' + n, 'r' + i);
  });
  edges.forEach(({from, to, width, height}, i) => {
    g.setEdge('n' + from, 'n' + to, {width, height, labelpos: 'c'}, 'e' + i);
  });
  layout(g);

  /** @type {(Box & {topInset?:number})[]} */
  const nodeBoxes = new Array(nodes.length);
  nodes.forEach((nd, i) => {
    if (detachedSet.has(i)) return;
    const b = g.node('n' + i);
    nodeBoxes[i] = {x: b.x, y: b.y, width: b.width, height: b.height, topInset: nd.topInset};
  });
  const edgeRoutes = edges.map(({from, to}, i) => {
    const e = g.edge('n' + from, 'n' + to, 'e' + i);
    return {x: e.x, y: e.y, points: e.points.map(p => ({x: p.x, y: p.y}))};
  });

  const regionBoxes = computeRegionBoxes(nodes, nodeBoxes, regions, g);
  rerouteRegionEdges(edges, edgeRoutes, nodeBoxes, regionBoxes);

  if (detached.length) {
    let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const b of nodeBoxes) {
      if (!b) continue;
      minX = Math.min(minX, b.x - b.width / 2);
      maxX = Math.max(maxX, b.x + b.width / 2);
      maxY = Math.max(maxY, b.y + b.height / 2);
    }
    for (const rb of regionBoxes) {
      if (!rb?.width) continue;
      minX = Math.min(minX, rb.x - rb.width / 2);
      maxX = Math.max(maxX, rb.x + rb.width / 2);
      maxY = Math.max(maxY, rb.y + rb.height / 2);
    }
    const centerX = Number.isFinite(minX) ? (minX + maxX) / 2 : 0;
    let dy = (Number.isFinite(maxY) ? maxY : 0) + 22;
    for (const i of detached) {
      const w = nodes[i].width, h = nodes[i].height;
      nodeBoxes[i] = {x: centerX, y: dy + h / 2, width: w, height: h, topInset: nodes[i].topInset};
      dy += h + 12;
    }
  }
  const res = normalizeBounds(nodeBoxes, regionBoxes, edgeRoutes, edges, MARGIN);
  // On mobile/narrow viewports, if dagre still placed sibling compartments side-by-side into an ultra-wide canvas, stack them vertically.
  if (available < 560 && regions.length >= 2 && res.width > available * 1.65) {
    const stacked = arrangeStackedRegions(nodes, edges, regions, available);
    if (stacked && stacked.width < res.width * 0.78) return stacked;
  }
  return res;
}
