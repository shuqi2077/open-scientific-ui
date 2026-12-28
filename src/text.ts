// Use the same font and metrics for SVG output and node/edge sizing.
export const font = 'system-ui, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
let context: CanvasRenderingContext2D | null | undefined;
function measure(text: string, size: number) {
  if (context === undefined && typeof document !== 'undefined') {
    context = document.createElement('canvas').getContext('2d');
  }
  if (context) {
    context.font = `600 ${size}px ${font}`;
    return context.measureText(text).width;
  }
  return Array.from(text).reduce((sum,c) => sum + size * (c.charCodeAt(0) > 255 ? 1 : .68), 0);
}

const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : undefined;

const noLineStart = /^[，。、；：！？）》】」』.,;:!?)\]]$/u;
const noLineEnd = /[(\[{（【「『《]$/u;

export function typeset(text: string, limit: number, size = 15) {
  const lines: string[] = [];
  const advance = Math.ceil(size*1.38);
  for (const paragraph of text.trim().split(/\r?\n/)) {
    let line = '';
    const append = (piece: string) => {
      if (line && !noLineStart.test(piece) && measure(line + piece, size) > limit) {
        const trailing = line.match(noLineEnd)?.[0] ?? '';
        const head = trailing ? line.slice(0, -trailing.length).trimEnd() : line.trimEnd();
        if (head) lines.push(head);
        line = trailing + piece.trimStart();
        return;
      }
      line += line ? piece : piece.trimStart();
    };
    for (const token of paragraph.match(/\s+|[\p{Script=Latin}\p{Number}_-]+|[^\s\p{Script=Latin}\p{Number}_-]+/gu) ?? []) {
      if (measure(token,size) <= limit && /^[\s\p{Script=Latin}\p{Number}_-]+$/u.test(token)) {
        append(token);
      } else {
        const chars = segmenter ? Array.from(segmenter.segment(token), s => s.segment) : Array.from(token);
        chars.forEach(append);
      }
    }
    if (line || text.trim()) lines.push(line.trimEnd());
  }
  return {
    lines, size, advance, height: advance*lines.length,
    width: Math.ceil(lines.reduce((w,line) => Math.max(w, measure(line, size)), 0)),
  };
}
