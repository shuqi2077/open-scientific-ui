<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
    <img alt="Open Scientific UI — The Open Standard for Generative Scientific Figures" src="./assets/hero-light.svg" width="880" />
  </picture>
</p>

<h1 align="center">Open Scientific UI — Generative Scientific Figures</h1>

<p align="center">
  <strong>Zero-collision textbook &amp; publication-grade scientific illustrations for React, LLM Tool Calling, MCP, and OpenUI Lang.</strong>
</p>

<p align="center">
  <img alt="Domains" src="https://img.shields.io/badge/Domains-12_STEM_Fields-0d9488?style=flat-square" />
  <img alt="Components" src="https://img.shields.io/badge/Components-101_Parts_%C2%B7_391_Glyphs-2563eb?style=flat-square" />
  <img alt="Themes" src="https://img.shields.io/badge/Themes-Textbook_%C2%B7_Journal_%C2%B7_Mono_%C2%B7_Dark-7c3aed?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MITNC--1.0_(No_Claude)-f59e0b?style=flat-square" />
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="https://shuqi2077.github.io/open-scientific-ui/docs/">Interactive Vector Playground &amp; Showcase</a>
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

When LLMs write raw `<svg>` directly, coordinates drift, text overlaps arrows, membranes clip labels, and chemical structures hallucinate invalid valence. Open Scientific UI lets the model output **compact semantic structure** while the engine handles geometry, routing, self-healing coercion, and scientific fidelity:

| Capability | Raw LLM `<svg>` | Open Scientific UI |
| --- | --- | --- |
| **Collision & routing** | Frequent text/arrow overlap & clipping | Deterministic 2D grid (`col, row` / `Place`), serpentine chains, tributary-aware `cycle` rings, obstacle-deflected splines, multi-port coaxial pins & membrane-aware label avoidance |
| **Biological & physical fidelity** | Generic circles/boxes | 101 domain components · 391 vector glyphs + data-driven curves, matrices, loss plots & multi-step reaction profiles |
| **2D chemical & math typography** | Hallucinated bond angles & raw ASCII | Real SMILES → 2D skeletal depiction via lazy **OpenChemLib**, equilibrium harpoons (`⇌`), dual arrow conditions, auto IUPAC formula subscripts & exponents |
| **LLM resilience & token budget** | High output cost & brittle retries | **~1,200–1,650 prompt tokens** via bilingual `matchDomains()` + self-healing enum/type coercion + streaming partial-JSON stabilization |
| **Runtime & headless integration** | Static string blob | **React + Tool Calling** (`./core`), **Zero-DOM Node/Edge SSR** (`./ssr`), **CLI & stdio MCP Server** (`sci-ui`), and **OpenUI Lang** (`./openui`) |

---

## Architecture

- `@confocal/open-scientific-ui/core` — **Zero OpenUI dependency.** `<ScientificFigure />` (4 themes + streaming stabilization), conflict-free `createFigureToolSchema()` (compatible with OpenAI `strict`, Anthropic, Gemini, Bedrock, Vercel AI SDK), bilingual `matchDomains()`, `auditFigureGeometry()`, `preloadFigure()`, `renderFigureToSvg()`, and full-chrome SVG/PNG exporters.
- `@confocal/open-scientific-ui/ssr` — Pure headless `renderFigureToSvg()` / `renderFigureToSvgSync()` requiring zero `react-dom` or browser DOM.
- `@confocal/open-scientific-ui/mcp` & `sci-ui` CLI — Ready-to-run command-line renderer, CI geometry auditor, and JSON-RPC 2.0 `stdio` Model Context Protocol server.
- `@confocal/open-scientific-ui/openui` — Thin OpenUI Lang streaming adapter (`@openuidev/react-lang` optional peer dependency).
- `@confocal/open-scientific-ui/<domain>` — 12 tree-shakable STEM domain packs.

---

## Quick Start

### Option 1: Standalone React + Tool Calling (Zero OpenUI)

```tsx
import {z} from 'zod/v4';
import {
  ScientificFigure,
  matchDomains,
  loadScientificRenderer,
} from '@confocal/open-scientific-ui/core';

// 1. Route the user prompt (EN/ZH) to 1-2 relevant STEM domains (~1.2k tokens)
const domains = matchDomains('Draw the Transformer encoder-decoder architecture');
const renderer = await loadScientificRenderer({domains});

// 2. Pass conflict-free flat tool schema to OpenAI / Anthropic / Gemini / Vercel AI SDK
export const toolParameters = z.toJSONSchema(renderer.toolSchema, {
  unrepresentable: 'any',
});
export const systemPrompt = renderer.prompt;

// 3. Render with publication themes ("textbook" | "journal" | "monochrome" | "dark")
export function Diagram({spec, isStreaming}: {spec: any; isStreaming?: boolean}) {
  return <renderer.Figure spec={spec} theme="journal" streaming={isStreaming} />;
}
```

### Option 2: Headless Node / Edge SSR, CLI & MCP Server

```ts
import {renderFigureToSvg, auditFigureGeometry, loadDomains} from '@confocal/open-scientific-ui/core';

const svgString = await renderFigureToSvg(spec, {
  domains: ['chemistry'],
  theme: 'journal', // Okabe-Ito colorblind-safe publication palette
});

const parts = await loadDomains(['chemistry']);
const audit = auditFigureGeometry(spec, parts); // { ok: true, nodeOverlaps: [], edgeNodeCuts: [], ... }
```

Or directly from the terminal / coding agents:

```bash
# Render JSON spec (with 2D SMILES, title header & color legend) to standalone SVG
npx @confocal/open-scientific-ui render figure.json -o figure.svg --theme journal

# Audit zero-collision geometry invariants in CI
npx @confocal/open-scientific-ui audit figure.json

# Start stdio MCP Server (route_scientific_domains, get_scientific_components, render_scientific_figure)
npx @confocal/open-scientific-ui mcp
```

### Option 3: OpenUI Lang Streaming Adapter

```tsx
import {Renderer} from '@openuidev/react-lang';
import {loadScientificKit} from '@confocal/open-scientific-ui/openui';

const kit = await loadScientificKit({domains: ['computing']});

const response = `root = ScientificFigure([enc, dec, link], "Transformer")
enc = TransformerBlock("Encoder", 6)
dec = TransformerBlock("Decoder", 6, true)
link = Connector("enc", "dec", "Memory (K, V)", "", "arrow", "violet")`;

export function StreamingDiagram() {
  return <Renderer library={kit.library} response={response} />;
}
```

---

## Layout, Ports & Themes

- **`ScientificFigure`**: `direction` supports `auto`, `LR`, `TB`, `BT` (bottom-up neural & energy diagrams), and `cycle` (tributary-aware metabolic/thermodynamic rings). `theme` supports `textbook`, `journal` (Okabe-Ito publication palette), `monochrome`, and `dark`.
- **Inline `col, row` & `Place(target, col, row)`**: Set `col, row` (`>= 0`) directly on any JSON item (saving ~30% output tokens) or via `Place` for 2D textbook scenes with automatic compartment ejection and inter-row corridor routing.
- **`Compartment(label, members, tone?, shape?)`**: Arbitrary nesting with organic chrome: `box`, `cell` (double plasma membrane), `nucleus` (dashed nuclear envelope), `vesicle`.
- **`Connector(from, to, label?, sublabel?, kind?, tone?, fromPort?, toPort?)`**:
  - `kind`: `arrow`, `both`, `line`, `inhibit`, `dashed`, and `equilibrium` (`⇌` reversible harpoons).
  - `sublabel`: Secondary reaction conditions below the primary reagent label.
  - Multi-port pinning: Reference named ports via `from: "cnot1:control"` / `to: "opamp:minus"` (or `fromPort` / `toPort`), with automatic coaxial alignment and dual-wire snapping on circuits and quantum gates.
- **`Annotation(label)`** & **`Legend(label, color)`**: Connectable callouts and semantic color keys (automatically embedded into exported SVG/PNG files).

---

## 12 STEM Domains (101 Components · 391 Glyphs)

| Domain | Subpath | Approx. Prompt | Highlights |
| --- | --- | --- | --- |
| **Biology** | `./biology` | ~1.6k tok | `Virus` (12 shapes), `Bacterium` (7), `Cell` (8), `CellDivision` (6 mitosis phases), `Organelle`, `Organ`, `Plant`, `Organism`, `Protein` (7 incl. Cas9/IgG), `DNA`, `RNA`, `GeneStructure`, `BaseSequence`, `PhyloTree`, `EcoPyramid`, `Nucleus`, `Membrane`, `Ribosome`, `Mitochondrion` |
| **Medicine** | `./medicine` | ~0.7k tok | `Drug` (6 incl. LNP), `MedicalSignal` (ECG/EEG/BP/spirometry/dose-response), `Diagnostic` (MRI/PCR/ELISA/gel/X-ray/microscope), `Physiology` (synapse/alveolus/nephron/vessel/bone/muscle) |
| **Chemistry** | `./chemistry` | ~1.2k tok | `Molecule` (lazy OpenChemLib SMILES), `ChemicalFormula`, `PeriodicTile`, `Atom` (Aufbau 1–118), `Orbital`, `Bond`, `ReactionEnergy` (presets + multi-step `steps`), `Electrochemistry`, `Labware` |
| **Materials** | `./materials` | ~0.8k tok | `Crystal` (SC/BCC/FCC/HCP/graphene/nanotube/polymer), `BandStructure`, `PhaseDiagram` (P-T/heating/P-V/stress-strain), `Thermal` |
| **Physics** | `./physics` | ~1.2k tok | `Lens`, `Mirror`, `Prism`, `ForceVector`, `ElectricField`, `MagneticField`, `Wave`, `Mechanics`, `EnergyLevel` (custom `fromLevel`/`toLevel`), `Particle` |
| **Mathematics** | `./mathematics` | ~1.3k tok | `Vector`, `Geometry`, `CoordinateSystem`, `FunctionPlot` (11 presets + custom `points`), `VennDiagram`, `Matrix`, `Distribution`, `Solid3D`, `NumberLine`, `StatPlot` (boxplot/volcano/Kaplan-Meier/custom scatter) |
| **Computing** | `./computing` | ~1.2k tok | `TransformerBlock` (flow-aligned Self-Attn + Add & Norm), `Attention`, `Embedding`, `Tensor` (1D–4D `dims`), `NeuralLayer` (dense/conv/pool/norm/softmax/positional/rnn/moe), `DataStructure`, `ComputeNode`, `Security`, `MLChart` (presets + custom `series`) |
| **Electronics** | `./electronics` | ~1.1k tok | Multi-port `Resistor`, `Capacitor`, `Inductor`, `Diode` (4), `Battery`, `Ground`, `Transistor` (4), `LogicGate` (7), `OpAmp`, `Switch`, `Meter`, `Signal` |
| **Astronomy** | `./astronomy` | ~0.9k tok | `Star` (7), `Planet`, `Orbit`, `Galaxy`, `Spacecraft`, `Phenomenon` (solar system/eclipses/redshift/gravitational lens/spacetime) |
| **Earth** | `./earth` | ~0.8k tok | `EarthLayer`, `Tectonics`, `Weather`, `Terrain` |
| **Quantum** | `./quantum` | ~0.8k tok | Multi-port `QuantumGate` (10 gates, vertical/horizontal adaptive), `BlochSphere`, `QubitState`, `Feynman` (QED/annihilation/beta decay/Compton) |
| **Engineering** | `./engineering` | ~0.9k tok | Ported `ControlBlock` (PID/sum/Bode/step response), `SignalProc` (FFT/filters/QAM/antenna), `Mechanical`, `Energy` |

---

## Export Complete SVG / High-DPI PNG

```ts
import {serializeFigureSvg, exportFigureSvg, exportFigurePng} from '@confocal/open-scientific-ui/core';

// Automatically includes figure title, active theme colors, and bottom color legend
const svgString = serializeFigureSvg(svgElement);
const svgBlob = exportFigureSvg(svgElement);
const pngBlob = await exportFigurePng(svgElement, 2); // 2× Retina PNG
```

## License & Contributing

**MIT + NO CLAUDE License (MITNC-1.0)** (`LicenseRef-MITNC-1.0`) — MIT permissions for all non-excluded parties, excluding Anthropic / Claude. See [LICENSE](./LICENSE) and [NOTICE.md](./NOTICE.md) for third-party notices (`@dagrejs/dagre`, `openchemlib`).

Contributions are welcome — by submitting a Pull Request, you agree to the Contributor License Agreement in [CONTRIBUTING.md](./CONTRIBUTING.md).
