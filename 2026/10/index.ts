import { getNeighborsCoordinates } from "../../helpers/array";
import AoCPuzzle from "../../puzzle";
import { Point } from "../../types";

type Path = {
  points: Point[];
  directions: string[];
};

const Directions = ["U", "R", "D", "L"];
export default class Puzzle extends AoCPuzzle {
  private getShortestPathToS(origin: Point): any {
    const queue: Path[] = [{ points: [origin], directions: [""] }];

    console.log({ origin });

    let minLength = +Infinity;
    let minDirections: string[] = [];
    while (queue.length > 0) {
      const path = queue.shift()!;

      if (path.points.length > minLength) {
        continue;
      }

      const p = path.points[path.points.length - 1];

      getNeighborsCoordinates(p).forEach((pTo, i) => {
        if (this.isInGrid(pTo)) {
          if (this.getValue(pTo) === "." && path.points.filter((pp) => pp.x === pTo.x && pp.y === pTo.y).length === 0) {
            queue.push({ points: [...path.points, pTo], directions: [...path.directions, Directions[i]] });
          } else if (this.getValue(pTo) === "S") {
            minLength = Math.min(minLength, path.points.length + 1);
            minDirections = [...path.directions, Directions[i]];
          }
        }
      });
    }
    console.log({ minDirections: minDirections.join("") });
    return minLength - 1;
  }

  public async part1(): Promise<string | number> {
    const regions: Point[][] = [[]];
    for (let y = 0; y < this.lines.length; y++) {
      const line = this.lines[y];
      if (line.trim() === "") {
        console.log(line);
        regions.push([]);
      } else {
        for (let x = 0; x < line.length; x++) {
          if (this.getValue({ x, y }) === "@") {
            regions[regions.length - 1].push({ x, y });
          }
        }
      }
    }

    return regions.reduce((acc, robots) => acc * robots.reduce((a, r) => a + this.getShortestPathToS(r), 0), 1);
  }

  public async part2(): Promise<string | number> {
    return "<NOT YET IMPLEMENTED>";
  }
}
