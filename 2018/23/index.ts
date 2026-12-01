// Written by Claude (Claude Code, Opus 5.5)

import { BinaryHeap } from "../../helpers/structures";
import AoCPuzzle from "../../puzzle";

interface Bot {
  r: number;
  x: number;
  y: number;
  z: number;
}

// distance from v to the integer range [lo, hi]
const axisDistance = (v: number, lo: number, hi: number) => (v < lo ? lo - v : v > hi ? v - hi : 0);

export default class Puzzle extends AoCPuzzle {
  private bots(): Bot[] {
    return this.lines.map((line) => {
      const [x, y, z, r] = line.match(/-?\d+/g)!.map(Number);
      return { r, x, y, z };
    });
  }

  public async part1(): Promise<string | number> {
    const bots = this.bots();
    const strongest = bots.reduce((a, b) => (b.r > a.r ? b : a));
    return bots.filter((b) => Math.abs(b.x - strongest.x) + Math.abs(b.y - strongest.y) + Math.abs(b.z - strongest.z) <= strongest.r).length;
  }

  public async part2(): Promise<string | number> {
    const bots = this.bots();

    // octree search: boxes ordered by (most bots in range, closest to origin, smallest)
    const evaluate = (x: number, y: number, z: number, size: number) => {
      const [hx, hy, hz] = [x + size - 1, y + size - 1, z + size - 1];
      const count = bots.filter((b) => axisDistance(b.x, x, hx) + axisDistance(b.y, y, hy) + axisDistance(b.z, z, hz) <= b.r).length;
      const dist = axisDistance(0, x, hx) + axisDistance(0, y, hy) + axisDistance(0, z, hz);
      return { count, dist, size, x, y, z };
    };

    let size = 1;
    const extent = Math.max(...bots.flatMap((b) => [Math.abs(b.x), Math.abs(b.y), Math.abs(b.z)]).map((v) => v + 1));
    while (size < 2 * extent) {
      size *= 2;
    }

    type Box = ReturnType<typeof evaluate>;
    // BinaryHeap is a min-heap on a single number: encode the tuple ordering
    const heap = new BinaryHeap((b: Box) => -b.count * 1e12 + b.dist * 64 + Math.log2(b.size));
    heap.push(evaluate(-size / 2, -size / 2, -size / 2, size));
    while (heap.size() > 0) {
      const box = heap.pop() as Box;
      if (box.size === 1) {
        return box.dist;
      }
      const half = box.size / 2;
      for (const dx of [0, half]) {
        for (const dy of [0, half]) {
          for (const dz of [0, half]) {
            heap.push(evaluate(box.x + dx, box.y + dy, box.z + dz, half));
          }
        }
      }
    }
    return -1;
  }
}
