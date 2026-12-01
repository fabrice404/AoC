// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

type Vec = [number, number, number];

// The 24 proper rotations of a 3D vector.
const ROTATIONS: ((v: Vec) => Vec)[] = (() => {
  const result: ((v: Vec) => Vec)[] = [];
  const perms = [
    [0, 1, 2, 1],
    [0, 2, 1, -1],
    [1, 0, 2, -1],
    [1, 2, 0, 1],
    [2, 0, 1, 1],
    [2, 1, 0, -1],
  ];
  for (const [a, b, c, parity] of perms) {
    for (const sx of [1, -1]) {
      for (const sy of [1, -1]) {
        for (const sz of [1, -1]) {
          if (sx * sy * sz * parity === 1) {
            result.push((v) => [sx * v[a], sy * v[b], sz * v[c]]);
          }
        }
      }
    }
  }
  return result;
})();

export default class Puzzle extends AoCPuzzle {
  private positions: Vec[] = [];

  private match(ref: Vec[], other: Vec[]): { offset: Vec; points: Vec[] } | null {
    for (const rot of ROTATIONS) {
      const rotated = other.map(rot);
      const counts = new Map<string, number>();
      for (const a of ref) {
        for (const b of rotated) {
          const key = `${a[0] - b[0]},${a[1] - b[1]},${a[2] - b[2]}`;
          const c = (counts.get(key) || 0) + 1;
          counts.set(key, c);
          if (c >= 12) {
            const offset = key.split(",").map(Number) as Vec;
            return { offset, points: rotated.map((p) => [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]]) };
          }
        }
      }
    }
    return null;
  }

  private solve(): Set<string> {
    const scanners: Vec[][] = this.input.split(/\n\n/).map((block) =>
      block
        .split("\n")
        .slice(1)
        .map((l) => l.split(",").map(Number) as Vec),
    );

    const beacons = new Set(scanners[0].map((v) => v.join(",")));
    const placed: Vec[][] = [scanners[0]];
    this.positions = [[0, 0, 0]];
    const remaining = new Set(scanners.keys());
    remaining.delete(0);
    const queue = [0];

    while (queue.length) {
      const ref = placed[queue.shift()!];
      for (const idx of [...remaining]) {
        const match = this.match(ref, scanners[idx]);
        if (match) {
          remaining.delete(idx);
          placed[idx] = match.points;
          this.positions.push(match.offset);
          match.points.forEach((p) => beacons.add(p.join(",")));
          queue.push(idx);
        }
      }
    }
    return beacons;
  }

  public async part1(): Promise<string | number> {
    return this.solve().size;
  }

  public async part2(): Promise<string | number> {
    this.solve();
    let max = 0;
    for (const a of this.positions) {
      for (const b of this.positions) {
        max = Math.max(max, Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]));
      }
    }
    return max;
  }
}
