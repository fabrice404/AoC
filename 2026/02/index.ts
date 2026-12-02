import AoCPuzzle from "../../puzzle";

type Weights = "r" | "o" | "y" | "g" | "b" | "v";

export default class Puzzle extends AoCPuzzle {
  private pattern = "roygbvroygbv";

  private computeDistance(program: string): number {
    let index = 0;
    let total = 0;

    for (let i = 0; i < program.length; i++) {
      const char = program[i];

      const position = this.pattern.indexOf(char, index + 1);
      const distance = position - index;
      total += distance;

      index = position;
      while (index >= this.pattern.length / 2) {
        index -= this.pattern.length / 2;
      }
    }
    return total;
  }

  private sortProgram(a: Weights, b: Weights): number {
    const weights = {
      r: 0,
      o: 5,
      y: 4,
      g: 3,
      b: 2,
      v: 1,
    };

    return weights[a] > weights[b] ? 1 : -1;
  }

  public async part1(): Promise<string | number> {
    return this.computeDistance(this.input);
  }

  public async part2(): Promise<string | number> {
    const program = this.input
      .split("")
      .filter((char) => "roygbv".includes(char))
      .sort((a, b) => this.sortProgram(a as Weights, b as Weights))
      .join("");

    return this.computeDistance(program);
  }
}
