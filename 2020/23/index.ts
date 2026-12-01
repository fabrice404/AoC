// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  // next[label] = label of the cup clockwise of it
  private play(total: number, moves: number): Int32Array {
    const labels = this.input.trim().split("").map(Number);
    for (let i = labels.length + 1; i <= total; i += 1) {
      labels.push(i);
    }
    const next = new Int32Array(total + 1);
    labels.forEach((l, i) => {
      next[l] = labels[(i + 1) % labels.length];
    });

    let current = labels[0];
    for (let m = 0; m < moves; m += 1) {
      const a = next[current];
      const b = next[a];
      const c = next[b];
      next[current] = next[c];

      let dest = current;
      do {
        dest = dest === 1 ? total : dest - 1;
      } while (dest === a || dest === b || dest === c);

      next[c] = next[dest];
      next[dest] = a;
      current = next[current];
    }
    return next;
  }

  public async part1(): Promise<string | number> {
    const next = this.play(9, 100);
    let result = "";
    for (let c = next[1]; c !== 1; c = next[c]) {
      result += c;
    }
    return result;
  }

  public async part2(): Promise<string | number> {
    const next = this.play(1_000_000, 10_000_000);
    return next[1] * next[next[1]];
  }
}
