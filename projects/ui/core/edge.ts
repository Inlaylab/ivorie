export interface IvBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** An SVG curve from one box to another: it leaves and arrives at the sides that face each other. */
export function ivEdgePath(from: IvBox, to: IvBox): string {
  const dx = to.x + to.width / 2 - (from.x + from.width / 2);
  const dy = to.y + to.height / 2 - (from.y + from.height / 2);
  if (Math.abs(dx) >= Math.abs(dy)) {
    const x1 = round(from.x + (dx >= 0 ? from.width : 0));
    const x2 = round(to.x + (dx >= 0 ? 0 : to.width));
    const y1 = round(from.y + from.height / 2);
    const y2 = round(to.y + to.height / 2);
    const mid = round((x1 + x2) / 2);
    return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
  }
  const y1 = round(from.y + (dy >= 0 ? from.height : 0));
  const y2 = round(to.y + (dy >= 0 ? 0 : to.height));
  const x1 = round(from.x + from.width / 2);
  const x2 = round(to.x + to.width / 2);
  const mid = round((y1 + y2) / 2);
  return `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`;
}
