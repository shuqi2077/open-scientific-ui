#!/usr/bin/env node
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';
import {
  auditFigureGeometry, createFigurePrompt, domainCatalog, loadDomains, matchDomains,
  type Domain,
} from './core.js';
import type {FigureTheme, ScientificFigureSpec} from './parts.js';
import {renderFigureToSvg} from './ssr.js';
import {startMcpServer} from './mcp.js';

const ALL_DOMAINS = Object.keys(domainCatalog) as Domain[];

function parseFlags(argv: string[]) {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-o' || arg === '--output') {
      flags.output = argv[++i] ?? '';
    } else if (arg === '--theme' || arg === '-t') {
      flags.theme = argv[++i] ?? 'textbook';
    } else if (arg === '--width' || arg === '-w') {
      flags.width = argv[++i] ?? '880';
    } else if (arg === '--domains' || arg === '-d') {
      flags.domains = argv[++i] ?? '';
    } else if (arg === '--query' || arg === '-q') {
      flags.query = argv[++i] ?? '';
    } else if (arg === '--help' || arg === '-h') {
      flags.help = true;
    } else {
      positional.push(arg);
    }
  }
  return {positional, flags};
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function readSpecInput(inputArg?: string): Promise<ScientificFigureSpec> {
  const raw = !inputArg || inputArg === '-'
    ? await readStdin()
    : await readFile(resolve(inputArg), 'utf8');
  return JSON.parse(raw) as ScientificFigureSpec;
}

function parseDomainList(raw: string | boolean | undefined): Domain[] {
  if (typeof raw !== 'string' || !raw.trim()) return ALL_DOMAINS;
  const list = raw.split(',').map(s => s.trim()).filter((d): d is Domain => d in domainCatalog);
  return list.length ? list : ALL_DOMAINS;
}

function printHelp() {
  process.stdout.write([
    'open-scientific-ui (sci-ui) — Generative Scientific Figures CLI & MCP Server',
    '',
    'Commands:',
    '  sci-ui render <spec.json|-> [-o out.svg] [--theme textbook|journal|monochrome|dark] [--width 880]',
    '  sci-ui audit  <spec.json|-> [--width 880]',
    '  sci-ui prompt [--domains biology,chemistry] [--query "natural language topic"]',
    '  sci-ui mcp    Start stdio Model Context Protocol (MCP) server',
    '',
  ].join('\n'));
}

async function main() {
  const {positional, flags} = parseFlags(process.argv.slice(2));
  const cmd = positional[0];

  if (flags.help || !cmd) {
    printHelp();
    return;
  }

  if (cmd === 'mcp') {
    startMcpServer();
    return;
  }

  if (cmd === 'prompt') {
    const domains = typeof flags.query === 'string' && flags.query.trim()
      ? matchDomains(flags.query, {maxDomains: 3})
      : parseDomainList(flags.domains);
    const parts = await loadDomains(domains);
    process.stdout.write(createFigurePrompt(parts) + '\n');
    return;
  }

  if (cmd === 'audit') {
    const spec = await readSpecInput(positional[1]);
    const domains = parseDomainList(flags.domains);
    const parts = await loadDomains(domains);
    const width = Number(flags.width) || 880;
    const report = auditFigureGeometry(spec, parts, {width});
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    process.exitCode = report.ok ? 0 : 1;
    return;
  }

  if (cmd === 'render') {
    const spec = await readSpecInput(positional[1]);
    const domains = parseDomainList(flags.domains);
    const theme = (typeof flags.theme === 'string' ? flags.theme : spec.theme ?? 'textbook') as FigureTheme;
    const width = Number(flags.width) || 880;
    const svg = await renderFigureToSvg(spec, {domains, theme, width});
    if (typeof flags.output === 'string' && flags.output.trim()) {
      const outPath = resolve(flags.output.trim());
      await mkdir(dirname(outPath), {recursive: true});
      await writeFile(outPath, svg, 'utf8');
    } else {
      process.stdout.write(svg + '\n');
    }
    return;
  }

  printHelp();
  process.exitCode = 1;
}

void main().catch(err => {
  process.stderr.write(`Error: ${err?.message ?? err}\n`);
  process.exitCode = 1;
});
