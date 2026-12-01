// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

export default class Puzzle extends AoCPuzzle {
  private parse() {
    const foods = this.lines.map((line) => {
      const [, ing, all] = line.match(/^(.*) \(contains (.*)\)$/)!;
      return { allergens: all.split(", "), ingredients: ing.split(" ") };
    });
    const candidates = new Map<string, Set<string>>();
    foods.forEach(({ allergens, ingredients }) =>
      allergens.forEach((a) => {
        const prev = candidates.get(a);
        candidates.set(a, new Set(prev ? ingredients.filter((i) => prev.has(i)) : ingredients));
      }),
    );
    return { candidates, foods };
  }

  public async part1(): Promise<string | number> {
    const { candidates, foods } = this.parse();
    const unsafe = new Set([...candidates.values()].flatMap((s) => [...s]));
    return foods.flatMap((f) => f.ingredients).filter((i) => !unsafe.has(i)).length;
  }

  public async part2(): Promise<string | number> {
    const { candidates } = this.parse();
    const resolved = new Map<string, string>();
    while (resolved.size < candidates.size) {
      const [allergen, set] = [...candidates.entries()].find(([a, s]) => !resolved.has(a) && s.size === 1)!;
      const [ingredient] = [...set];
      resolved.set(allergen, ingredient);
      candidates.forEach((s, a) => a !== allergen && s.delete(ingredient));
    }
    return [...resolved.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, i]) => i)
      .join(",");
  }
}
