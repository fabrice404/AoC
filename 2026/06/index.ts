import AoCPuzzle from "../../puzzle";
import { Point } from "../../types";

type Light = {
  id: number;
  connections: Set<number>;
};

export default class Puzzle extends AoCPuzzle {
  private lights = new Map<number, Light>();

  private addConnection = (a: number, b: number) => {
    this.getLight(a).connections.add(b);
    this.getLight(b).connections.add(a);
  };

  private getDistances = (start: number): Map<number, number> => {
    const distances = new Map<number, number>([[start, 0]]);
    const queue = [start];
    let head = 0;
    while (head < queue.length) {
      const current = queue[head++];
      for (const conn of this.lights.get(current)!.connections) {
        if (!distances.has(conn)) {
          distances.set(conn, distances.get(current)! + 1);
          queue.push(conn);
        }
      }
    }
    return distances;
  };

  private getLight = (id: number): Light => {
    if (!this.lights.has(id)) {
      this.lights.set(id, { id, connections: new Set() });
    }
    return this.lights.get(id)!;
  };

  public async part1(): Promise<string | number> {
    this.lines.forEach((line) => {
      const [id, ...connections] = line.split(/-|,/gi).map(Number);
      connections.forEach((connection) => this.addConnection(id, connection));
    });

    const lights = [...this.lights.values()];
    const corners = lights.filter((light) => light.connections.size === 2);
    const points = lights.filter((light) => light.connections.size !== 2);

    // for each point, keep the distance shared by every corner (null when they differ)
    const common = new Map<number, number | null>();
    for (const corner of corners) {
      const distances = this.getDistances(corner.id);
      for (const point of points) {
        const distance = distances.get(point.id);
        if (distance === undefined || common.get(point.id) === null) {
          continue;
        }

        if (!common.has(point.id)) {
          common.set(point.id, distance);
        } else if (common.get(point.id) !== distance) {
          common.set(point.id, null);
        }
      }
    }

    return points.find((point) => common.get(point.id) != null)?.id ?? 0;
  }

  public async part2(): Promise<string | number> {
    const anchors: Point[] = this.isExample
      ? [
          { x: 11, y: 20 },
          { x: 10, y: 22 },
          { x: 12, y: 20 },
        ]
      : [
          { x: 47, y: 30 },
          { x: 29, y: 59 },
          { x: 56, y: 35 },
        ];
    const target = this.isExample ? 7 : 2026;

    // with a corner at 0,0 and its neighbour corner at size,0: dA = x + y, dB = size - x + y
    const size = Math.sqrt(this.lights.size) - 1;
    const corners = [...this.lights.values()].filter((light) => light.connections.size === 2);
    const fromA = this.getDistances(corners[0].id);
    const cornerB = corners.find((corner) => fromA.get(corner.id) === size)!;
    const fromB = this.getDistances(cornerB.id);

    const positions = new Map<number, Point>();
    this.lights.forEach((light) => {
      const dA = fromA.get(light.id)!;
      const dB = fromB.get(light.id)!;
      positions.set(light.id, { x: (dA - dB + size) / 2, y: (dA + dB - size) / 2 });
    });

    // try every rotation / flip, the translation comes from light 1
    const orientations = [
      ({ x, y }: Point) => ({ x, y }),
      ({ x, y }: Point) => ({ x: -y, y: x }),
      ({ x, y }: Point) => ({ x: -x, y: -y }),
      ({ x, y }: Point) => ({ x: y, y: -x }),
      ({ x, y }: Point) => ({ x: -x, y }),
      ({ x, y }: Point) => ({ x: y, y: x }),
      ({ x, y }: Point) => ({ x, y: -y }),
      ({ x, y }: Point) => ({ x: -y, y: -x }),
    ];
    for (const orient of orientations) {
      const first = orient(positions.get(1)!);
      const dx = anchors[0].x - first.x;
      const dy = anchors[0].y - first.y;
      const place = (id: number) => {
        const { x, y } = orient(positions.get(id)!);
        return { x: x + dx, y: y + dy };
      };

      const matches = anchors.every((anchor, i) => {
        const { x, y } = place(i + 1);
        return x === anchor.x && y === anchor.y;
      });
      if (matches) {
        const { x, y } = place(target);
        return `${x},${y}`;
      }
    }

    return 0;
  }
}
