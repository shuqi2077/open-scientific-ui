import {
  buildScientificKit,
  type ScientificKit,
} from './openui.js';
import type {Domain, FigurePart} from './core.js';
import {biology} from './biology.js';
import {medicine} from './medicine.js';
import {chemistry} from './chemistry.js';
import {materials} from './materials.js';
import {computing} from './computing.js';
import {mathematics} from './mathematics.js';
import {physics} from './physics.js';
import {electronics} from './electronics.js';
import {astronomy} from './astronomy.js';
import {earth} from './earth.js';
import {quantum} from './quantum.js';
import {engineering} from './engineering.js';

export {
  Annotation,
  auditFigureGeometry,
  coercePartProps,
  compartmentProps,
  connectorProps,
  createDomainRouterPrompt,
  createFigurePrompt,
  createFigureSchema,
  createFigureToolSchema,
  createPartMap,
  createScientificRenderer,
  defineFigurePart,
  directiveSpecs,
  domainCatalog,
  exportFigurePng,
  exportFigureSvg,
  fallbackGlyph,
  Figure,
  glyph,
  legendProps,
  loadDomain,
  loadDomains,
  loadScientificRenderer,
  matchDomains,
  placeProps,
  preloadFigure,
  renderFigureToSvg,
  renderFigureToSvgSync,
  resolveToneHex,
  ScientificFigure,
  serializeFigureSvg,
  svgImage,
  symbol,
  themePalettes,
  toneColors,
  type CompartmentShape,
  type CompartmentTone,
  type ConnectorTone,
  type CoreRendererOptions,
  type Direction,
  type Domain,
  type ExportSvgOptions,
  type FigurePart,
  type FigureTheme,
  type FlowAxis,
  type GeometryAuditReport,
  type Glyph,
  type GlyphContext,
  type GlyphPort,
  type LoadRendererOptions,
  type PortSide,
  type RenderFigureSvgOptions,
  type SceneNode,
  type ScientificFigureProps,
  type ScientificFigureSpec,
  type ScientificRenderer,
  type ThemePalette,
} from './core.js';

export {
  buildScientificKit,
  createCoreScientificKit,
  fromOpenUIElement,
  loadScientificKit,
  type Components,
  type CoreKitOptions,
  type LoadKitOptions,
  type ScientificKit,
} from './openui.js';

export const domains = {
  biology,
  medicine,
  chemistry,
  materials,
  physics,
  mathematics,
  computing,
  electronics,
  astronomy,
  earth,
  quantum,
  engineering,
};

export interface ScientificOptions {
  domains?: readonly Domain[];
  parts?: readonly FigurePart[];
}

export function createScientificKit(options: ScientificOptions = {}): ScientificKit {
  const selected = options.domains ?? (Object.keys(domains) as Domain[]);
  const selectedParts = [...new Set(selected.flatMap(key => domains[key])), ...(options.parts ?? [])];
  return buildScientificKit(selectedParts);
}

export const {library, components, componentGroups, extension} = createScientificKit();
