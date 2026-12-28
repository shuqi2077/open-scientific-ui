<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
    <img alt="Open Scientific UI — The Open Standard for Generative Scientific Figures" src="./assets/hero-light.svg" width="880" />
  </picture>
</p>

<h1 align="center">Open Scientific UI — Generative Scientific Figures</h1>

<p align="center">
  <strong>Zero-collision textbook-grade scientific illustrations for React, LLM Tool Calling, and OpenUI Lang.</strong>
</p>

<p align="center">
  <img alt="Domains" src="https://img.shields.io/badge/Domains-12_STEM_Fields-0d9488?style=flat-square" />
  <img alt="Components" src="https://img.shields.io/badge/Components-101_Parts_%C2%B7_391_Glyphs-2563eb?style=flat-square" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT--NC-f59e0b?style=flat-square" />
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="https://shuqi2077.github.io/open-scientific-ui/docs/">Interactive Showcase Page</a>
</p>

---

## Showcase

Every figure below was generated **zero-shot from a single natural-language prompt** (`~1,200–1,990` prompt tokens) and rendered **untouched** by `@confocal/open-scientific-ui` — no hand-tuned coordinates, no manual SVG patching.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/mitosis.png" alt="Mitosis and Cytokinesis 3x2 serpentine diagram" width="100%" /><br/>
      <sub><strong>Mitosis &amp; Cytokinesis</strong> · <code>biology</code> · Auto 3×2 serpentine layout · 1,648 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/aspirin.png" alt="Aspirin organic synthesis with 2D OpenChemLib SMILES structures" width="100%" /><br/>
      <sub><strong>Aspirin Synthesis (2D SMILES)</strong> · <code>chemistry</code> · Lazy OpenChemLib · 1,255 prompt tokens</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/retrovirus.png" alt="HIV-1 retrovirus replication cycle inside cell and nucleus" width="100%" /><br/>
      <sub><strong>HIV-1 Retrovirus Replication</strong> · <code>biology</code> · Double-wall cell &amp; dashed nucleus · 1,714 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/crispr.png" alt="CRISPR-Cas9 gene editing NHEJ vs HDR rendered via Tool Calling" width="100%" /><br/>
      <sub><strong>CRISPR-Cas9 (NHEJ vs HDR)</strong> · <code>core</code> (Tool Calling) · 1,281 prompt tokens</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/transformer.png" alt="Original Transformer architecture Vaswani et al. 2017" width="100%" /><br/>
      <sub><strong>Transformer Architecture</strong> · <code>computing</code> · Masked Self-Attn, Add &amp; Norm, Softmax · 1,254 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/baltimore.png" alt="Baltimore 7-class virus classification with corridor obstacle avoidance" width="100%" /><br/>
      <sub><strong>Baltimore Virus Classification</strong> · <code>biology</code> · Inter-row corridor bypass &amp; label avoidance · 1,651 prompt tokens</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/quantum_teleportation.png" alt="Quantum teleportation circuit with EPR source and Bloch spheres" width="100%" /><br/>
      <sub><strong>Quantum Teleportation</strong> · <code>quantum</code> + <code>computing</code> · EPR, Bell measurement, Bloch spheres · 1,451 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/en/krebs_cycle.png" alt="Citric acid / Krebs cycle in cyclic ring layout" width="100%" /><br/>
      <sub><strong>Krebs / Citric Acid Cycle</strong> · <code>chemistry</code> + <code>biology</code> · <code>direction="cycle"</code> ring · 1,993 prompt tokens</sub>
    </td>
  </tr>
</table>

---

## Why Open Scientific UI?

When LLMs write raw `<svg>` directly, coordinates drift, text overlaps arrows, membranes clip labels, and chemical structures hallucinate invalid valence. Open Scientific UI lets the model output **compact semantic structure** while the engine handles geometry, routing, and scientific fidelity:

| Capability | Raw LLM `<svg>` | Open Scientific UI |
| --- | --- | --- |
| **Collision & routing** | Frequent text/arrow overlap & clipping | Deterministic 2D grid (`Place`), serpentine chains, cyclic rings, inter-row corridor bypass & label collision resolver |
| **Biological & physical fidelity** | Generic circles/boxes | 101 domain components · 391 transparent vector glyphs (12 virus morphologies, 6 mitosis phases, Cas9, quantum gates, circuits, etc.) |
| **2D chemical structures** | Hallucinated bond angles | Real SMILES → 2D skeletal depiction via lazy **OpenChemLib** + auto-subscript `ChemicalFormula` |
| **Token budget** | High output token cost & brittle retries | **~1,200–1,650 prompt tokens** per on-demand domain (~4,000 for all 12 domains) |
| **Runtime integration** | Static string blob | **Decoupled Core** (React + JSON / Tool Calling, zero OpenUI) **+ Optional OpenUI Lang streaming adapter** |

---

## Architecture (Decoupled Two-Layer Design)

- `@confocal/open-scientific-ui/core` — **Zero OpenUI dependency.** Standalone `<ScientificFigure />`, provider-safe `createFigureToolSchema()` (flat `type` enum + merged typed `props`, compatible with OpenAI / Anthropic / Gemini / OpenRouter / Bedrock / Vercel AI SDK), `createFigurePrompt()`, `loadScientificRenderer()`, on-demand `loadDomain()`, and SVG/PNG exporters.
- `@confocal/open-scientific-ui/openui` — Thin OpenUI Lang adapter (`loadScientificKit`, `createCoreScientificKit`, `buildScientificKit`, `fromOpenUIElement`). `@openuidev/react-lang` is an **optional peer dependency**.
- `@confocal/open-scientific-ui/<domain>` — 12 standalone, tree-shakable domain packs with zero OpenUI dependency.
- `@confocal/open-scientific-ui` — Full convenience bundle exporting both standalone and OpenUI APIs.

---

## Quick Start

### Option 1: Standalone React + JSON / Tool Calling (Zero OpenUI)

```tsx
import {z} from 'zod/v4';
import {
  ScientificFigure,
  createFigureToolSchema,
  createFigurePrompt,
} from '@confocal/open-scientific-ui/core';
import {computing} from '@confocal/open-scientific-ui/computing';

// 1. Pass to OpenAI / Anthropic / Gemini / Vercel AI SDK Tool Calling
export const toolParameters = z.toJSONSchema(createFigureToolSchema(computing), {
  unrepresentable: 'any',
});
export const systemPrompt = createFigurePrompt(computing);

// 2. Render any validated JSON spec directly in React
const spec = {
  title: 'Transformer',
  direction: 'LR' as const,
  items: [
    {type: 'TransformerBlock', id: 'enc', props: {label: 'Encoder', repeats: 6}},
    {type: 'TransformerBlock', id: 'dec', props: {label: 'Decoder', repeats: 6, crossAttention: true}},
    {type: 'Connector', props: {from: 'enc', to: 'dec', label: 'Memory (K, V)', tone: 'violet'}},
  ],
};

export function Diagram() {
  return <ScientificFigure spec={spec} parts={computing} />;
}
```

Or load domains dynamically at runtime:

```ts
import {domainCatalog, loadScientificRenderer} from '@confocal/open-scientific-ui/core';

// Use `domainCatalog` to route the user's question to 1–2 relevant domains first
const renderer = await loadScientificRenderer({domains: ['biology', 'chemistry']});
// renderer.toolSchema | renderer.prompt | renderer.schema | renderer.Figure
```

### Option 2: OpenUI Lang Streaming Adapter

```tsx
import {Renderer} from '@openuidev/react-lang';
import {loadScientificKit} from '@confocal/open-scientific-ui/openui';

const kit = await loadScientificKit({domains: ['computing']});

const response = `root = ScientificFigure([enc, dec, link], "Transformer")
enc = TransformerBlock("Encoder", 6)
dec = TransformerBlock("Decoder", 6, true)
link = Connector("enc", "dec", "Memory (K, V)", "arrow", "violet")`;

export function StreamingDiagram() {
  return <Renderer library={kit.library} response={response} />;
}
```

Extend an existing OpenUI library without replacing its root:

```ts
import {library as base} from '@openuidev/intelligent-ui-library';
import {loadScientificKit} from '@confocal/open-scientific-ui/openui';

const kit = await loadScientificKit({domains: ['biology', 'medicine']});
const combined = base.extend(kit.extension());
```

---

## Layout Primitives

- **`ScientificFigure(items, title?, direction?)`**: `direction` supports `auto`, `LR`, `TB`, and `cycle` (circular metabolic/physical cycles). Long linear chains automatically fold into compact 3×2 serpentine rows; wide figures scale cleanly via `viewBox` without clipping.
- **`Place(target, col, row)`**: Coarse 2D grid slot placement for textbook scenes with automatic compartment-boundary ejection, inter-row corridor bypass for blocked multi-column edges, and collision-free edge-label placement.
- **`Compartment(label, members, tone?, shape?)`**: Supports arbitrary nesting and organic chrome shapes: `box`, `cell` (double plasma membrane), `nucleus` (dashed nuclear envelope), `vesicle`.
- **`Connector(from, to, label?, kind?, tone?)`**: Connects parts **or compartments** (`arrow`, `both`, `line`, `inhibit`, `dashed`; tones `slate`, `blue`, `teal`, `violet`, `coral`, `gold`).
- **`Annotation(label)`** & **`Legend(label, color)`**: Connectable callouts and semantic color keys.

---

## 12 STEM Domains (101 Components · 391 Glyphs)

| Domain | Subpath | Approx. Prompt | Highlights |
| --- | --- | --- | --- |
| **Biology** | `./biology` | ~1.6k tok | `Virus` (12 shapes), `Bacterium` (7), `Cell` (8), `CellDivision` (6 mitosis phases), `Organelle`, `Organ`, `Plant`, `Organism`, `Protein` (7 incl. Cas9/IgG), `DNA`, `RNA`, `GeneStructure`, `BaseSequence`, `PhyloTree`, `EcoPyramid`, `Nucleus`, `Membrane`, `Ribosome`, `Mitochondrion` |
| **Medicine** | `./medicine` | ~0.7k tok | `Drug` (6 incl. LNP), `MedicalSignal` (ECG/EEG/BP/spirometry/dose-response), `Diagnostic` (MRI/PCR/ELISA/gel/X-ray/microscope), `Physiology` (synapse/alveolus/nephron/vessel/bone/muscle) |
| **Chemistry** | `./chemistry` | ~1.2k tok | `Molecule` (lazy OpenChemLib SMILES), `ChemicalFormula`, `PeriodicTile`, `Atom` (Aufbau 1–118), `Orbital`, `Bond`, `ReactionEnergy`, `Electrochemistry`, `Labware` |
| **Materials** | `./materials` | ~0.8k tok | `Crystal` (SC/BCC/FCC/HCP/graphene/nanotube/polymer), `BandStructure`, `PhaseDiagram` (P-T/heating/P-V/stress-strain), `Thermal` |
| **Physics** | `./physics` | ~1.2k tok | `Lens`, `Mirror`, `Prism`, `ForceVector`, `ElectricField`, `MagneticField`, `Wave`, `Mechanics`, `EnergyLevel`, `Particle` |
| **Mathematics** | `./mathematics` | ~1.3k tok | `Vector`, `Geometry`, `CoordinateSystem`, `FunctionPlot`, `VennDiagram`, `Matrix`, `Distribution`, `Solid3D`, `NumberLine`, `StatPlot` (boxplot/volcano/Kaplan-Meier/scatter) |
| **Computing** | `./computing` | ~1.2k tok | `TransformerBlock` (Masked Self-Attn + Add & Norm), `Attention`, `Embedding`, `Tensor` (1D/2D/3D+), `NeuralLayer` (dense/conv/pool/norm/softmax/positional/rnn/moe), `DataStructure`, `ComputeNode`, `Security`, `MLChart` |
| **Electronics** | `./electronics` | ~1.1k tok | `Resistor`, `Capacitor`, `Inductor`, `Diode` (4), `Battery`, `Ground`, `Transistor` (4), `LogicGate` (7), `OpAmp`, `Switch`, `Meter`, `Signal` |
| **Astronomy** | `./astronomy` | ~0.9k tok | `Star` (7), `Planet`, `Orbit`, `Galaxy`, `Spacecraft`, `Phenomenon` (solar system/eclipses/redshift/gravitational lens/spacetime) |
| **Earth** | `./earth` | ~0.8k tok | `EarthLayer`, `Tectonics`, `Weather`, `Terrain` |
| **Quantum** | `./quantum` | ~0.8k tok | `QuantumGate` (10 gates), `BlochSphere`, `QubitState`, `Feynman` (QED/annihilation/beta decay/Compton) |
| **Engineering** | `./engineering` | ~0.9k tok | `ControlBlock` (PID/Bode/step response), `SignalProc` (FFT/filters/QAM/antenna), `Mechanical`, `Energy` |

---

## Export SVG / PNG

```ts
import {serializeFigureSvg, exportFigureSvg, exportFigurePng} from '@confocal/open-scientific-ui/core';

const svgString = serializeFigureSvg(svgElement);
const svgBlob = exportFigureSvg(svgElement);
const pngBlob = await exportFigurePng(svgElement, 2); // 2× Retina PNG
```

## License & Contributing

**MIT-NC** (MIT Non-Commercial License) — free for personal, academic, educational, and non-commercial use; commercial use requires a separate written commercial license. See [LICENSE](./LICENSE) and [NOTICE.md](./NOTICE.md) for third-party notices (`@dagrejs/dagre`, `openchemlib`).

Contributions are welcome — by submitting a Pull Request, you agree to the Contributor License Agreement in [CONTRIBUTING.md](./CONTRIBUTING.md).
