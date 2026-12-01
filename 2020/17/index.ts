// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private run(dims: number): number {
    let active = new Set<string>();
    this.lines.forEach((line, y) =>
      line.split("").forEach((c, x) => {
        if (c === "#") {
          active.add([x, y, ...Array(dims - 2).fill(0)].join(","));
        }
      }),
    );

    const offsets: number[][] = [[]];
    for (let d = 0; d < dims; d += 1) {
      const next: number[][] = [];
      offsets.forEach((o) => [-1, 0, 1].forEach((v) => next.push([...o, v])));
      offsets.splice(0, offsets.length, ...next);
    }
    const neighbors = offsets.filter((o) => o.some((v) => v !== 0));

    for (let cycle = 0; cycle < 6; cycle += 1) {
      const counts = new Map<string, number>();
      active.forEach((key) => {
        const p = key.split(",").map(Number);
        neighbors.forEach((o) => {
          const k = p.map((v, i) => v + o[i]).join(",");
          counts.set(k, (counts.get(k) || 0) + 1);
        });
      });
      const next = new Set<string>();
      counts.forEach((n, k) => {
        if (n === 3 || (n === 2 && active.has(k))) {
          next.add(k);
        }
      });
      active = next;
    }
    return active.size;
  }

  public async part1(): Promise<string | number> {
    return this.run(3);
  }

  public async part2(): Promise<string | number> {
    return this.run(4);
  }
}
