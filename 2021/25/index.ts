// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  public async part1(): Promise<string | number> {
    let grid = this.lines.map((l) => l.split(""));
    const h = grid.length;
    const w = grid[0].length;

    for (let step = 1; ; step += 1) {
      let moved = false;
      for (const [herd, dx, dy] of [
        [">", 1, 0],
        ["v", 0, 1],
      ] as [string, number, number][]) {
        const next = grid.map((row) => [...row]);
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            const nx = (x + dx) % w;
            const ny = (y + dy) % h;
            if (grid[y][x] === herd && grid[ny][nx] === ".") {
              next[y][x] = ".";
              next[ny][nx] = herd;
              moved = true;
            }
          }
        }
        grid = next;
      }
      if (!moved) return step;
    }
  }

  public async part2(): Promise<string | number> {
    return "Merry Christmas!";
  }
}
