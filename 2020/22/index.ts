// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private decks(): number[][] {
    return this.input.split(/\n\n/).map((block) => block.split("\n").slice(1).map(Number));
  }

  private recursive(d1: number[], d2: number[]): 1 | 2 {
    const seen = new Set<string>();
    while (d1.length && d2.length) {
      const key = `${d1.join(",")}|${d2.join(",")}`;
      if (seen.has(key)) {
        return 1;
      }
      seen.add(key);
      const a = d1.shift()!;
      const b = d2.shift()!;
      let winner: 1 | 2;
      if (d1.length >= a && d2.length >= b) {
        winner = this.recursive(d1.slice(0, a), d2.slice(0, b));
      } else {
        winner = a > b ? 1 : 2;
      }
      if (winner === 1) {
        d1.push(a, b);
      } else {
        d2.push(b, a);
      }
    }
    return d1.length ? 1 : 2;
  }

  private score(deck: number[]): number {
    return deck.reduce((acc, card, i) => acc + card * (deck.length - i), 0);
  }

  public async part1(): Promise<string | number> {
    const [d1, d2] = this.decks();
    while (d1.length && d2.length) {
      const a = d1.shift()!;
      const b = d2.shift()!;
      if (a > b) {
        d1.push(a, b);
      } else {
        d2.push(b, a);
      }
    }
    return this.score(d1.length ? d1 : d2);
  }

  public async part2(): Promise<string | number> {
    const [d1, d2] = this.decks();
    return this.score(this.recursive(d1, d2) === 1 ? d1 : d2);
  }
}
