// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

interface Group {
  army: string;
  damage: number;
  hp: number;
  immune: string[];
  initiative: number;
  type: string;
  units: number;
  weak: string[];
}

export default class Puzzle extends AoCPuzzle {
  private damage(attacker: Group, defender: Group): number {
    if (defender.immune.includes(attacker.type)) {
      return 0;
    }
    const power = attacker.units * attacker.damage;
    return defender.weak.includes(attacker.type) ? power * 2 : power;
  }

  /**
   * Returns the winning army and its remaining units, or null on a stalemate.
   */
  private fight(boost: number): null | { army: string; units: number } {
    const groups = this.parse().map((g) => (g.army === "Immune System" ? { ...g, damage: g.damage + boost } : g));
    for (;;) {
      const alive = groups.filter((g) => g.units > 0);
      if (new Set(alive.map((g) => g.army)).size < 2) {
        return { army: alive[0].army, units: alive.reduce((s, g) => s + g.units, 0) };
      }

      // target selection
      const power = (g: Group) => g.units * g.damage;
      alive.sort((a, b) => power(b) - power(a) || b.initiative - a.initiative);
      const targets = new Map<Group, Group>();
      const taken = new Set<Group>();
      for (const attacker of alive) {
        let best: Group | undefined;
        let bestDamage = 0;
        for (const defender of alive) {
          if (defender.army === attacker.army || taken.has(defender)) {
            continue;
          }
          const d = this.damage(attacker, defender);
          if (d > bestDamage || (d === bestDamage && best && (power(defender) > power(best) || (power(defender) === power(best) && defender.initiative > best.initiative)))) {
            if (d > 0) {
              best = defender;
              bestDamage = d;
            }
          }
        }
        if (best) {
          targets.set(attacker, best);
          taken.add(best);
        }
      }

      // attacking
      let killedTotal = 0;
      for (const attacker of [...alive].sort((a, b) => b.initiative - a.initiative)) {
        const defender = targets.get(attacker);
        if (attacker.units <= 0 || !defender) {
          continue;
        }
        const killed = Math.min(defender.units, Math.floor(this.damage(attacker, defender) / defender.hp));
        defender.units -= killed;
        killedTotal += killed;
      }
      if (killedTotal === 0) {
        return null;
      }
    }
  }

  private parse(): Group[] {
    const groups: Group[] = [];
    let army = "";
    for (const line of this.lines) {
      if (line.endsWith(":")) {
        army = line.slice(0, -1);
        continue;
      }
      const m = line.match(/(\d+) units each with (\d+) hit points (?:\((.*)\) )?with an attack that does (\d+) (\w+) damage at initiative (\d+)/);
      if (!m) {
        continue;
      }
      const group: Group = { army, damage: +m[4], hp: +m[2], immune: [], initiative: +m[6], type: m[5], units: +m[1], weak: [] };
      for (const part of (m[3] ?? "").split("; ").filter(Boolean)) {
        const [kind, list] = part.split(" to ");
        group[kind as "immune" | "weak"] = list.split(", ");
      }
      groups.push(group);
    }
    return groups;
  }

  public async part1(): Promise<string | number> {
    return this.fight(0)!.units;
  }

  public async part2(): Promise<string | number> {
    for (let boost = 1; ; boost += 1) {
      const result = this.fight(boost);
      if (result?.army === "Immune System") {
        return result.units;
      }
    }
  }
}
