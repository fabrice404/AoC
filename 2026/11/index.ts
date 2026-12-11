import AoCPuzzle from "../../puzzle";

type Range = { min: number; max: number; count: bigint };

export default class Puzzle extends AoCPuzzle {
  private addRange(ranges: Map<string, Range>, min: number, max: number, count: bigint) {
    if (min > max) {
      return;
    }
    const key = `${min},${max}`;
    const existing = ranges.get(key);
    if (existing) {
      existing.count += count;
    } else {
      ranges.set(key, { min, max, count });
    }
  }

  public async part1(): Promise<string | number> {
    const calculator = [`let acc = 2026`];

    for (const line of this.lines) {
      const parts = line.split("if").map((p) => p.trim());
      if (parts.length > 1) {
        calculator.push(`if (${parts[1]}) { ${parts[0]} }`);
      } else {
        calculator.push(parts[0]);
      }
    }

    calculator.push(`acc`);
    return eval(calculator.join("; "));
  }

  public async part2(): Promise<string | number> {
    let ranges = new Map<string, Range>();
    this.addRange(ranges, -Infinity, Infinity, 1n);

    for (const line of this.lines.filter((l) => l.trim() !== "")) {
      const parts = line.split("if").map((p) => p.trim());
      const calc = parts[0].split(" ");

      const applyCalc = (min: number, max: number): [number, number] => {
        if (calc[2] === "acc") {
          const c = parseInt(calc[4]);
          return [min + c, max + c];
        }
        const c = parseInt(calc[2]);
        return [c - max, c - min];
      };

      const nextRanges = new Map<string, Range>();
      for (const { min, max, count } of ranges.values()) {
        if (parts.length === 1) {
          this.addRange(nextRanges, ...applyCalc(min, max), count);
          continue;
        }

        const [, operator, value] = parts[1].split(" ");
        const threshold = parseInt(value);
        if (operator === "<") {
          this.addRange(nextRanges, ...applyCalc(min, Math.min(max, threshold - 1)), count);
          this.addRange(nextRanges, Math.max(min, threshold), max, count);
        } else {
          this.addRange(nextRanges, ...applyCalc(Math.max(min, threshold + 1), max), count);
          this.addRange(nextRanges, min, Math.min(max, threshold), count);
        }
      }
      ranges = nextRanges;
    }

    let total = 0n;
    for (const { min, max, count } of ranges.values()) {
      if (min <= 2026 && 2026 <= max) {
        total += count;
      }
    }
    return total.toString();
  }
}
