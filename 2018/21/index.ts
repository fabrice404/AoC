// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

/**
 * The program (reverse engineered) loops generating values in a register and
 * halts when that value equals register 0 (instruction 28: eqrr X 0 Y).
 * This replays the generator natively using the constants from the input.
 */
export default class Puzzle extends AoCPuzzle {
  private *values(): Generator<number> {
    const instructions = this.lines.slice(1).map((l) => l.split(" "));
    const seed = +instructions[7][1]; // seti <seed> _ r
    const multiplier = +instructions[11][2]; // muli r <multiplier> r

    let r5 = 0;
    for (;;) {
      let r3 = r5 | 0x10000;
      r5 = seed;
      for (;;) {
        r5 = (((r5 + (r3 & 0xff)) & 0xffffff) * multiplier) & 0xffffff;
        if (r3 < 256) {
          break;
        }
        r3 = Math.floor(r3 / 256);
      }
      yield r5;
    }
  }

  public async part1(): Promise<string | number> {
    return this.values().next().value!;
  }

  public async part2(): Promise<string | number> {
    const seen = new Set<number>();
    let last = 0;
    for (const v of this.values()) {
      if (seen.has(v)) {
        return last;
      }
      seen.add(v);
      last = v;
    }
    return last;
  }
}
