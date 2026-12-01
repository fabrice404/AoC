// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

// axial coordinates
const DIRECTIONS: Record<string, [number, number]> = {
  e: [1, 0],
  ne: [1, -1],
  nw: [0, -1],
  se: [0, 1],
  sw: [-1, 1],
  w: [-1, 0],
};

export default class Puzzle extends AoCPuzzle {
  private initial(): Set<string> {
    const black = new Set<string>();
    this.lines.forEach((line) => {
      let q = 0;
      let r = 0;
      for (const d of line.match(/e|w|ne|nw|se|sw/g)!) {
        q += DIRECTIONS[d][0];
        r += DIRECTIONS[d][1];
      }
      const key = `${q},${r}`;
      if (black.has(key)) {
        black.delete(key);
      } else {
        black.add(key);
      }
    });
    return black;
  }

  public async part1(): Promise<string | number> {
    return this.initial().size;
  }

  public async part2(): Promise<string | number> {
    let black = this.initial();
    for (let day = 0; day < 100; day += 1) {
      const counts = new Map<string, number>();
      black.forEach((key) => {
        const [q, r] = key.split(",").map(Number);
        Object.values(DIRECTIONS).forEach(([dq, dr]) => {
          const k = `${q + dq},${r + dr}`;
          counts.set(k, (counts.get(k) || 0) + 1);
        });
      });
      const next = new Set<string>();
      counts.forEach((n, k) => {
        if (n === 2 || (n === 1 && black.has(k))) {
          next.add(k);
        }
      });
      black = next;
    }
    return black.size;
  }
}
