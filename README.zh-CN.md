<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
    <img alt="Open Scientific UI — 面向生成式 AI 的科学插图组件标准" src="./assets/hero-light.svg" width="880" />
  </picture>
</p>

<h1 align="center">Open Scientific UI — 生成式科学插图组件库</h1>

<p align="center">
  <strong>面向 React、LLM Tool Calling、MCP 与 OpenUI Lang 的防碰撞出版级科学矢量绘图引擎。</strong>
</p>

<p align="center">
  <img alt="Domains" src="https://img.shields.io/badge/学科覆盖-12_大_STEM_领域-0d9488?style=flat-square" />
  <img alt="Components" src="https://img.shields.io/badge/组件库-101_组件_%C2%B7_391_形态-2563eb?style=flat-square" />
  <img alt="Themes" src="https://img.shields.io/badge/主题预设-教材_%C2%B7_期刊_%C2%B7_黑白_%C2%B7_暗色-7c3aed?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MITNC--1.0_(No_Claude)-f59e0b?style=flat-square" />
</p>

<p align="center">
  <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="https://shuqi2077.github.io/open-scientific-ui/docs/">实时交互式 Playground 与展示页</a>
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

让 LLM 裸写 `<svg>` 往往会出现坐标漂移、文字与箭头重叠、细胞膜截断标题、化学键角画错等问题。Open Scientific UI 把**语义结构**交给模型，把**几何排版、多端口同轴布线、脏输出自愈和学科图元精度**交给确定性引擎：

| 维度 | LLM 裸写 `<svg>` | Open Scientific UI |
| --- | --- | --- |
| **防碰撞与布线** | 极易文字重叠、穿模、右侧裁切 | 内联 `col, row` / `Place` 网格、S 形折行、支流分离环形布局、跨节点自动绕行避障、多端口同轴引脚与细胞膜边墙避让 |
| **学科图元与数据驱动** | 只能画简陋圆圈方块 | 101 个专业组件 · 391 个矢量形态 + 支持传入真实实验数据序列、矩阵、训练曲线与多步反应能垒 |
| **化学与科学微排版** | 键角易幻觉，公式纯 ASCII | 真实 SMILES → **OpenChemLib** 2D 键线式、可逆平衡鱼钩箭头（`⇌`）、上下双行反应条件、IUPAC 分子式与指数自动上下标 |
| **LLM 容错与 Token 开销** | 冗长 SVG，枚举写错即崩 | 双语 `matchDomains()` 按需加载单域仅 **~1,200 tokens** + 非法枚举/类型自动降级自愈 + 流式 partial JSON 稳定渲染 |
| **全端与无头生态集成** | 难以校验或服务端直出 | **React + Tool Calling**（`./core`）、**零 DOM 服务端 SSR**（`./ssr`）、**CLI 与标准 MCP Server**（`sci-ui`）、**OpenUI Lang**（`./openui`） |

---

## 架构分层

- `@confocal/open-scientific-ui/core`：零 OpenUI 依赖纯内核，提供 `<ScientificFigure />`（内置 `textbook` / `journal` / `monochrome` / `dark` 4 套主题与流式防抖）、零属性冲突的 `createFigureToolSchema()`、中英双语 `matchDomains()`、`auditFigureGeometry()`、`preloadFigure()`、`renderFigureToSvg()` 与带标题/图例的完整 SVG/PNG 导出。
- `@confocal/open-scientific-ui/ssr`：零 `react-dom`、零浏览器依赖的纯 Node / Edge 无头 SVG 渲染入口。
- `@confocal/open-scientific-ui/mcp` 与 `sci-ui` CLI：命令行出图工具、零碰撞几何校验器与标准 JSON-RPC 2.0 `stdio` MCP Server。
- `@confocal/open-scientific-ui/openui`：轻量 OpenUI Lang 流式适配层（`@openuidev/react-lang` 为可选 peer dependency，同时兼容 Zod `>=3.25.0 || ^4.0.0`）。
- `@confocal/open-scientific-ui/<domain>`：12 个独立学科子路径，支持完整 Tree-shaking。

---

## 快速开始

### 方式一：独立 React + JSON / Tool Calling（无需 OpenUI）

```tsx
import {z} from 'zod/v4';
import {
  matchDomains,
  loadScientificRenderer,
} from '@confocal/open-scientific-ui/core';

// 1. 中英双语自动路由至 1-2 个相关 STEM 学科（仅 ~1.2k prompt tokens）
const domains = matchDomains('画出 Transformer 编码器-解码器结构图');
const renderer = await loadScientificRenderer({domains});

// 2. 生成零冲突跨厂商兼容的 Tool Calling Schema
export const toolParameters = z.toJSONSchema(renderer.toolSchema, {
  unrepresentable: 'any',
});
export const systemPrompt = renderer.prompt;

// 3. 在 React 中渲染（支持 journal 期刊色盲安全配色 / dark 暗色主题与流式稳定态）
export function Diagram({spec, isStreaming}: {spec: any; isStreaming?: boolean}) {
  return <renderer.Figure spec={spec} theme="journal" streaming={isStreaming} />;
}
```

### 方式二：服务端无头直出、CLI 与 MCP Server

```ts
import {renderFigureToSvg, auditFigureGeometry, loadDomains} from '@confocal/open-scientific-ui/core';

const svgString = await renderFigureToSvg(spec, {
  domains: ['chemistry'],
  theme: 'journal', // Okabe-Ito 期刊出版级配色
});

const parts = await loadDomains(['chemistry']);
const audit = auditFigureGeometry(spec, parts); // { ok: true, nodeOverlaps: [], edgeNodeCuts: [], ... }
```

命令行与 Agent MCP 直接调用：

```bash
# 将 JSON 场景（含 2D SMILES、图题与底部图例）直接导出为独立 SVG
npx @confocal/open-scientific-ui render figure.json -o figure.svg --theme journal

# 自动化校验零碰撞几何不变量
npx @confocal/open-scientific-ui audit figure.json

# 启动标准 stdio MCP Server（接入 Claude Code / Codex / Cursor / Antigravity）
npx @confocal/open-scientific-ui mcp
```

### 方式三：OpenUI Lang 流式渲染

```tsx
import {Renderer} from '@openuidev/react-lang';
import {loadScientificKit} from '@confocal/open-scientific-ui/openui';

const kit = await loadScientificKit({domains: ['computing']});
const response = `root = ScientificFigure([enc, dec, link], "Transformer")
enc = TransformerBlock("编码器", 6)
dec = TransformerBlock("解码器", 6, true)
link = Connector("enc", "dec", "Memory (K, V)", "", "arrow", "violet")`;

export function StreamingDiagram() {
  return <Renderer library={kit.library} response={response} />;
}
```

---

## 导出完整 SVG / 高清 PNG

弹窗工具栏内置一键 `SVG` / `PNG` 下载按钮，编程接口同样自动合成图题、当前主题配色与底部图例：

```ts
import {serializeFigureSvg, exportFigureSvg, exportFigurePng} from '@confocal/open-scientific-ui/core';

const svgString = serializeFigureSvg(svgElement);
const svgBlob = exportFigureSvg(svgElement);
const pngBlob = await exportFigurePng(svgElement, 2); // 2× 高清 PNG（含标题与图例）
```

## 开源许可与贡献协议

**MIT + NO CLAUDE License（MITNC-1.0）**（`LicenseRef-MITNC-1.0`）——除 Anthropic / Claude 等被排除方外按 MIT 许可条款开放使用。详见 [LICENSE](./LICENSE) 与第三方依赖声明 [NOTICE.md](./NOTICE.md)。

欢迎提交 PR 参与共建；向本仓库提交贡献即视为同意 [CONTRIBUTING.md](./CONTRIBUTING.md) 中的贡献者许可协议（CLA）。
