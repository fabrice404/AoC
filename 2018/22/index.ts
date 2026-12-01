// Written by Claude (Claude Code, Opus 5.5)

import { BinaryHeap } from "../../helpers/structures";
import AoCPuzzle from "../../puzzle";

// tools: 0 = neither, 1 = torch, 2 = climbing gear; a tool is allowed in a region iff tool !== type
const TORCH = 1;

export default class Puzzle extends AoCPuzzle {
  private depth = 0;

  private erosion: number[][] = [];

  private target = { x: 0, y: 0 };

  private parse() {
    this.depth = +this.lines[0].split(" ")[1];
    const [x, y] = this.lines[1].split(" ")[1].split(",").map(Number);
    this.target = { x, y };
    this.erosion = [];
  }

  private type(x: number, y: number): number {
    for (let yy = this.erosion.length; yy <= y; yy += 1) {
      this.erosion.push([]);
    }
    const row = this.erosion[y];
    for (let xx = row.length; xx <= x; xx += 1) {
      let index: number;
      if ((xx === 0 && y === 0) || (xx === this.target.x && y === this.target.y)) {
        index = 0;
      } else if (y === 0) {
        index = xx * 16807;
      } else if (xx === 0) {
        index = y * 48271;
      } else {
        this.type(xx, y - 1);
        index = row[xx - 1] * this.erosion[y - 1][xx];
      }
      row.push((index + this.depth) % 20183);
    }
    return row[x] % 3;
  }

  public async part1(): Promise<string | number> {
    this.parse();
    let risk = 0;
    for (let y = 0; y <= this.target.y; y += 1) {
      for (let x = 0; x <= this.target.x; x += 1) {
        risk += this.type(x, y);
      }
    }
    return risk;
  }

  public async part2(): Promise<string | number> {
    this.parse();
    const best = new Map<string, number>();
    const heap = new BinaryHeap((n: number[]) => n[0]);
    heap.push([0, 0, 0, TORCH]);
    while (heap.size() > 0) {
      const [time, x, y, tool] = heap.pop() as number[];
      if (x === this.target.x && y === this.target.y && tool === TORCH) {
        return time;
      }
      const key = `${x},${y},${tool}`;
      if (best.has(key) && best.get(key)! <= time) {
        continue;
      }
      best.set(key, time);

      const type = this.type(x, y);
      for (let t = 0; t < 3; t += 1) {
        if (t !== tool && t !== type) {
          heap.push([time + 7, x, y, t]);
        }
      }
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && this.type(nx, ny) !== tool) {
          heap.push([time + 1, nx, ny, tool]);
        }
      }
    }
    return -1;
  }
}
