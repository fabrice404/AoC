// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private starts(): number[] {
    return this.lines.map((l) => +l.split(": ")[1]);
  }

  public async part1(): Promise<string | number> {
    const pos = this.starts();
    const score = [0, 0];
    let rolls = 0;
    let player = 0;
    while (true) {
      let move = 0;
      for (let i = 0; i < 3; i += 1) {
        move += (rolls % 100) + 1;
        rolls += 1;
      }
      pos[player] = ((pos[player] + move - 1) % 10) + 1;
      score[player] += pos[player];
      if (score[player] >= 1000) return score[1 - player] * rolls;
      player = 1 - player;
    }
  }

  public async part2(): Promise<string | number> {
    // number of ways to roll each total with three 3-sided dice
    const freq = [0, 0, 0, 1, 3, 6, 7, 6, 3, 1];
    const memo = new Map<string, [number, number]>();

    // wins for [player to move, other player]
    const play = (p1: number, s1: number, p2: number, s2: number): [number, number] => {
      const key = `${p1},${s1},${p2},${s2}`;
      if (memo.has(key)) return memo.get(key)!;
      const wins: [number, number] = [0, 0];
      for (let roll = 3; roll <= 9; roll += 1) {
        const np = ((p1 + roll - 1) % 10) + 1;
        const ns = s1 + np;
        if (ns >= 21) {
          wins[0] += freq[roll];
        } else {
          const [w2, w1] = play(p2, s2, np, ns);
          wins[0] += w1 * freq[roll];
          wins[1] += w2 * freq[roll];
        }
      }
      memo.set(key, wins);
      return wins;
    };

    const [a, b] = this.starts();
    return Math.max(...play(a, 0, b, 0));
  }
}
