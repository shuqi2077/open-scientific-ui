<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
    <img alt="Open Scientific UI — 面向生成式 AI 的科学插图组件标准" src="./assets/hero-light.svg" width="880" />
  </picture>
</p>

<h1 align="center">Open Scientific UI — 生成式科学插图组件库</h1>

<p align="center">
  <strong>面向 React、LLM Tool Calling 与 OpenUI Lang 的防碰撞教科书级科学矢量绘图引擎。</strong>
</p>

<p align="center">
  <img alt="Domains" src="https://img.shields.io/badge/学科覆盖-12_大_STEM_领域-0d9488?style=flat-square" />
  <img alt="Components" src="https://img.shields.io/badge/组件库-101_组件_%C2%B7_391_形态-2563eb?style=flat-square" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MITNC--1.0_(No_Claude)-f59e0b?style=flat-square" />
</p>

<p align="center">
  <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="https://shuqi2077.github.io/open-scientific-ui/docs/">交互式展示首页</a>
</p>

---

## 真实成图展示（Showcase）

以下全部图片均由模型**单句自然语言裸题零样本一次生成**（`~1,200–1,990` prompt tokens），输出**零手工修改**直接由 `@confocal/open-scientific-ui` 引擎渲染：

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/mitosis.png" alt="有丝分裂全过程 3x2 蛇形布局" width="100%" /><br/>
      <sub><strong>有丝分裂全过程</strong> · <code>biology</code> · 3×2 蛇形自动折行 · 1,648 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/aspirin.png" alt="阿司匹林有机合成路线 2D 键线式" width="100%" /><br/>
      <sub><strong>阿司匹林有机合成（2D SMILES）</strong> · <code>chemistry</code> · 按需 OpenChemLib · 1,255 prompt tokens</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/retrovirus.png" alt="HIV-1 逆转录病毒复制过程" width="100%" /><br/>
      <sub><strong>HIV-1 逆转录病毒复制</strong> · <code>biology</code> · 双层细胞膜与虚线核膜 · 1,714 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/crispr.png" alt="CRISPR-Cas9 基因编辑 NHEJ 与 HDR" width="100%" /><br/>
      <sub><strong>CRISPR-Cas9（NHEJ vs HDR）</strong> · <code>core</code>（Tool Calling）· 1,281 prompt tokens</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/transformer.png" alt="原始 Transformer 结构图" width="100%" /><br/>
      <sub><strong>原始 Transformer 架构</strong> · <code>computing</code> · Masked Self-Attn、Add &amp; Norm、Softmax · 1,254 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/baltimore.png" alt="巴尔的摩 7 类病毒分类系统" width="100%" /><br/>
      <sub><strong>巴尔的摩病毒分类法</strong> · <code>biology</code> · 跨列行间避障走道与标签防重排 · 1,651 prompt tokens</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/quantum_teleportation.png" alt="量子隐形传态线路与原理" width="100%" /><br/>
      <sub><strong>量子隐形传态</strong> · <code>quantum</code> + <code>computing</code> · EPR 纠缠源、贝尔测量与 Bloch 球 · 1,451 prompt tokens</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/showcase/zh/krebs_cycle.png" alt="三羧酸循环环形代谢图" width="100%" /><br/>
      <sub><strong>三羧酸循环（Krebs Cycle）</strong> · <code>chemistry</code> + <code>biology</code> · <code>direction="cycle"</code> 环形排版 · 1,993 prompt tokens</sub>
    </td>
  </tr>
</table>

---

## 为什么做 Open Scientific UI？

让 LLM 裸写 `<svg>` 往往会出现坐标漂移、文字与箭头重叠、细胞膜截断标题、化学键角画错等问题。Open Scientific UI 把**语义结构**交给模型，把**几何排版、防碰撞路由和学科图元精度**交给确定性引擎：

| 维度 | LLM 裸写 `<svg>` | Open Scientific UI |
| --- | --- | --- |
| **防碰撞与布线** | 极易文字重叠、穿模、右侧裁切 | 2D 网格（`Place`）、长链 S 形折行、环形布局、跨列行间走道避障、连线标签与隔室标题避碰 |
| **学科图元准确度** | 只能画简陋圆圈方块 | 101 个专业组件 · 391 个透明矢量变体（12 种病毒、6 阶段有丝分裂、Cas9、量子门、电子电路等） |
| **化学结构式** | 键角与原子价态易幻觉 | 真实 SMILES → 按需 **OpenChemLib** 2D 键线式 + 自动下标分子式 |
| **上下文开销** | 冗长 SVG 代码，重试成本高 | 按需加载单域仅 **~1,200–1,650 prompt tokens**（全量 12 域 ~4,000 tokens） |
| **生态集成** | 难以复用或校验 | **双层解耦**：零 OpenUI 独立内核（React + JSON/Tool Call）**+ 可选 OpenUI Lang 流式适配层** |

---

## 架构分层

- `@confocal/open-scientific-ui/core`：零 OpenUI 依赖纯内核，提供 `<ScientificFigure />`、跨厂商兼容的 `createFigureToolSchema()`（扁平 `type` 枚举 + 显式合并类型化 `props`，适配 OpenAI / Anthropic / Gemini / OpenRouter / Bedrock / Vercel AI SDK）、`createFigurePrompt()`、`loadScientificRenderer()`、按需 `loadDomain()` 与 SVG/PNG 导出。
- `@confocal/open-scientific-ui/openui`：轻量 OpenUI Lang 适配层（`loadScientificKit`、`createCoreScientificKit`、`buildScientificKit`），`@openuidev/react-lang` 为可选 peer dependency。
- `@confocal/open-scientific-ui/<domain>`：12 个独立学科子路径，零 OpenUI 依赖，支持完整 Tree-shaking。
- `@confocal/open-scientific-ui`：全量聚合入口。

---

## 快速开始

### 方式一：独立 React + JSON / Tool Calling（无需 OpenUI）

```tsx
import {z} from 'zod/v4';
import {
  ScientificFigure,
  createFigureToolSchema,
  createFigurePrompt,
} from '@confocal/open-scientific-ui/core';
import {computing} from '@confocal/open-scientific-ui/computing';

// 1. 生成全平台兼容的 Tool Calling Schema 与极简组件提示词
export const toolParameters = z.toJSONSchema(createFigureToolSchema(computing), {
  unrepresentable: 'any',
});
export const systemPrompt = createFigurePrompt(computing);

// 2. 直接在 React 中渲染标准 JSON 场景描述
const spec = {
  title: 'Transformer',
  direction: 'LR' as const,
  items: [
    {type: 'TransformerBlock', id: 'enc', props: {label: '编码器', repeats: 6}},
    {type: 'TransformerBlock', id: 'dec', props: {label: '解码器', repeats: 6, crossAttention: true}},
    {type: 'Connector', props: {from: 'enc', to: 'dec', label: 'Memory (K, V)', tone: 'violet'}},
  ],
};

export function Diagram() {
  return <ScientificFigure spec={spec} parts={computing} />;
}
```

也可以运行时按学科动态加载：

```ts
import {domainCatalog, loadScientificRenderer} from '@confocal/open-scientific-ui/core';

const renderer = await loadScientificRenderer({domains: ['biology', 'chemistry']});
// renderer.toolSchema | renderer.prompt | renderer.schema | renderer.Figure
```

### 方式二：OpenUI Lang 流式渲染

```tsx
import {Renderer} from '@openuidev/react-lang';
import {loadScientificKit} from '@confocal/open-scientific-ui/openui';

const kit = await loadScientificKit({domains: ['computing']});
const response = `root = ScientificFigure([enc, dec, link], "Transformer")
enc = TransformerBlock("编码器", 6)
dec = TransformerBlock("解码器", 6, true)
link = Connector("enc", "dec", "Memory (K, V)", "arrow", "violet")`;

export function StreamingDiagram() {
  return <Renderer library={kit.library} response={response} />;
}
```

---

## 导出 SVG / PNG

```ts
import {serializeFigureSvg, exportFigureSvg, exportFigurePng} from '@confocal/open-scientific-ui/core';

const svgString = serializeFigureSvg(svgElement);
const svgBlob = exportFigureSvg(svgElement);
const pngBlob = await exportFigurePng(svgElement, 2); // 2× 高清 PNG
```

## 开源许可与贡献协议

**MIT + NO CLAUDE License（MITNC-1.0）**（`LicenseRef-MITNC-1.0`）——除 Anthropic / Claude 等被排除方外按 MIT 许可条款开放使用。详见 [LICENSE](./LICENSE) 与第三方依赖声明 [NOTICE.md](./NOTICE.md)。

欢迎提交 PR 参与共建；向本仓库提交贡献即视为同意 [CONTRIBUTING.md](./CONTRIBUTING.md) 中的贡献者许可协议（CLA）。
