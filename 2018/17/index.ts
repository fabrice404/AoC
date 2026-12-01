// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private counts?: { flowing: number; settled: number };

  private simulate(): { flowing: number; settled: number } {
    if (this.counts) {
      return this.counts;
    }
    const clay = new Set<string>();
    let minY = Infinity;
    let maxY = 0;
    for (const line of this.lines) {
      const [, axis, a, b, c] = line.match(/([xy])=(\d+), [xy]=(\d+)\.\.(\d+)/)!.map((v, i) => (i === 1 ? v : +v)) as [string, string, number, number, number];
      for (let i = b; i <= c; i += 1) {
        const [x, y] = axis === "x" ? [a, i] : [i, a];
        clay.add(`${x},${y}`);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }

    // "|" flowing water, "~" settled water
    const water = new Map<string, string>();
    const blocked = (x: number, y: number) => clay.has(`${x},${y}`) || water.get(`${x},${y}`) === "~";

    // returns true if water at (x, y) ends up settled (doesn't escape)
    const fill = (x: number, y: number): boolean => {
      const key = `${x},${y}`;
      if (y > maxY) {
        return false;
      }
      if (clay.has(key)) {
        return true;
      }
      if (water.has(key)) {
        return water.get(key) === "~";
      }
      water.set(key, "|");

      if (!fill(x, y + 1)) {
        return false;
      }

      // spread horizontally
      const spread = (dx: number): [number, boolean] => {
        let cx = x;
        for (;;) {
          const nx = cx + dx;
          if (clay.has(`${nx},${y}`)) {
            return [cx, true];
          }
          water.set(`${nx},${y}`, "|");
          cx = nx;
          if (!blocked(cx, y + 1) && !fill(cx, y + 1)) {
            return [cx, false];
          }
        }
      };
      const [left, leftWall] = spread(-1);
      const [right, rightWall] = spread(1);
      if (leftWall && rightWall) {
        for (let cx = left; cx <= right; cx += 1) {
          water.set(`${cx},${y}`, "~");
        }
        return true;
      }
      return false;
    };

    fill(500, 0);

    let flowing = 0;
    let settled = 0;
    for (const [key, v] of water) {
      const y = +key.split(",")[1];
      if (y >= minY && y <= maxY) {
        if (v === "~") {
          settled += 1;
        } else {
          flowing += 1;
        }
      }
    }
    this.counts = { flowing, settled };
    return this.counts;
  }

  public async part1(): Promise<string | number> {
    const { flowing, settled } = this.simulate();
    return flowing + settled;
  }

  public async part2(): Promise<string | number> {
    return this.simulate().settled;
  }
}
