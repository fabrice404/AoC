import { getNeighborsCoordinates, Direction } from "../../helpers/array";
import AoCPuzzle from "../../puzzle";
import { LoopSolver } from "../../helpers/structures";
import { Point } from "../../types";

const getCost = (value: string): number => {
  switch (value) {
    case "|":
      return 2;
    case "-":
      return 3;
    case "F":
      return 5;
    case "7":
      return 7;
    case "L":
      return 11;
    case "J":
      return 13;
    default:
      return 0;
  }
};

const CONNECTIONS = [
  ["|", "F", "7", "."],
  ["-", "J", "7", "."],
  ["|", "L", "J", "."],
  ["-", "F", "L", "."],
];

export default class Puzzle extends AoCPuzzle {
  private buildGrid() {
    this.grid[0][0] = "F";

    let changed = true;

    while (changed) {
      changed = false;
      for (let y = 0; y < this.grid.length; y++) {
        for (let x = 0; x < this.grid[0].length; x++) {
          const p = { x, y };
          if (this.getValue(p) !== ".") {
            continue;
          }

          const setValue = (p: Point, value: string) => {
            this.grid[p.y][p.x] = value;
            changed = true;
          };

          // 7
          if (
            (this.isConnectedFrom(p, Direction.left) && this.isConnectedFrom(p, Direction.bottom)) ||
            (this.isConnectableFrom(p, Direction.left) &&
              this.isConnectableFrom(p, Direction.bottom) &&
              !this.isConnectableFrom(p, Direction.top) &&
              !this.isConnectableFrom(p, Direction.right))
          ) {
            setValue({ x, y }, "7");
          }

          // L
          else if (
            (this.isConnectedFrom(p, Direction.top) && this.isConnectedFrom(p, Direction.right)) ||
            (this.isConnectableFrom(p, Direction.top) &&
              this.isConnectableFrom(p, Direction.right) &&
              !this.isConnectableFrom(p, Direction.bottom) &&
              !this.isConnectableFrom(p, Direction.left))
          ) {
            setValue({ x, y }, "L");
          }

          // J
          else if (
            (this.isConnectedFrom(p, Direction.top) && this.isConnectedFrom(p, Direction.left)) ||
            (this.isConnectableFrom(p, Direction.top) &&
              this.isConnectableFrom(p, Direction.left) &&
              !this.isConnectableFrom(p, Direction.bottom) &&
              !this.isConnectableFrom(p, Direction.right))
          ) {
            setValue({ x, y }, "J");
          }

          // F
          else if (
            (this.isConnectedFrom(p, Direction.bottom) && this.isConnectedFrom(p, Direction.right)) ||
            (this.isConnectableFrom(p, Direction.bottom) &&
              this.isConnectableFrom(p, Direction.right) &&
              !this.isConnectableFrom(p, Direction.top) &&
              !this.isConnectableFrom(p, Direction.left))
          ) {
            setValue({ x, y }, "F");
          }

          // -
          else if (
            (this.isConnectedFrom(p, Direction.left) && this.isConnectedFrom(p, Direction.right)) ||
            (this.isConnectableFrom(p, Direction.left) &&
              this.isConnectableFrom(p, Direction.right) &&
              !this.isConnectableFrom(p, Direction.top) &&
              !this.isConnectableFrom(p, Direction.bottom))
          ) {
            setValue({ x, y }, "-");
          }

          // |
          else if (
            (this.isConnectedFrom(p, Direction.top) && this.isConnectedFrom(p, Direction.bottom)) ||
            (this.isConnectableFrom(p, Direction.top) &&
              this.isConnectableFrom(p, Direction.bottom) &&
              !this.isConnectableFrom(p, Direction.right) &&
              !this.isConnectableFrom(p, Direction.left))
          ) {
            setValue({ x, y }, "|");
          }
        }
      }
    }
  }

  private computeCost() {
    return this.getGridLoopXY()
      .filter((p) => ["|", "-", "F", "7", "L", "J"].includes(this.getValue(p)))
      .reduce((acc, p) => acc + getCost(this.getValue(p)) * (1 + p.x * 1000 + p.y), 0);
  }

  private isConnectableFrom(p: Point, direction: Direction) {
    const neighbor = getNeighborsCoordinates(p)[direction];
    if (!this.isInGrid(neighbor)) {
      return false;
    }

    return CONNECTIONS[direction].includes(this.getValue(neighbor));
  }

  private isConnectedFrom(p: Point, direction: Direction) {
    const neighbor = getNeighborsCoordinates(p)[direction];
    if (!this.isInGrid(neighbor)) {
      return false;
    }

    return CONNECTIONS[direction].filter((v) => v !== ".").includes(this.getValue(neighbor));
  }

  public async part1(): Promise<string | number> {
    this.buildGrid();

    return this.computeCost();
  }

  public async part2(): Promise<string | number> {
    new LoopSolver(this.grid).solve();

    return this.computeCost();
  }
}
