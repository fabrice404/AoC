import { sum } from "../../helpers/array";
import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private results = new Set<number>();

  private compute(_buttons: string[]): number {
    const buttons = _buttons.map((b) => b.replace(/[[\]]/g, "").trim());
    if (!/(^\d$)|(^0->\d$)/.test(buttons[0])) {
      return NaN;
    }

    return buttons.reduce((acc, val) => {
      if (/^\d$/.test(val)) {
        acc = parseInt(`${acc}${val}`, 10);
      } else if (/^\d->\d$/.test(val)) {
        const [from, to] = val.split("->").map(Number);
        acc = parseInt(acc.toString().replace(new RegExp(from.toString(), "g"), to.toString()), 10);
      } else if (/^\*\d$/.test(val)) {
        const multiplier = parseInt(val.slice(1), 10);
        acc = acc * multiplier;
      } else if (/^\/\d$/.test(val)) {
        const divisor = parseInt(val.slice(1), 10);
        acc = Math.floor(acc / divisor);
      } else if (val === "oct") {
        acc = parseInt(acc.toString(8), 10);
      } else if (val === "bksp") {
        acc = Math.floor(acc / 10);
      }
      return acc;
    }, 0);
  }

  private computeAllCombinations(buttons: string[]): void {
    const generateCombinations = (arr: string[], length: number, current: string[] = []) => {
      if (current.length === length) {
        const result = this.compute(current);
        if (!isNaN(result) && result !== 0 && !this.results.has(result)) {
          this.results.add(result);
        }
        return;
      }
      for (let i = 0; i < arr.length; i++) {
        generateCombinations(arr, length, current.concat(arr[i]));
      }
    };

    for (let len = 1; len <= buttons.length; len++) {
      generateCombinations(buttons, len);
    }
  }

  public async part1(): Promise<string | number> {
    const buttons = this.input.split(" ");

    for (let i = 0; i < buttons.length; i++) {
      for (let j = i + 1; j < buttons.length; j++) {
        for (let k = j + 1; k < buttons.length; k++) {
          this.computeAllCombinations([buttons[i], buttons[j], buttons[k]]);
        }
      }
    }

    return sum([...this.results]);
  }

  public async part2(): Promise<string | number> {
    this.results.clear();
    const buttons = this.input.split(" ");

    const queue = buttons.map((btn) => [btn]);
    while (queue.length > 0) {
      const btns = queue.shift()!;
      const res = this.compute(btns);
      if (!isNaN(res) && res > 0 && res < 10000 && !this.results.has(res)) {
        this.results.add(res);
        buttons.forEach((btn) => queue.push([...btns, btn]));
      }
    }
    return sum([...this.results]);
  }
}
