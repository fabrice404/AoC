// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

const MOD = 20201227;

export default class Puzzle extends AoCPuzzle {
  public async part1(): Promise<string | number> {
    const [card, door] = this.lines.map(Number);

    let value = 1;
    let loop = 0;
    while (value !== card) {
      value = (value * 7) % MOD;
      loop += 1;
    }

    let key = 1;
    for (let i = 0; i < loop; i += 1) {
      key = (key * door) % MOD;
    }
    return key;
  }

  public async part2(): Promise<string | number> {
    return "Merry Christmas!";
  }
}
