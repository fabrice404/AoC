// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private evaluate(expression: string, precedence: Record<string, number>): bigint {
    const tokens = expression.match(/\d+|[+*()]/g)!;
    const output: bigint[] = [];
    const ops: string[] = [];

    const apply = () => {
      const op = ops.pop()!;
      const b = output.pop()!;
      const a = output.pop()!;
      output.push(op === "+" ? a + b : a * b);
    };

    for (const t of tokens) {
      if (/\d/.test(t)) {
        output.push(BigInt(t));
      } else if (t === "(") {
        ops.push(t);
      } else if (t === ")") {
        while (ops[ops.length - 1] !== "(") {
          apply();
        }
        ops.pop();
      } else {
        while (ops.length && ops[ops.length - 1] !== "(" && precedence[ops[ops.length - 1]] >= precedence[t]) {
          apply();
        }
        ops.push(t);
      }
    }
    while (ops.length) {
      apply();
    }
    return output[0];
  }

  private sum(precedence: Record<string, number>): string {
    return this.lines.reduce((acc, line) => acc + this.evaluate(line, precedence), 0n).toString();
  }

  public async part1(): Promise<string | number> {
    return this.sum({ "*": 1, "+": 1 });
  }

  public async part2(): Promise<string | number> {
    return this.sum({ "*": 1, "+": 2 });
  }
}
