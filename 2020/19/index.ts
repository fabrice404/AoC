// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private count(overrides: Record<string, string> = {}): number {
    const [rulesBlock, messagesBlock] = this.input.split(/\n\n/);
    const rules = new Map<string, string>();
    rulesBlock.split("\n").forEach((line) => {
      const [id, rule] = line.split(": ");
      rules.set(id, rule);
    });
    Object.entries(overrides).forEach(([id, rule]) => rules.set(id, rule));

    // returns every position where matching `id` from `pos` can end
    const match = (id: string, msg: string, pos: number): number[] => {
      const rule = rules.get(id)!;
      if (rule.startsWith('"')) {
        return msg[pos] === rule[1] ? [pos + 1] : [];
      }
      const ends: number[] = [];
      for (const alt of rule.split(" | ")) {
        let positions = [pos];
        for (const sub of alt.split(" ")) {
          positions = positions.flatMap((p) => (p < msg.length ? match(sub, msg, p) : []));
          if (!positions.length) {
            break;
          }
        }
        ends.push(...positions);
      }
      return ends;
    };

    return messagesBlock.split("\n").filter((msg) => match("0", msg, 0).includes(msg.length)).length;
  }

  public async part1(): Promise<string | number> {
    return this.count();
  }

  public async part2(): Promise<string | number> {
    return this.count({ "11": "42 31 | 42 11 31", "8": "42 | 42 8" });
  }
}
