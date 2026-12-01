// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

// The MONAD program is 14 blocks of 18 instructions. Blocks with "div z 1" push w + B on a
// base-26 stack, blocks with "div z 26" pop it and only avoid pushing again when
// w_pop = w_push + B_push + A_pop. z ends at 0 only if every pop matches its push.
export default class Puzzle extends AoCPuzzle {
  private solve(largest: boolean): string {
    const digits = new Array(14).fill(0);
    const stack: [number, number][] = [];

    for (let i = 0; i < 14; i += 1) {
      const block = this.lines.slice(i * 18, (i + 1) * 18);
      const div = +block[4].split(" ")[2];
      const a = +block[5].split(" ")[2];
      const b = +block[15].split(" ")[2];

      if (div === 1) {
        stack.push([i, b]);
      } else {
        const [j, bj] = stack.pop()!;
        const diff = bj + a; // digits[i] = digits[j] + diff
        digits[j] = largest ? Math.min(9, 9 - diff) : Math.max(1, 1 - diff);
        digits[i] = digits[j] + diff;
      }
    }
    return digits.join("");
  }

  public async part1(): Promise<string | number> {
    return this.solve(true);
  }

  public async part2(): Promise<string | number> {
    return this.solve(false);
  }
}
