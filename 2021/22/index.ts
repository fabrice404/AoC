// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

type Cuboid = number[]; // x1, x2, y1, y2, z1, z2

export default class Puzzle extends AoCPuzzle {
  // Signed-volume inclusion/exclusion: every intersection with an existing cuboid is
  // added with the opposite sign, so the sum of signed volumes is the lit count.
  private count(limit?: number): number {
    const cuboids: { c: Cuboid; sign: number }[] = [];

    for (const line of this.lines) {
      const on = line.startsWith("on");
      const c = line.match(/-?\d+/g)!.map(Number);
      if (limit !== undefined && c.some((v) => Math.abs(v) > limit)) continue;

      const added: { c: Cuboid; sign: number }[] = [];
      for (const { c: o, sign } of cuboids) {
        const i = [Math.max(c[0], o[0]), Math.min(c[1], o[1]), Math.max(c[2], o[2]), Math.min(c[3], o[3]), Math.max(c[4], o[4]), Math.min(c[5], o[5])];
        if (i[0] <= i[1] && i[2] <= i[3] && i[4] <= i[5]) added.push({ c: i, sign: -sign });
      }
      if (on) added.push({ c, sign: 1 });
      cuboids.push(...added);
    }

    return cuboids.reduce((acc, { c, sign }) => acc + sign * (c[1] - c[0] + 1) * (c[3] - c[2] + 1) * (c[5] - c[4] + 1), 0);
  }

  public async part1(): Promise<string | number> {
    return this.count(50);
  }

  public async part2(): Promise<string | number> {
    return this.count();
  }
}
