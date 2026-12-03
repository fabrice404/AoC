import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private trees: [number, number][] = [];
  public async part1(): Promise<string | number> {
    this.trees = [];

    this.getGridLoopXY().forEach(({ x, y }) => {
      if (this.grid[y][x] === "#") {
        this.trees.push([x, y]);
      }
    });

    let squaresCount = 0;
    this.trees.forEach(([x, y]) => {
      for (let x2 = x + 1; x2 < this.grid[y].length; x2++) {
        if (this.grid[y][x2] === "#") {
          const width = x2 - x;
          const y2 = y + width;
          if (y2 < this.grid.length && this.grid[y2][x] === "#" && this.grid[y2][x2] === "#") {
            squaresCount++;
          }
        }
      }
    });

    return squaresCount;
  }

  public async part2(): Promise<string | number> {
    this.setInput(this.input);
    this.trees = [];
    this.getGridLoopXY().forEach(({ x, y }) => {
      if (this.grid[y][x] === "#") {
        this.trees.push([x, y]);
      }
    });

    let squaresCount = 0;

    this.trees.forEach(([x, y]) => {
      for (let x2 = x + 1; x2 < this.grid[y].length; x2++) {
        if (this.grid[y][x2] === "#") {
          const width = x2 - x;
          const y2 = y + width;
          if (width > 0 && y2 < this.grid.length && this.grid[y2][x] === "#" && this.grid[y2][x2] === "#") {
            squaresCount++;
          }
        }
        for (let y2 = y + 1; y2 < this.grid.length; y2++) {
          if (this.grid[y2][x2] === "#") {
            const width = x2 - x;
            const height = y2 - y;
            const x3 = x - height;
            const y3 = y + width;
            const x4 = x3 + width;
            const y4 = y3 + height;

            if (Math.max(x3, x4, y3, y4) < this.grid.length && Math.min(x3, x4, y3, y4) >= 0) {
              if (this.grid[y3][x3] === "#" && this.grid[y4][x4] === "#") {
                squaresCount++;
              }
            }
          }
        }
      }
    });
    return squaresCount;
  }
}
