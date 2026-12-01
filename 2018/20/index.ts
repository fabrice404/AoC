// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

const MOVES: Record<string, [number, number]> = { E: [1, 0], N: [0, -1], S: [0, 1], W: [-1, 0] };

export default class Puzzle extends AoCPuzzle {
  private distances(): number[] {
    // walking the regex: the distance to a room is the shortest distance seen
    const dist = new Map<string, number>([["0,0", 0]]);
    const stack: [number, number][] = [];
    let x = 0;
    let y = 0;
    for (const c of this.input.trim()) {
      if (c in MOVES) {
        const d = dist.get(`${x},${y}`)! + 1;
        x += MOVES[c][0];
        y += MOVES[c][1];
        const key = `${x},${y}`;
        if (!dist.has(key) || dist.get(key)! > d) {
          dist.set(key, d);
        }
      } else if (c === "(") {
        stack.push([x, y]);
      } else if (c === "|") {
        [x, y] = stack[stack.length - 1];
      } else if (c === ")") {
        [x, y] = stack.pop()!;
      }
    }
    return [...dist.values()];
  }

  public async part1(): Promise<string | number> {
    return Math.max(...this.distances());
  }

  public async part2(): Promise<string | number> {
    return this.distances().filter((d) => d >= 1000).length;
  }
}
