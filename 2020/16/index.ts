// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

type Rule = { name: string; ranges: number[][] };

export default class Puzzle extends AoCPuzzle {
  private matches(rule: Rule, v: number) {
    return rule.ranges.some(([a, b]) => v >= a && v <= b);
  }

  private parse() {
    const [rulesBlock, mineBlock, nearbyBlock] = this.input.split(/\n\n/);
    const rules: Rule[] = rulesBlock.split("\n").map((line) => {
      const [name, rest] = line.split(": ");
      return { name, ranges: rest.split(" or ").map((r) => r.split("-").map(Number)) };
    });
    const mine = mineBlock.split("\n")[1].split(",").map(Number);
    const nearby = nearbyBlock
      .split("\n")
      .slice(1)
      .map((l) => l.split(",").map(Number));
    return { mine, nearby, rules };
  }

  public async part1(): Promise<string | number> {
    const { nearby, rules } = this.parse();
    return nearby
      .flat()
      .filter((v) => !rules.some((r) => this.matches(r, v)))
      .reduce((a, b) => a + b, 0);
  }

  public async part2(): Promise<string | number> {
    const { mine, nearby, rules } = this.parse();
    const valid = nearby.filter((t) => t.every((v) => rules.some((r) => this.matches(r, v))));

    const candidates = rules.map((rule) => new Set(mine.map((_, i) => i).filter((i) => valid.every((t) => this.matches(rule, t[i])))));
    const assigned = new Map<string, number>();
    while (assigned.size < rules.length) {
      const idx = candidates.findIndex((c) => c.size === 1);
      const [pos] = [...candidates[idx]];
      assigned.set(rules[idx].name, pos);
      candidates.forEach((c) => c.delete(pos));
    }

    return [...assigned.entries()].filter(([name]) => name.startsWith("departure")).reduce((acc, [, pos]) => acc * mine[pos], 1);
  }
}
