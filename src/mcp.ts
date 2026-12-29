import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';
import {
  auditFigureGeometry, createFigurePrompt, domainCatalog, loadDomains, matchDomains,
  type Domain,
} from './core.js';
import type {FigureTheme, ScientificFigureSpec} from './parts.js';
import {renderFigureToSvg} from './ssr.js';

const ALL_DOMAINS = Object.keys(domainCatalog) as Domain[];

const MCP_TOOLS = [
  {
    name: 'route_scientific_domains',
    description: 'Match a natural-language STEM query (English or Chinese) to the 1-3 most relevant scientific figure domains and return their compact component signature prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {type: 'string', description: 'User question or diagram topic.'},
        maxDomains: {type: 'number', description: 'Maximum domains to select (1-4, default 2).'},
      },
      required: ['query'],
    },
  },
  {
    name: 'get_scientific_components',
    description: 'Get the exact component types, props signatures, and layout directives for specified STEM domains.',
    inputSchema: {
      type: 'object',
      properties: {
        domains: {
          type: 'array',
          items: {type: 'string', enum: ALL_DOMAINS},
          description: 'Domains to load (omit for domain catalog summary).',
        },
      },
    },
  },
  {
    name: 'render_scientific_figure',
    description: 'Render a collision-free scientific figure JSON spec into a standalone publication-grade SVG (with optional file write and zero-collision geometry audit).',
    inputSchema: {
      type: 'object',
      properties: {
        spec: {
          type: 'object',
          description: 'ScientificFigureSpec: { title?, direction?: "auto"|"LR"|"TB"|"BT"|"cycle", theme?: "textbook"|"journal"|"monochrome"|"dark", items: [{ type, id?, col?, row?, props }] }',
        },
        domains: {
          type: 'array',
          items: {type: 'string', enum: ALL_DOMAINS},
          description: 'Optional subset of domains (defaults to all 12 STEM domains).',
        },
        theme: {
          type: 'string',
          enum: ['textbook', 'journal', 'monochrome', 'dark'],
          description: 'Visual theme preset.',
        },
        width: {type: 'number', description: 'Target layout viewport width in px (default 880).'},
        outputPath: {type: 'string', description: 'Optional file path to save the rendered .svg document.'},
      },
      required: ['spec'],
    },
  },
];

function validDomains(raw: unknown): Domain[] {
  if (!Array.isArray(raw) || !raw.length) return ALL_DOMAINS;
  const filtered = raw.map(String).filter((d): d is Domain => d in domainCatalog);
  return filtered.length ? filtered : ALL_DOMAINS;
}

async function handleToolCall(name: string, args: Record<string, any>) {
  if (name === 'route_scientific_domains') {
    const domains = matchDomains(String(args?.query ?? ''), {
      maxDomains: typeof args?.maxDomains === 'number' ? args.maxDomains : 2,
    });
    const parts = await loadDomains(domains);
    const prompt = createFigurePrompt(parts);
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({domains, prompt}, null, 2),
      }],
    };
  }

  if (name === 'get_scientific_components') {
    if (!Array.isArray(args?.domains) || !args.domains.length) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({domains: domainCatalog}, null, 2),
        }],
      };
    }
    const domains = validDomains(args.domains);
    const parts = await loadDomains(domains);
    return {
      content: [{
        type: 'text',
        text: createFigurePrompt(parts),
      }],
    };
  }

  if (name === 'render_scientific_figure') {
    const spec = (args?.spec ?? {items: []}) as ScientificFigureSpec;
    const domains = validDomains(args?.domains);
    const theme = (args?.theme as FigureTheme | undefined) ?? spec.theme ?? 'textbook';
    const width = typeof args?.width === 'number' && args.width > 160 ? args.width : 880;
    const parts = await loadDomains(domains);
    const audit = auditFigureGeometry(spec, parts, {width});
    const svg = await renderFigureToSvg(spec, {domains, theme, width});
    let savedTo: string | undefined;
    if (typeof args?.outputPath === 'string' && args.outputPath.trim()) {
      savedTo = resolve(args.outputPath.trim());
      await mkdir(dirname(savedTo), {recursive: true});
      await writeFile(savedTo, svg, 'utf8');
    }
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          savedTo,
          audit,
          svg: savedTo ? `Saved ${svg.length} bytes to ${savedTo}` : svg,
        }, null, 2),
      }],
    };
  }

  throw new Error(`Unknown MCP tool: ${name}`);
}

/**
 * Start a standard JSON-RPC 2.0 stdio Model Context Protocol (MCP) server
 * supporting both newline-delimited JSON-RPC and Content-Length framed transports.
 */
export function startMcpServer(): void {
  let framedMode = false;
  let buffer = Buffer.alloc(0);

  const send = (payload: Record<string, unknown>) => {
    const json = JSON.stringify(payload);
    if (framedMode) {
      const len = Buffer.byteLength(json, 'utf8');
      process.stdout.write(`Content-Length: ${len}\r\n\r\n${json}`);
    } else {
      process.stdout.write(json + '\n');
    }
  };

  const dispatch = async (msg: any) => {
    if (!msg || typeof msg !== 'object') return;
    const {id, method, params} = msg;
    if (id === undefined) return; // notification (e.g. notifications/initialized)

    try {
      if (method === 'initialize') {
        send({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: params?.protocolVersion || '2024-11-05',
            capabilities: {tools: {}},
            serverInfo: {name: '@confocal/open-scientific-ui', version: '0.2.0'},
          },
        });
        return;
      }
      if (method === 'ping') {
        send({jsonrpc: '2.0', id, result: {}});
        return;
      }
      if (method === 'tools/list') {
        send({jsonrpc: '2.0', id, result: {tools: MCP_TOOLS}});
        return;
      }
      if (method === 'tools/call') {
        const result = await handleToolCall(String(params?.name ?? ''), params?.arguments ?? {});
        send({jsonrpc: '2.0', id, result});
        return;
      }
      send({
        jsonrpc: '2.0',
        id,
        error: {code: -32601, message: `Method not found: ${method}`},
      });
    } catch (err: any) {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{type: 'text', text: String(err?.message ?? err)}],
        },
      });
    }
  };

  process.stdin.on('data', (chunk: Buffer) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length > 0) {
      const head = buffer.subarray(0, Math.min(32, buffer.length)).toString('utf8');
      if (head.startsWith('Content-Length:')) {
        framedMode = true;
        const sepIdx = buffer.indexOf('\r\n\r\n');
        if (sepIdx < 0) break;
        const headerStr = buffer.subarray(0, sepIdx).toString('utf8');
        const m = headerStr.match(/Content-Length:\s*(\d+)/i);
        const bodyLen = m ? Number(m[1]) : 0;
        const totalLen = sepIdx + 4 + bodyLen;
        if (buffer.length < totalLen) break;
        const body = buffer.subarray(sepIdx + 4, totalLen).toString('utf8');
        buffer = buffer.subarray(totalLen);
        try {
          void dispatch(JSON.parse(body));
        } catch {
          // ignore malformed frame
        }
      } else {
        const nl = buffer.indexOf('\n');
        if (nl < 0) break;
        const line = buffer.subarray(0, nl).toString('utf8').trim();
        buffer = buffer.subarray(nl + 1);
        if (!line) continue;
        try {
          void dispatch(JSON.parse(line));
        } catch {
          // ignore malformed line
        }
      }
    }
  });
}
