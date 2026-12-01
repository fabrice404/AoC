// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  public async part1(): Promise<string | number> {
    const points = this.lines.map((line) => line.split(",").map(Number));
    // union-find
    const parent = points.map((_, i) => i);
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        if (points[i].reduce((s, v, k) => s + Math.abs(v - points[j][k]), 0) <= 3) {
          parent[find(i)] = find(j);
        }
      }
    }
    return new Set(points.map((_, i) => find(i))).size;
  }

  public async part2(): Promise<string | number> {
    return "Merry Christmas!";
  }
}
