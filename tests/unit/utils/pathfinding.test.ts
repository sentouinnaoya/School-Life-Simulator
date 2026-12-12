import { findGridPath } from '@/game/utils/pathfinding';

describe('A* Grid Pathfinding', () => {
  it('finds shortest path around an obstacle wall', () => {
    const grid = [
      [false, false, false, false, false],
      [false, true, true, true, false],
      [false, false, false, false, false],
    ];
    const path = findGridPath(grid, { x: 2, y: 0 }, { x: 2, y: 2 });
    expect(path.length).toBeGreaterThan(2);
    expect(path[path.length - 1]).toEqual({ x: 2, y: 2 });
    // Ensure no step lands on a blocked cell
    for (const step of path) {
      expect(grid[step.y]?.[step.x]).toBe(false);
    }
  });

  it('returns empty array when already at goal or unreachable', () => {
    const grid = [
      [false, true, false],
      [true, true, false],
    ];
    expect(findGridPath(grid, { x: 0, y: 0 }, { x: 0, y: 0 })).toEqual([]);
    expect(findGridPath(grid, { x: 0, y: 0 }, { x: 2, y: 0 })).toEqual([]);
  });
});
