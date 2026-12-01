// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

// A snailfish number is stored flat: each regular number with its nesting depth.
type Token = { depth: number; value: number };

export default class Puzzle extends AoCPuzzle {
  private add(a: Token[], b: Token[]): Token[] {
    const result = [...a, ...b].map((t) => ({ depth: t.depth + 1, value: t.value }));
    this.reduce(result);
    return result;
  }

  private explode(n: Token[]): boolean {
    for (let i = 0; i < n.length - 1; i += 1) {
      if (n[i].depth > 4 && n[i].depth === n[i + 1].depth) {
        if (i > 0) n[i - 1].value += n[i].value;
        if (i + 2 < n.length) n[i + 2].value += n[i + 1].value;
        n.splice(i, 2, { depth: n[i].depth - 1, value: 0 });
        return true;
      }
    }
    return false;
  }

  private magnitude(n: Token[]): number {
    const stack = n.map((t) => ({ ...t }));
    while (stack.length > 1) {
      for (let i = 0; i < stack.length - 1; i += 1) {
        if (stack[i].depth === stack[i + 1].depth) {
          stack.splice(i, 2, { depth: stack[i].depth - 1, value: 3 * stack[i].value + 2 * stack[i + 1].value });
          break;
        }
      }
    }
    return stack[0].value;
  }

  private parse(line: string): Token[] {
    const tokens: Token[] = [];
    let depth = 0;
    for (const m of line.matchAll(/\[|\]|\d+/g)) {
      if (m[0] === "[") depth += 1;
      else if (m[0] === "]") depth -= 1;
      else tokens.push({ depth, value: +m[0] });
    }
    return tokens;
  }

  private reduce(n: Token[]) {
    while (this.explode(n) || this.split(n)) {
      // keep reducing
    }
  }

  private split(n: Token[]): boolean {
    const i = n.findIndex((t) => t.value >= 10);
    if (i < 0) return false;
    const { depth, value } = n[i];
    n.splice(i, 1, { depth: depth + 1, value: Math.floor(value / 2) }, { depth: depth + 1, value: Math.ceil(value / 2) });
    return true;
  }

  public async part1(): Promise<string | number> {
    const numbers = this.lines.map((l) => this.parse(l));
    return this.magnitude(numbers.reduce((acc, n) => this.add(acc, n)));
  }

  public async part2(): Promise<string | number> {
    const numbers = this.lines.map((l) => this.parse(l));
    let max = 0;
    for (let i = 0; i < numbers.length; i += 1) {
      for (let j = 0; j < numbers.length; j += 1) {
        if (i !== j) max = Math.max(max, this.magnitude(this.add(numbers[i], numbers[j])));
      }
    }
    return max;
  }
}
