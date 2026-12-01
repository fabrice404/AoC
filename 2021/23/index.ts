// Written by Claude (Claude Code, Opus 5.5)

import { BinaryHeap } from "../../helpers/structures";
import AoCPuzzle from "../../puzzle";

const COST: Record<string, number> = { A: 1, B: 10, C: 100, D: 1000 };
const ROOM_X = [2, 4, 6, 8];
const HALL_STOPS = [0, 1, 3, 5, 7, 9, 10];

// State string: 11 hallway cells followed by the rooms, room by room, top to bottom.
export default class Puzzle extends AoCPuzzle {
  private moves(state: string, depth: number): [string, number][] {
    const result: [string, number][] = [];
    const hall = state.slice(0, 11);
    const room = (r: number) => state.slice(11 + r * depth, 11 + (r + 1) * depth);
    const set = (s: string, i: number, c: string) => s.slice(0, i) + c + s.slice(i + 1);
    const hallClear = (from: number, to: number) => {
      const [a, b] = from < to ? [from + 1, to] : [to, from - 1];
      for (let x = a; x <= b; x += 1) if (hall[x] !== ".") return false;
      return true;
    };

    // hallway -> destination room
    for (let x = 0; x < 11; x += 1) {
      const c = hall[x];
      if (c === ".") continue;
      const r = c.charCodeAt(0) - 65;
      const content = room(r);
      if ([...content].some((v) => v !== "." && v !== c)) continue;
      if (!hallClear(x, ROOM_X[r])) continue;
      const slot = content.lastIndexOf(".");
      const steps = Math.abs(x - ROOM_X[r]) + slot + 1;
      result.push([set(set(state, x, "."), 11 + r * depth + slot, c), steps * COST[c]]);
    }

    // room -> hallway
    for (let r = 0; r < 4; r += 1) {
      const content = room(r);
      const target = String.fromCharCode(65 + r);
      if ([...content].every((v) => v === "." || v === target)) continue;
      const slot = [...content].findIndex((v) => v !== ".");
      const c = content[slot];
      for (const x of HALL_STOPS) {
        if (!this.pathFree(hall, ROOM_X[r], x)) continue;
        const steps = Math.abs(x - ROOM_X[r]) + slot + 1;
        result.push([set(set(state, 11 + r * depth + slot, "."), x, c), steps * COST[c]]);
      }
    }
    return result;
  }

  private pathFree(hall: string, from: number, to: number): boolean {
    const [a, b] = from < to ? [from, to] : [to, from];
    for (let x = a; x <= b; x += 1) if (hall[x] !== ".") return false;
    return true;
  }

  private rows(): string[][] {
    return this.lines.map((l) => l.match(/[A-D]/g)).filter(Boolean) as string[][];
  }

  private solve(rows: string[][]): number {
    const depth = rows.length;
    let start = ".".repeat(11);
    for (let r = 0; r < 4; r += 1) start += rows.map((row) => row[r]).join("");
    const goal = ".".repeat(11) + ["A", "B", "C", "D"].map((c) => c.repeat(depth)).join("");

    const dist = new Map<string, number>([[start, 0]]);
    const heap = new BinaryHeap((n: [string, number]) => n[1]);
    heap.push([start, 0]);
    while (heap.size() > 0) {
      const [state, cost] = heap.pop();
      if (state === goal) return cost;
      if (cost > dist.get(state)!) continue;
      for (const [next, c] of this.moves(state, depth)) {
        const nc = cost + c;
        if (nc < (dist.get(next) ?? Infinity)) {
          dist.set(next, nc);
          heap.push([next, nc]);
        }
      }
    }
    return -1;
  }

  public async part1(): Promise<string | number> {
    return this.solve(this.rows());
  }

  public async part2(): Promise<string | number> {
    const rows = this.rows();
    return this.solve([rows[0], ["D", "C", "B", "A"], ["D", "B", "A", "C"], rows[1]]);
  }
}
