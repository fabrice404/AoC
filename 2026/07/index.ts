import AoCPuzzle from "../../puzzle";

type Point = {
  id: string;
  x: number;
  y: number;
};

type PointFrom = {
  id: string;
  x: number;
  y: number;
  from: string;
};

type PointBetween = {
  id: string;
  id1: string;
  id2: string;
};

export default class Puzzle extends AoCPuzzle {
  private points: Point[] = [];

  public async part1(): Promise<string | number> {
    const pointsFrom: PointFrom[] = [];
    const pointsBetween: PointBetween[] = [];

    for (const line of this.lines) {
      if (line.match(/is at/gi)) {
        const match = line.match(/(\w+) is at (\d+),(\d+)/i);
        const [, id, x, y] = match!;
        this.points.push({ id, x: Number(x), y: Number(y) });
      } else if (line.match(/is between/gi)) {
        const match = line.match(/(\w+) is between (\w+) and (\w+)/i);
        const [, id, id1, id2] = match!;
        pointsBetween.push({ id, id1, id2 });
      } else {
        const match = line.match(/(\w+) is ([+-\d]+),([+-\d]+) from (\w+)/i);
        const [, id, x, y, from] = match!;
        pointsFrom.push({ id, x: Number(x), y: Number(y), from });
      }
    }

    // Previous approach: apply one line at a time until nothing changes.
    // It stops at 303 of 915 points: many points (X among them) can only be found by combining several lines.
    // while (
    //   pointsFrom.some((pf) => this.points.find((p) => p.id === pf.from)) ||
    //   pointsFrom.some((pf) => this.points.find((p) => p.id === pf.id)) ||
    //   pointsBetween.some((pb) => this.points.find((p) => p.id === pb.id1) && this.points.find((p) => p.id === pb.id2)) ||
    //   pointsBetween.some((pb) => this.points.find((p) => p.id === pb.id1) && this.points.find((p) => p.id === pb.id)) ||
    //   pointsBetween.some((pb) => this.points.find((p) => p.id === pb.id) && this.points.find((p) => p.id === pb.id2))
    // ) {
    //   const pfs = pointsFrom.filter((pf) => this.points.find((p) => p.id === pf.from));
    //   for (const pf of pfs) {
    //     const fromPoint = this.points.find((p) => p.id === pf.from);
    //     if (fromPoint) {
    //       this.points.push({
    //         id: pf.id,
    //         x: fromPoint.x + pf.x,
    //         y: fromPoint.y + pf.y,
    //       });
    //       pointsFrom.splice(pointsFrom.indexOf(pf), 1);
    //     }
    //   }
    //
    //   const pfs2 = pointsFrom.filter((pf) => this.points.find((p) => p.id === pf.id));
    //   for (const pf of pfs2) {
    //     const point = this.points.find((p) => p.id === pf.id);
    //     if (point) {
    //       this.points.push({
    //         id: pf.from,
    //         x: point.x - pf.x,
    //         y: point.y - pf.y,
    //       });
    //       pointsFrom.splice(pointsFrom.indexOf(pf), 1);
    //     }
    //   }
    //
    //   const pbs = pointsBetween.filter((pb) => this.points.find((p) => p.id === pb.id1) && this.points.find((p) => p.id === pb.id2));
    //   for (const pb of pbs) {
    //     const point1 = this.points.find((p) => p.id === pb.id1);
    //     const point2 = this.points.find((p) => p.id === pb.id2);
    //     if (point1 && point2) {
    //       this.points.push({
    //         id: pb.id,
    //         x: (point1.x + point2.x) / 2,
    //         y: (point1.y + point2.y) / 2,
    //       });
    //       pointsBetween.splice(pointsBetween.indexOf(pb), 1);
    //     }
    //   }
    //
    //   const pbs2 = pointsBetween.filter((pb) => this.points.find((p) => p.id === pb.id1) && this.points.find((p) => p.id === pb.id) && !this.points.find((p) => p.id === pb.id2));
    //   for (const pb of pbs2) {
    //     const point1 = this.points.find((p) => p.id === pb.id1);
    //     const point = this.points.find((p) => p.id === pb.id);
    //     if (point1 && point) {
    //       this.points.push({
    //         id: pb.id2,
    //         x: 2 * point.x - point1.x,
    //         y: 2 * point.y - point1.y,
    //       });
    //       pointsBetween.splice(pointsBetween.indexOf(pb), 1);
    //     }
    //   }
    //
    //   const pbs3 = pointsBetween.filter((pb) => this.points.find((p) => p.id === pb.id2) && this.points.find((p) => p.id === pb.id) && !this.points.find((p) => p.id === pb.id1));
    //   for (const pb of pbs3) {
    //     const point2 = this.points.find((p) => p.id === pb.id2);
    //     const point = this.points.find((p) => p.id === pb.id);
    //     if (point2 && point) {
    //       this.points.push({
    //         id: pb.id1,
    //         x: 2 * point.x - point2.x,
    //         y: 2 * point.y - point2.y,
    //       });
    //       pointsBetween.splice(pointsBetween.indexOf(pb), 1);
    //     }
    //   }
    // }
    //
    // console.log(this.points.length, pointsFrom.length, pointsBetween.length);
    // writeFile("point.json", JSON.stringify({ points: this.points, pointsFrom, pointsBetween }, null, 2));
    //
    // return `${this.points.find((p) => p.id === "SHOVEL")!.x},${this.points.find((p) => p.id === "SHOVEL")!.y}`;

    // 1. Each point name gets a column number
    const names = [...new Set([...this.points.map((p) => p.id), ...pointsFrom.flatMap((pf) => [pf.id, pf.from]), ...pointsBetween.flatMap((pb) => [pb.id, pb.id1, pb.id2])])];
    const column = new Map(names.map((name, i) => [name, i]));
    const X = names.length; // column holding the x value of the equation
    const Y = names.length + 1; // column holding the y value of the equation

    // 2. One row per line of the input
    const rows: number[][] = [];
    const newRow = () => Array(names.length + 2).fill(0);
    for (const p of this.points) {
      // A is at x,y  =>  A = x,y
      const row = newRow();
      row[column.get(p.id)!] = 1;
      row[X] = p.x;
      row[Y] = p.y;
      rows.push(row);
    }
    for (const pf of pointsFrom) {
      // A is dx,dy from B  =>  A - B = dx,dy
      const row = newRow();
      row[column.get(pf.id)!] += 1;
      row[column.get(pf.from)!] -= 1;
      row[X] = pf.x;
      row[Y] = pf.y;
      rows.push(row);
    }
    for (const pb of pointsBetween) {
      // A is between B and C  =>  2A - B - C = 0,0
      const row = newRow();
      row[column.get(pb.id)!] += 2;
      row[column.get(pb.id1)!] -= 1;
      row[column.get(pb.id2)!] -= 1;
      rows.push(row);
    }

    // 3. Gaussian elimination: for each column, keep one row with a 1 in it and remove that column from every other row
    let done = 0; // rows already used as a pivot
    for (let c = 0; c < names.length; c += 1) {
      const p = rows.findIndex((row, i) => i >= done && Math.abs(row[c]) > 1e-9);
      if (p === -1) continue; // nothing to do for this column

      [rows[done], rows[p]] = [rows[p], rows[done]];
      const pivot = rows[done];
      const factor = pivot[c];
      for (let j = 0; j < pivot.length; j += 1) pivot[j] /= factor;

      for (const row of rows) {
        if (row !== pivot && Math.abs(row[c]) > 1e-9) {
          const f = row[c];
          for (let j = 0; j < row.length; j += 1) row[j] -= f * pivot[j];
        }
      }
      done += 1;
    }

    // 4. A row with a single point left in it gives that point's position
    this.points = [];
    for (const row of rows) {
      const used = names.filter((_, i) => Math.abs(row[i]) > 1e-9);
      if (used.length === 1) {
        this.points.push({ id: used[0], x: Math.round(row[X]), y: Math.round(row[Y]) });
      }
    }

    const shovel = this.points.find((p) => p.id === "SHOVEL")!;
    return `${shovel.x},${shovel.y}`;
  }

  public async part2(): Promise<string | number> {
    return `${this.points.find((p) => p.id === "X")!.x},${this.points.find((p) => p.id === "X")!.y}`;
  }
}
