// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

interface Unit {
  attack: number;
  hp: number;
  type: string;
  x: number;
  y: number;
}

// reading order neighbours: up, left, right, down
const DIRS = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
];

export default class Puzzle extends AoCPuzzle {
  private battles(): string[][][] {
    return this.input.split(/\n\n/).map((block) => block.split(/\n/).map((line) => line.split("")));
  }

  /**
   * Runs a full combat. Returns the outcome, or null if `stopOnElfDeath` and an elf died.
   */
  private fight(map: string[][], elfAttack: number, stopOnElfDeath: boolean): null | number {
    const grid = map.map((row) => [...row]);
    const units: Unit[] = [];
    for (let y = 0; y < grid.length; y += 1) {
      for (let x = 0; x < grid[y].length; x += 1) {
        if (grid[y][x] === "E" || grid[y][x] === "G") {
          units.push({ attack: grid[y][x] === "E" ? elfAttack : 3, hp: 200, type: grid[y][x], x, y });
        }
      }
    }
    const width = grid[0].length;

    const adjacentEnemy = (u: Unit): Unit | undefined => {
      let best: Unit | undefined;
      for (const [dx, dy] of DIRS) {
        const e = units.find((o) => o.hp > 0 && o.type !== u.type && o.x === u.x + dx && o.y === u.y + dy);
        if (e && (!best || e.hp < best.hp)) {
          best = e;
        }
      }
      return best;
    };

    let rounds = 0;
    for (;;) {
      units.sort((a, b) => a.y - b.y || a.x - b.x);
      for (const unit of units) {
        if (unit.hp <= 0) {
          continue;
        }
        const enemies = units.filter((o) => o.hp > 0 && o.type !== unit.type);
        if (enemies.length === 0) {
          const hp = units.filter((o) => o.hp > 0).reduce((s, o) => s + o.hp, 0);
          return rounds * hp;
        }

        if (!adjacentEnemy(unit)) {
          // in-range squares
          const targets = new Set<number>();
          for (const e of enemies) {
            for (const [dx, dy] of DIRS) {
              if (grid[e.y + dy][e.x + dx] === ".") {
                targets.add((e.y + dy) * width + e.x + dx);
              }
            }
          }
          // BFS from unit
          const dist = new Map<number, number>([[unit.y * width + unit.x, 0]]);
          let frontier = [unit.y * width + unit.x];
          let chosen = -1;
          while (frontier.length && chosen < 0) {
            const next: number[] = [];
            for (const p of frontier) {
              const px = p % width;
              const py = Math.floor(p / width);
              for (const [dx, dy] of DIRS) {
                const q = (py + dy) * width + px + dx;
                if (!dist.has(q) && grid[py + dy][px + dx] === ".") {
                  dist.set(q, dist.get(p)! + 1);
                  next.push(q);
                }
              }
            }
            const reached = next.filter((q) => targets.has(q)).sort((a, b) => a - b);
            if (reached.length) {
              chosen = reached[0];
            }
            frontier = next;
          }

          if (chosen >= 0) {
            // BFS back from chosen to find the first step in reading order
            const back = new Map<number, number>([[chosen, 0]]);
            let f = [chosen];
            while (f.length) {
              const next: number[] = [];
              for (const p of f) {
                const px = p % width;
                const py = Math.floor(p / width);
                for (const [dx, dy] of DIRS) {
                  const q = (py + dy) * width + px + dx;
                  if (!back.has(q) && grid[py + dy][px + dx] === ".") {
                    back.set(q, back.get(p)! + 1);
                    next.push(q);
                  }
                }
              }
              f = next;
            }
            let step = -1;
            let stepDist = Infinity;
            for (const [dx, dy] of DIRS) {
              const q = (unit.y + dy) * width + unit.x + dx;
              if (back.has(q) && back.get(q)! < stepDist) {
                stepDist = back.get(q)!;
                step = q;
              }
            }
            grid[unit.y][unit.x] = ".";
            unit.x = step % width;
            unit.y = Math.floor(step / width);
            grid[unit.y][unit.x] = unit.type;
          }
        }

        const target = adjacentEnemy(unit);
        if (target) {
          target.hp -= unit.attack;
          if (target.hp <= 0) {
            grid[target.y][target.x] = ".";
            if (target.type === "E" && stopOnElfDeath) {
              return null;
            }
          }
        }
      }
      for (let i = units.length - 1; i >= 0; i -= 1) {
        if (units[i].hp <= 0) {
          units.splice(i, 1);
        }
      }
      rounds += 1;
    }
  }

  public async part1(): Promise<string | number> {
    return this.battles()
      .map((map) => this.fight(map, 3, false))
      .join(",");
  }

  public async part2(): Promise<string | number> {
    return this.battles()
      .map((map) => {
        for (let attack = 4; ; attack += 1) {
          const outcome = this.fight(map, attack, true);
          if (outcome !== null) {
            return outcome;
          }
        }
      })
      .join(",");
  }
}
