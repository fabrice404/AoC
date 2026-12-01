// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

type Grid = string[][];

const MONSTER = ["                  # ", "#    ##    ##    ###", " #  #  #  #  #  #   "];

const rotate = (g: Grid): Grid => g[0].map((_, x) => g.map((row) => row[x]).reverse());
const flip = (g: Grid): Grid => g.map((row) => [...row].reverse());
const orientations = (g: Grid): Grid[] => {
  const result: Grid[] = [];
  let current = g;
  for (let i = 0; i < 4; i += 1) {
    result.push(current, flip(current));
    current = rotate(current);
  }
  return result;
};

const top = (g: Grid) => g[0].join("");
const bottom = (g: Grid) => g[g.length - 1].join("");
const left = (g: Grid) => g.map((r) => r[0]).join("");
const right = (g: Grid) => g.map((r) => r[r.length - 1]).join("");

export default class Puzzle extends AoCPuzzle {
  private assemble(tiles: Map<number, Grid>): Grid[][] {
    const size = Math.sqrt(tiles.size);
    const all = new Map([...tiles.entries()].map(([id, g]) => [id, orientations(g)]));
    const placed: Grid[][] = Array.from({ length: size }, () => []);
    const used = new Set<number>();

    const solve = (pos: number): boolean => {
      if (pos === tiles.size) {
        return true;
      }
      const y = Math.floor(pos / size);
      const x = pos % size;
      for (const [id, variants] of all) {
        if (used.has(id)) {
          continue;
        }
        for (const g of variants) {
          if (x > 0 && left(g) !== right(placed[y][x - 1])) {
            continue;
          }
          if (y > 0 && top(g) !== bottom(placed[y - 1][x])) {
            continue;
          }
          placed[y][x] = g;
          used.add(id);
          if (solve(pos + 1)) {
            return true;
          }
          used.delete(id);
        }
      }
      return false;
    };

    // start from a corner to keep the search small
    const [corner] = this.corners(tiles);
    for (const g of all.get(corner)!) {
      placed[0][0] = g;
      used.clear();
      used.add(corner);
      if (solve(1)) {
        return placed;
      }
    }
    throw new Error("no arrangement found");
  }

  // ids of tiles that have exactly two edges matching no other tile
  private corners(tiles: Map<number, Grid>): number[] {
    const edgeCount = new Map<string, number>();
    const edges = (g: Grid) => [top(g), bottom(g), left(g), right(g)];
    tiles.forEach((g) =>
      edges(g).forEach((e) => {
        const key = [e, [...e].reverse().join("")].sort()[0];
        edgeCount.set(key, (edgeCount.get(key) || 0) + 1);
      }),
    );
    return [...tiles.entries()].filter(([, g]) => edges(g).filter((e) => edgeCount.get([e, [...e].reverse().join("")].sort()[0]) === 1).length === 2).map(([id]) => id);
  }

  private tiles(): Map<number, Grid> {
    const tiles = new Map<number, Grid>();
    this.input.split(/\n\n/).forEach((block) => {
      const [header, ...rows] = block.split("\n");
      tiles.set(
        Number(header.match(/\d+/)![0]),
        rows.map((r) => r.split("")),
      );
    });
    return tiles;
  }

  public async part1(): Promise<string | number> {
    return this.corners(this.tiles()).reduce((a, b) => a * b, 1);
  }

  public async part2(): Promise<string | number> {
    const placed = this.assemble(this.tiles());
    const image: Grid = [];
    placed.forEach((row) => {
      const inner = row[0].length - 2;
      for (let y = 1; y <= inner; y += 1) {
        image.push(row.flatMap((g) => g[y].slice(1, -1)));
      }
    });

    const monster = MONSTER.flatMap((line, dy) => line.split("").flatMap((c, dx) => (c === "#" ? [[dx, dy]] : [])));
    const total = image.flat().filter((c) => c === "#").length;

    for (const g of orientations(image)) {
      const covered = new Set<string>();
      for (let y = 0; y + MONSTER.length <= g.length; y += 1) {
        for (let x = 0; x + MONSTER[0].length <= g[0].length; x += 1) {
          if (monster.every(([dx, dy]) => g[y + dy][x + dx] === "#")) {
            monster.forEach(([dx, dy]) => covered.add(`${x + dx},${y + dy}`));
          }
        }
      }
      if (covered.size) {
        return total - covered.size;
      }
    }
    return total;
  }
}
