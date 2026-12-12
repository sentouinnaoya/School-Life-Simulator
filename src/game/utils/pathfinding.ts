export interface GridPoint {
  x: number;
  y: number;
}

/**
 * Pure 4-directional A* pathfinder on a boolean blocked grid (true = blocked).
 */
export function findGridPath(
  blocked: boolean[][],
  start: GridPoint,
  goal: GridPoint,
  maxSteps = 400,
): GridPoint[] {
  const rows = blocked.length;
  const cols = blocked[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return [];
  if (start.x === goal.x && start.y === goal.y) return [];

  const inBounds = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows;
  if (!inBounds(start.x, start.y) || !inBounds(goal.x, goal.y)) return [];

  const key = (x: number, y: number) => `${x},${y}`;
  const heuristic = (a: GridPoint, b: GridPoint) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  const open: Array<{ p: GridPoint; f: number; g: number }> = [
    { p: start, f: heuristic(start, goal), g: 0 },
  ];
  const gScore = new Map<string, number>([[key(start.x, start.y), 0]]);
  const cameFrom = new Map<string, GridPoint>();
  const closed = new Set<string>();

  const dirs: GridPoint[] = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  let iterations = 0;
  while (open.length > 0 && iterations < maxSteps) {
    iterations++;
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    const ck = key(current.p.x, current.p.y);
    if (closed.has(ck)) continue;
    closed.add(ck);

    if (current.p.x === goal.x && current.p.y === goal.y) {
      const path: GridPoint[] = [];
      let cur: GridPoint | undefined = current.p;
      while (cur && !(cur.x === start.x && cur.y === start.y)) {
        path.push(cur);
        cur = cameFrom.get(key(cur.x, cur.y));
      }
      path.reverse();
      return path;
    }

    for (const d of dirs) {
      const nx = current.p.x + d.x;
      const ny = current.p.y + d.y;
      if (!inBounds(nx, ny)) continue;
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      // Allow stepping onto goal even if flagged, otherwise check blocked
      const isGoal = nx === goal.x && ny === goal.y;
      if (!isGoal && blocked[ny]?.[nx]) continue;

      const tentativeG = current.g + 1;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, tentativeG);
        cameFrom.set(nk, current.p);
        open.push({
          p: { x: nx, y: ny },
          g: tentativeG,
          f: tentativeG + heuristic({ x: nx, y: ny }, goal),
        });
      }
    }
  }

  return [];
}
