import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private static getShortest(instruction: string): number {
    const n = instruction.length;
    for (let s = 1; s <= n; s += 1) {
      let valid = true;

      for (let r = 0; r < n; r += 1) {
        let color: string = "";

        for (let i = r; i < n; i += s) {
          const current = instruction[i];
          if (current === "?") {
            continue;
          }
          if (!color) {
            color = current;
          } else if (color && color !== current) {
            valid = false;
            break;
          }
        }
        if (!valid) {
          break;
        }
      }

      if (valid) {
        return s;
      }
    }

    throw new Error("No valid segment found");
  }
  public async part1(): Promise<string | number> {
    return this.lines.reduce((acc, val) => acc + Puzzle.getShortest(val), 0);
  }

  public async part2(): Promise<string | number> {
    return Puzzle.getShortest(this.lines.join(""));
  }
}
