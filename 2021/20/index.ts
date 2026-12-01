// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private enhance(steps: number): number {
    const [algo, image] = this.input.split(/\n\n/);
    let lit = new Set<string>();
    const rows = image.split("\n");
    rows.forEach((row, y) => row.split("").forEach((c, x) => c === "#" && lit.add(`${x},${y}`)));

    let [minX, minY, maxX, maxY] = [0, 0, rows[0].length - 1, rows.length - 1];
    let background = false;

    for (let s = 0; s < steps; s += 1) {
      const next = new Set<string>();
      for (let y = minY - 1; y <= maxY + 1; y += 1) {
        for (let x = minX - 1; x <= maxX + 1; x += 1) {
          let index = 0;
          for (let dy = -1; dy <= 1; dy += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              const nx = x + dx;
              const ny = y + dy;
              const inside = nx >= minX && nx <= maxX && ny >= minY && ny <= maxY;
              const on = inside ? lit.has(`${nx},${ny}`) : background;
              index = index * 2 + (on ? 1 : 0);
            }
          }
          if (algo[index] === "#") next.add(`${x},${y}`);
        }
      }
      lit = next;
      [minX, minY, maxX, maxY] = [minX - 1, minY - 1, maxX + 1, maxY + 1];
      background = algo[background ? 511 : 0] === "#";
    }
    return lit.size;
  }

  public async part1(): Promise<string | number> {
    return this.enhance(2);
  }

  public async part2(): Promise<string | number> {
    return this.enhance(50);
  }
}
