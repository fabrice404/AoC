// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private simulate(): { count: number; maxHeight: number } {
    const [x1, x2, y1, y2] = this.input.match(/-?\d+/g)!.map(Number);
    let maxHeight = 0;
    let count = 0;

    for (let vx0 = 1; vx0 <= x2; vx0 += 1) {
      for (let vy0 = y1; vy0 <= -y1; vy0 += 1) {
        let [x, y, vx, vy, top] = [0, 0, vx0, vy0, 0];
        while (x <= x2 && y >= y1) {
          x += vx;
          y += vy;
          vx = Math.max(0, vx - 1);
          vy -= 1;
          top = Math.max(top, y);
          if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
            count += 1;
            maxHeight = Math.max(maxHeight, top);
            break;
          }
        }
      }
    }
    return { count, maxHeight };
  }

  public async part1(): Promise<string | number> {
    return this.simulate().maxHeight;
  }

  public async part2(): Promise<string | number> {
    return this.simulate().count;
  }
}
