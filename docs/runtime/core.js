import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo, useRef } from 'react';
import { z } from 'zod/v4';
import { Annotation, compartmentProps, connectorProps, directiveSpecs, legendProps, placeProps, } from './parts.js';
import { Figure } from './Figure.js';
import { position, scene } from './scene.js';
import { depict } from './depiction.js';
export { Annotation, coercePartProps, compartmentProps, connectorProps, defineFigurePart, directiveSpecs, fallbackGlyph, glyph, legendProps, placeProps, resolveToneHex, svgImage, symbol, themePalettes, toneColors, } from './parts.js';
export { Figure } from './Figure.js';
export { serializeFigureSvg, exportFigureSvg, exportFigurePng } from './export.js';
export { renderFigureToSvg, renderFigureToSvgSync } from './ssr.js';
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
};
const DOMAIN_KEYWORDS = {
    biology: [
        'virus', 'virion', 'retrovirus', 'hiv', 'coronavirus', 'phage', 'baltimore', 'bacteria', 'bacterium',
        'cell', 'mitosis', 'meiosis', 'cytokinesis', 'organelle', 'mitochondri', 'chloroplast', 'ribosome',
        'nucleus', 'membrane', 'dna', 'rna', 'mrna', 'crispr', 'cas9', 'gene', 'exon', 'intron', 'protein',
        'antibody', 'enzyme', 'transcription', 'translation', 'replication', 'phylogen', 'ecosystem', 'trophic',
        ' photosynthesis', 'krebs', 'citric', 'glycolysis', 'metabolism',
        '病毒', '逆转录', '细菌', '细胞', '有丝分裂', '减数分裂', '细胞器', '线粒体', '叶绿体', '核糖体',
        '细胞核', '细胞膜', '基因', '转录', '翻译', '复制', '蛋白质', '抗体', '酶', '光合作用', '呼吸作用', '进化树', '食物链', '生态',
    ],
    medicine: [
        'drug', 'vaccine', 'lnp', 'nanoparticle', 'ecg', 'ekg', 'eeg', 'spirometry', 'dose-response', 'ec50', 'ic50',
        'mri', 'xray', 'x-ray', 'pcr', 'elisa', 'western blot', 'gel electrophoresis', 'synapse', 'neuron',
        'alveolus', 'nephron', 'kidney', 'vessel', 'artery', 'clinical', 'pharmacology', 'pathology', 'therapy',
        '药物', '疫苗', '脂质纳米粒', '心电图', '脑电图', '量效曲线', '核磁', '电泳', '突触', '肺泡', '肾单位', '血管', '临床', '药理', '诊断',
    ],
    chemistry: [
        'smiles', 'molecule', 'synthesis', 'organic', 'aspirin', 'phenol', 'ester', 'acid', 'base', 'formula',
        'atom', 'bohr', 'orbital', 'hybridization', 'sp3', 'covalent', 'ionic', 'hydrogen bond', 'enthalpy',
        'activation energy', 'cataly', 'galvanic', 'electrolytic', 'redox', 'titration', 'beaker', 'flask',
        'krebs', 'citric', 'tca', 'calvin', 'reaction',
        '化学', '分子', '结构式', '键线式', '合成', '阿司匹林', '苯酚', '水杨酸', '酯化', '酸碱', '原子', '轨道',
        '杂化', '共价键', '离子键', '氢键', '活化能', '反应热', '催化', '原电池', '电解池', '氧化还原', '滴定', '三羧酸', '柠檬酸',
    ],
    materials: [
        'crystal', 'lattice', 'bcc', 'fcc', 'hcp', 'unit cell', 'graphene', 'nanotube', 'polymer', 'band gap',
        'band structure', 'semiconductor', 'pn junction', 'p-n', 'phase diagram', 'stress-strain', 'carnot', 'thermodynamic',
        '晶格', '晶体', '晶胞', '石墨烯', '纳米管', '高分子', '聚合物', '能带', '禁带', '半导体', 'pn结', '相图', '应力应变', '热机', '卡诺',
    ],
    physics: [
        'lens', 'convex', 'concave', 'mirror', 'optics', 'refraction', 'prism', 'dispersion', 'force', 'free-body',
        'newton', 'pendulum', 'spring', 'pulley', 'incline', 'momentum', 'electric field', 'magnetic field',
        'solenoid', 'dipole', 'electromagnetic', 'standing wave', 'energy level', 'photon', 'boson', 'quark',
        '物理', '透镜', '凸透镜', '凹透镜', '折射', '色散', '棱镜', '受力分析', '牛顿', '单摆', '弹簧', '斜面', '滑轮', '电场', '磁场', '电磁波', '驻波', '能级', '光子',
    ],
    mathematics: [
        'vector', 'polygon', 'triangle', 'geometry', 'coordinate', 'cartesian', 'function', 'curve', 'parabola',
        'gaussian', 'normal distribution', 'poisson', 'venn', 'set theory', 'matrix', 'eigen', 'number line',
        'boxplot', 'volcano plot', 'kaplan-meier', 'survival', 'regression', 'scatter', 'calculus', 'statistics',
        '数学', '向量', '多边形', '几何', '坐标系', '函数图像', '正态分布', '泊松', '韦恩图', '集合', '矩阵', '数轴', '箱线图', '火山图', '生存曲线', '散点图', '统计',
    ],
    computing: [
        'transformer', 'attention', 'self-attention', 'encoder', 'decoder', 'embedding', 'tensor', 'neural',
        'cnn', 'convolution', 'pooling', 'softmax', 'moe', 'rnn', 'lstm', 'llm', 'linked list', 'binary tree',
        'hash table', 'stack', 'queue', 'cpu', 'gpu', 'database', 'cache', 'microservice', 'encryption', 'blockchain', 'roc', 'loss',
        '注意力', '编码器', '解码器', '词嵌入', '张量', '神经网络', '卷积', '池化', '大模型', '深度学习', '链表', '二叉树', '哈希表', '数据库', '缓存', '服务器', '架构', '加密',
    ],
    electronics: [
        'circuit', 'resistor', 'capacitor', 'inductor', 'rlc', 'diode', 'led', 'zener', 'transistor', 'mosfet',
        'bjt', 'npn', 'pnp', 'logic gate', 'nand', 'xor', 'op-amp', 'opamp', 'amplifier', 'oscilloscope', 'pwm', 'voltage', 'current',
        '电路', '电阻', '电容', '电感', '二极管', '发光二极管', '三极管', '晶体管', '场效应管', '逻辑门', '运放', '运算放大器', '示波器', '电源', '波形',
    ],
    astronomy: [
        'star', 'stellar', 'red giant', 'white dwarf', 'neutron star', 'pulsar', 'black hole', 'supernova',
        'planet', 'exoplanet', 'kepler', 'orbit', 'galaxy', 'nebula', 'eclipse', 'lunar', 'solar system',
        'redshift', 'gravitational lens', 'spacetime', 'relativity', 'satellite', 'telescope', 'rover',
        '天文', '恒星', '红巨星', '白矮星', '中子星', '黑洞', '超新星', '行星', '轨道', '开普勒', '星系', '星云', '日食', '月食', '红移', '引力透镜', '时空', '卫星', '望远镜',
    ],
    earth: [
        'earth', 'mantle', 'crust', 'atmosphere', 'stratosphere', 'troposphere', 'ocean zone', 'soil',
        'tectonic', 'subduction', 'volcano', 'fault', 'earthquake', 'seismic', 'weather', 'cyclone', 'front',
        'greenhouse effect', 'climate', 'glacier', 'water cycle', 'geology', 'strata',
        '地球', '地幔', '地壳', '大气层', '平流层', '对流层', '板块', '俯冲', '火山', '断层', '地震', '气旋', '锋面', '温室效应', '气候', '冰川', '水循环', '地质', '地层',
    ],
    quantum: [
        'qubit', 'quantum gate', 'quantum circuit', 'teleportation', 'bell state', 'epr', 'entangle', 'hadamard',
        'cnot', 'bloch', 'superposition', 'feynman', 'qed', 'beta decay', 'compton', 'annihilation',
        '量子比特', '量子门', '量子线路', '量子隐形传态', '纠缠', '贝尔态', '阿达马', 'bloch球', '布洛赫', '叠加态', '费曼图', '湮灭', '康普顿',
    ],
    engineering: [
        'pid', 'control system', 'feedback loop', 'transfer function', 'bode', 'step response', 'fft',
        'lowpass', 'bandpass', 'filter', 'qam', 'constellation', 'antenna', 'rf', 'gear', 'piston', 'valve',
        'pump', 'heat exchanger', 'turbine', 'wind turbine', 'nuclear power', 'hydroelectric', 'power grid',
        '控制工程', '闭环', '传递函数', '波德图', '阶跃响应', '傅里叶', '滤波器', '星座图', '天线', '齿轮', '活塞', '阀门', '换热器', '透平', '涡轮', '风电', '核电', '电网',
    ],
};
/**
 * Deterministically match a natural-language user prompt (English or Chinese) to the 1–3
 * most relevant STEM domains so callers only pay ~1.2k–2.4k prompt tokens instead of all 12 domains.
 */
export function matchDomains(query, options = {}) {
    const maxDomains = Math.max(1, Math.min(12, options.maxDomains ?? 2));
    const text = (query ?? '').toLowerCase();
    const scores = [];
    for (const domain of Object.keys(domainCatalog)) {
        let score = 0;
        if (text.includes(domain))
            score += 3;
        for (const kw of DOMAIN_KEYWORDS[domain]) {
            if (text.includes(kw.trim().toLowerCase())) {
                score += kw.length >= 4 ? 2 : 1.2;
            }
        }
        if (score > 0)
            scores.push({ domain, score });
    }
    scores.sort((a, b) => b.score - a.score);
    if (!scores.length) {
        return [...(options.fallback ?? ['biology', 'computing'])].slice(0, maxDomains);
    }
    const topScore = scores[0].score;
    return scores
        .filter((entry, idx) => idx === 0 || entry.score >= topScore * 0.35)
        .slice(0, maxDomains)
        .map(entry => entry.domain);
}
/**
 * Generate an ultra-compact (~260 token) LLM classifier prompt for routing arbitrary STEM prompts
 * to 1–3 domain names from `domainCatalog`.
 */
export function createDomainRouterPrompt() {
    const lines = [
        'Select 1 to 3 STEM domains needed to illustrate the user request. Return JSON: { "domains": ["..."] }.',
        'Domains:',
        ...Object.entries(domainCatalog).map(([k, desc]) => `- ${k}: ${desc}`),
    ];
    return lines.join('\n');
}
const domainLoaders = {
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
const domainCache = new Map();
export function loadDomain(domain) {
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
export async function loadDomains(selected) {
    const unique = [...new Set(selected)];
    const chunks = await Promise.all(unique.map(loadDomain));
    return chunks.flat();
}
/**
 * Pre-warm asynchronous depictions (such as lazy OpenChemLib 2D SMILES structures)
 * so subsequent SSR / static SVG renders complete synchronously with zero blank boxes.
 */
export async function preloadFigure(spec) {
    const smilesSet = new Set();
    const visit = (node) => {
        if (!node || typeof node !== 'object')
            return;
        const el = node;
        if (el.type === 'Molecule' && el.props && typeof el.props.smiles === 'string' && el.props.smiles.trim()) {
            smilesSet.add(el.props.smiles.trim());
        }
        if (el.type === 'Compartment' && el.props && Array.isArray(el.props.members)) {
            el.props.members.forEach(visit);
        }
        if (el.type === 'Place' && el.props && el.props.target) {
            visit(el.props.target);
        }
    };
    if (Array.isArray(spec?.items))
        spec.items.forEach(visit);
    if (smilesSet.size > 0) {
        await Promise.all([...smilesSet].map(s => depict(s).catch(() => '')));
    }
}
const reservedNames = new Set(['ScientificFigure', 'Connector', 'Compartment', 'Place', 'Legend']);
export function createPartMap(selectedParts = []) {
    const map = new Map();
    for (const part of [Annotation, ...selectedParts]) {
        if (reservedNames.has(part.name) || map.has(part.name)) {
            if (part === Annotation && map.get(part.name) === Annotation)
                continue;
            throw new Error('Duplicate scientific component: ' + part.name);
        }
        map.set(part.name, part);
    }
    return map;
}
function describeZodType(schema) {
    const def = schema?.def;
    if (!def)
        return 'any';
    if (def.type === 'optional' || def.type === 'nullable')
        return describeZodType(def.innerType);
    if (def.type === 'enum') {
        const opts = Array.isArray(schema.options) ? schema.options : Object.values(def.entries ?? {});
        return opts.map((o) => JSON.stringify(o)).join('|');
    }
    if (def.type === 'array') {
        const inner = describeZodType(def.element);
        return inner.includes('|') ? `(${inner})[]` : inner + '[]';
    }
    if (def.type === 'union') {
        const opts = (def.options ?? []).map(describeZodType).filter((t) => t !== 'any');
        return opts.length ? [...new Set(opts)].join('|') : 'any';
    }
    return def.type;
}
function formatPropsSignature(shape) {
    return Object.entries(shape).map(([k, v]) => {
        const opt = v?.def?.type === 'optional' ? '?' : '';
        return `${k}${opt}: ${describeZodType(v)}`;
    }).join(', ');
}
/**
 * Generate a compact, zero-OpenUI prompt listing every loaded component's exact `type`
 * and `props` signature for standalone JSON / Tool Calling workflows.
 */
export function createFigurePrompt(selectedParts = []) {
    const partMap = createPartMap(selectedParts);
    const lines = [
        'Scientific figure JSON spec: { title?, direction?: "auto"|"LR"|"TB"|"BT"|"cycle", theme?: "textbook"|"journal"|"monochrome"|"dark", items: [{ type, id?, col?, row?, props }] }.',
        'Give each part a short unique `id` and reference it from Connector/Compartment. Set `col, row` (>= 0) on items for 2D grid scenes (omit `col, row` when direction="cycle"), and use `Compartment` (shape="cell"|"nucleus"|"vesicle"|"box") for enclosing regions.',
        'Directives:',
        ...Object.values(directiveSpecs).map(d => `- ${d.name}({ ${formatPropsSignature(d.props.shape)} }): ${d.description}`),
        'Parts:',
        ...[...partMap.values()].map(p => `- ${p.name}({ ${formatPropsSignature(p.props.shape)} }): ${p.description}`),
    ];
    return lines.join('\n');
}
function classifyFieldForTool(schema) {
    const def = schema?.def;
    if (!def)
        return 'string';
    if (def.type === 'optional' || def.type === 'nullable')
        return classifyFieldForTool(def.innerType);
    if (def.type === 'string' || def.type === 'enum')
        return 'string';
    if (def.type === 'number')
        return 'number';
    if (def.type === 'boolean')
        return 'boolean';
    if (def.type === 'array') {
        const elem = def.element?.def?.type === 'optional' ? def.element.def.innerType : def.element;
        const elemDef = elem?.def;
        if (elemDef?.type === 'number')
            return 'num_arr';
        if (elemDef?.type === 'array')
            return 'num_mat';
        return 'str_arr';
    }
    return 'string';
}
function zodForToolKind(kind) {
    switch (kind) {
        case 'number': return z.number();
        case 'boolean': return z.boolean();
        case 'num_arr': return z.array(z.number());
        case 'num_mat': return z.array(z.array(z.number()));
        case 'str_arr': return z.array(z.string());
        default: return z.string();
    }
}
/**
 * Provider-safe Tool Calling / Structured Output schema using a flat `type` enum
 * and explicit merged `props` fields (no `oneOf`/`anyOf`/`const` or empty `additionalProperties`,
 * compatible with OpenAI, Anthropic, Gemini, OpenRouter, Bedrock, and Vercel AI SDK).
 */
export function createFigureToolSchema(selectedParts = []) {
    const partMap = createPartMap(selectedParts);
    const typeNames = [
        'Connector', 'Compartment', 'Place', 'Legend',
        ...partMap.keys(),
    ];
    const propKinds = new Map();
    const addShape = (shape) => {
        for (const [key, field] of Object.entries(shape)) {
            const nextKind = classifyFieldForTool(field);
            const prevKind = propKinds.get(key);
            if (!prevKind) {
                propKinds.set(key, nextKind);
            }
            else if (prevKind !== nextKind) {
                // Widen to string if a custom part ever shares a prop name with an incompatible primitive/array type;
                // coercePartProps automatically parses stringified numbers and arrays back at render time.
                propKinds.set(key, 'string');
            }
        }
    };
    for (const d of Object.values(directiveSpecs))
        addShape(d.props.shape);
    for (const p of partMap.values())
        addShape(p.props.shape);
    const mergedProps = {};
    for (const [key, kind] of propKinds) {
        mergedProps[key] = zodForToolKind(kind).optional();
    }
    return z.object({
        title: z.string().optional(),
        direction: z.enum(['auto', 'LR', 'TB', 'BT', 'cycle']).optional(),
        theme: z.enum(['textbook', 'journal', 'monochrome', 'dark']).optional(),
        items: z.array(z.object({
            type: z.enum(typeNames),
            id: z.string().optional(),
            col: z.number().int().min(0).optional(),
            row: z.number().int().min(0).optional(),
            props: z.object(mergedProps),
        })),
    }).describe('Render an auto-layout scientific figure. Pass valid component `type` names and their `props` per the component reference.');
}
function buildPermissivePartSchema(part) {
    if (!part.aliases)
        return part.props;
    const aliases = part.aliases;
    return z.preprocess(raw => {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw))
            return raw;
        const copy = { ...raw };
        for (const [aliasKey, canonicalKey] of Object.entries(aliases)) {
            if (copy[canonicalKey] === undefined && copy[aliasKey] !== undefined) {
                copy[canonicalKey] = copy[aliasKey];
            }
        }
        return copy;
    }, part.props);
}
/**
 * Build a strict discriminatedUnion Zod validator for runtime checking of JSON specs.
 */
export function createFigureSchema(selectedParts = []) {
    const partMap = createPartMap(selectedParts);
    const baseFields = {
        id: z.string().optional(),
        col: z.number().int().min(0).optional(),
        row: z.number().int().min(0).optional(),
    };
    const nodeSchemas = [
        z.object({ type: z.literal('Connector'), ...baseFields, props: connectorProps }).describe(directiveSpecs.Connector.description),
        z.object({ type: z.literal('Compartment'), ...baseFields, props: compartmentProps }).describe(directiveSpecs.Compartment.description),
        z.object({ type: z.literal('Place'), ...baseFields, props: placeProps }).describe(directiveSpecs.Place.description),
        z.object({ type: z.literal('Legend'), ...baseFields, props: legendProps }).describe(directiveSpecs.Legend.description),
    ];
    for (const part of partMap.values()) {
        nodeSchemas.push(z.object({
            type: z.literal(part.name),
            ...baseFields,
            props: buildPermissivePartSchema(part),
        }).describe(part.description));
    }
    return z.object({
        title: z.string().optional(),
        direction: z.enum(['auto', 'LR', 'TB', 'BT', 'cycle']).optional(),
        theme: z.enum(['textbook', 'journal', 'monochrome', 'dark']).optional(),
        items: z.array(z.discriminatedUnion('type', nodeSchemas)),
    }).describe('Auto-layout scientific diagram. Set col, row (or Place) for 2D scenes and Compartment(shape="cell"|"nucleus"|"vesicle"|"box") for enclosing regions.');
}
function rectOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    const ox = Math.min(ax + aw / 2, bx + bw / 2) - Math.max(ax - aw / 2, bx - bw / 2);
    if (ox <= 0)
        return 0;
    const oy = Math.min(ay + ah / 2, by + bh / 2) - Math.max(ay - ah / 2, by - bh / 2);
    return oy > 0 ? ox * oy : 0;
}
function segIntersectsBox(x1, y1, x2, y2, bx, by, bw, bh) {
    const left = bx - bw / 2 + 3, right = bx + bw / 2 - 3;
    const top = by - bh / 2 + 3, bottom = by + bh / 2 - 3;
    if (left >= right || top >= bottom)
        return false;
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const checks = [[-dx, x1 - left], [dx, right - x1], [-dy, y1 - top], [dy, bottom - y1]];
    for (const [p, q] of checks) {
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
 * Deterministically audit a `ScientificFigureSpec` for zero-collision geometry invariants
 * (node-node overlaps, label-node overlaps, label-label overlaps, and edge-node cut-throughs).
 */
export function auditFigureGeometry(spec, parts, widthOrOptions = {}) {
    const targetWidth = typeof widthOrOptions === 'number'
        ? widthOrOptions
        : (widthOrOptions.width ?? 880);
    const partMap = parts instanceof Map ? parts : createPartMap(parts);
    const direction = spec.direction ?? 'auto';
    const theme = spec.theme ?? 'textbook';
    const data = scene(Array.isArray(spec.items) ? spec.items : [], partMap, { direction, theme, width: targetWidth });
    if (!data.nodes.length) {
        return {
            ok: true, width: 0, height: 0, nodeCount: 0, edgeCount: 0,
            nodeOverlaps: [], labelNodeOverlaps: [], labelOverlaps: [], edgeNodeCuts: [],
        };
    }
    const layout = position(data, direction, targetWidth);
    const activeNodes = layout.renderedNodes ?? data.nodes;
    const nodeOverlaps = [];
    const labelNodeOverlaps = [];
    const labelOverlaps = [];
    const edgeNodeCuts = [];
    const visualBoxes = activeNodes.map((n, i) => {
        const b = layout.nodes[i];
        const inset = b.topInset ?? 0;
        const top = b.y - b.height / 2 + inset;
        return { x: b.x, y: top + n.visualH / 2, w: n.visualW, h: n.visualH, label: n.statement || n.label || n.key };
    });
    for (let i = 0; i < visualBoxes.length; i++) {
        for (let j = i + 1; j < visualBoxes.length; j++) {
            const a = visualBoxes[i], b = visualBoxes[j];
            const area = rectOverlap(a.x, a.y, a.w - 2, a.h - 2, b.x, b.y, b.w - 2, b.h - 2);
            if (area > 1)
                nodeOverlaps.push({ a: a.label, b: b.label, area: Math.round(area) });
        }
    }
    data.edges.forEach((e, i) => {
        const er = layout.edges[i];
        if (!er)
            return;
        if (e.width > 0 && e.height > 0) {
            visualBoxes.forEach(nb => {
                const area = rectOverlap(er.x, er.y, e.width - 2, e.height - 2, nb.x, nb.y, nb.w - 2, nb.h - 2);
                if (area > 4)
                    labelNodeOverlaps.push({ edgeIndex: i, node: nb.label, area: Math.round(area) });
            });
            for (let j = i + 1; j < data.edges.length; j++) {
                const ej = data.edges[j], erj = layout.edges[j];
                if (!erj || !ej.width || !ej.height)
                    continue;
                const area = rectOverlap(er.x, er.y, e.width - 2, e.height - 2, erj.x, erj.y, ej.width - 2, ej.height - 2);
                if (area > 4)
                    labelOverlaps.push({ edgeA: i, edgeB: j, area: Math.round(area) });
            }
        }
        const pts = er.points ?? [];
        visualBoxes.forEach((nb, nIdx) => {
            if (nIdx === e.from || nIdx === e.to)
                return;
            for (let s = 0; s < pts.length - 1; s++) {
                if (segIntersectsBox(pts[s].x, pts[s].y, pts[s + 1].x, pts[s + 1].y, nb.x, nb.y, nb.w, nb.h)) {
                    edgeNodeCuts.push({
                        edgeIndex: i,
                        from: visualBoxes[e.from]?.label ?? String(e.from),
                        to: visualBoxes[e.to]?.label ?? String(e.to),
                        obstacle: nb.label,
                    });
                    break;
                }
            }
        });
    });
    return {
        ok: !nodeOverlaps.length && !labelNodeOverlaps.length && !labelOverlaps.length && !edgeNodeCuts.length,
        width: layout.width,
        height: layout.height,
        nodeCount: data.nodes.length,
        edgeCount: data.edges.length,
        nodeOverlaps,
        labelNodeOverlaps,
        labelOverlaps,
        edgeNodeCuts,
    };
}
function sanitizeStreamingNodes(rawItems) {
    if (!Array.isArray(rawItems))
        return [];
    const clean = [];
    for (const raw of rawItems) {
        if (!raw || typeof raw !== 'object')
            continue;
        const item = raw;
        if (typeof item.type !== 'string' || !item.type.trim())
            continue;
        if (!item.props || typeof item.props !== 'object')
            continue;
        if (item.type === 'Connector') {
            const p = item.props;
            if (typeof p.from !== 'string' || !p.from.trim() || typeof p.to !== 'string' || !p.to.trim())
                continue;
        }
        if (item.type === 'Compartment') {
            const p = item.props;
            if (typeof p.label !== 'string' || !Array.isArray(p.members))
                continue;
        }
        clean.push(item);
    }
    return clean;
}
/**
 * Standalone React component that renders a JSON `ScientificFigureSpec` with zero OpenUI dependency.
 */
export function ScientificFigure({ spec, parts, theme, streaming = false }) {
    const partMap = useMemo(() => (parts instanceof Map ? parts : createPartMap(parts)), [parts]);
    const lastValidRef = useRef([]);
    const elements = useMemo(() => {
        const parsed = streaming
            ? sanitizeStreamingNodes(spec?.items)
            : (Array.isArray(spec?.items) ? spec.items : []);
        if (parsed.length > 0) {
            lastValidRef.current = parsed;
            return parsed;
        }
        return streaming ? lastValidRef.current : [];
    }, [spec?.items, streaming]);
    const direction = spec?.direction ?? 'auto';
    const resolvedTheme = theme ?? spec?.theme ?? 'textbook';
    return _jsx("div", { style: { width: '100%', minWidth: 0 }, children: _jsx(Figure, { elements: elements, parts: partMap, direction: direction, title: spec?.title, theme: resolvedTheme, streaming: streaming }) });
}
export function createScientificRenderer(options = {}) {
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
        Figure: ({ spec, theme, streaming }) => _jsx(ScientificFigure, { spec: spec, parts: partMap, theme: theme, streaming: streaming }),
    };
}
export async function loadScientificRenderer(options = {}) {
    const selected = options.domains ?? Object.keys(domainCatalog);
    const loaded = await loadDomains(selected);
    return createScientificRenderer({ parts: [...loaded, ...(options.parts ?? [])] });
}
