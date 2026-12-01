import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  result = new Map<number, number>();

  public async part1(): Promise<string | number> {
    for (const line of this.lines) {
      if (this.result.has(+line)) {
        this.result.set(+line, this.result.get(+line)! + 1);
      } else {
        this.result.set(+line, 1);
      }
    }

    return [...this.result.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .reduce((acc, curr) => acc * curr[0], 1);
  }

  public async part2(): Promise<string | number> {
    return [...this.result.entries()]
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3)
      .reduce((acc, curr) => acc * curr[0], 1);
  }
}
