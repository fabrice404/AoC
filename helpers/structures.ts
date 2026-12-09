import { Direction } from "./array";

export class BinaryHeap {
  private content: any[];

  private scoreFunction: Function;

  constructor(_scoreFunction: Function) {
    this.content = [];
    this.scoreFunction = _scoreFunction;
  }

  public bubbleUp(n: number) {
    // Look up the target element and its score.
    const length = this.content.length;
    const element = this.content[n];
    const elemScore = this.scoreFunction(element);

    while (true) {
      // Compute the indices of the child elements.
      const child2N = (n + 1) << 1;
      const child1N = child2N - 1;
      // This is used to store the new position of the element, if any.
      let swap = null;
      let child1Score;
      // If the first child exists (is inside the array)...
      if (child1N < length) {
        // Look it up and compute its score.
        const child1 = this.content[child1N];
        child1Score = this.scoreFunction(child1);

        // If the score is less than our element's, we need to swap.
        if (child1Score < elemScore) {
          swap = child1N;
        }
      }

      // Do the same checks for the other child.
      if (elemScore && child1Score && child2N < length) {
        const child2 = this.content[child2N];
        const child2Score = this.scoreFunction(child2) || Number.MAX_SAFE_INTEGER;
        if (child2Score < (swap === null ? elemScore : child1Score)) {
          swap = child2N;
        }
      }

      // If the element needs to be moved, swap it, and continue.
      if (swap !== null) {
        this.content[n] = this.content[swap];
        this.content[swap] = element;
        n = swap;
      }
      // Otherwise, we are done.
      else {
        break;
      }
    }
  }

  public pop() {
    // Store the first element so we can return it later.
    const result = this.content[0];
    // Get the element at the end of the array.
    const end = this.content.pop();
    // If there are any elements left, put the end element at the
    // start, and let it bubble up.
    if (this.content.length > 0) {
      this.content[0] = end;
      this.bubbleUp(0);
    }
    return result;
  }

  public push(element: any) {
    // Add the new element to the end of the array.
    this.content.push(element);

    // Allow it to sink down.
    this.sinkDown(this.content.length - 1);
  }

  public remove(node: any) {
    const i = this.content.indexOf(node);

    // When it is found, the process seen in 'pop' is repeated
    // to fill up the hole.
    const end = this.content.pop();

    if (i !== this.content.length - 1) {
      this.content[i] = end;

      if (this.scoreFunction(end) < this.scoreFunction(node)) {
        this.sinkDown(i);
      } else {
        this.bubbleUp(i);
      }
    }
  }

  public rescoreElement(node: any) {
    this.sinkDown(this.content.indexOf(node));
  }

  public sinkDown(n: number) {
    // Fetch the element that has to be sunk.
    const element = this.content[n];

    // When at 0, an element can not sink any further.
    while (n > 0) {
      // Compute the parent element's index, and fetch it.
      const parentN = ((n + 1) >> 1) - 1;
      const parent = this.content[parentN];
      // Swap the elements if the parent is greater.
      if (this.scoreFunction(element) < this.scoreFunction(parent)) {
        this.content[parentN] = element;
        this.content[n] = parent;
        // Update 'n' to continue at the new position.
        n = parentN;
      }
      // Found a parent that is less, no need to sink any further.
      else {
        break;
      }
    }
  }

  public size() {
    return this.content.length;
  }
}

export class Node {
  public data: any;

  public next: Node | null;

  constructor(data: any) {
    this.data = data;
    this.next = null;
  }
}

export class Queue<T> {
  public front: Node | null;

  public rear: Node | null;

  public size: number;

  constructor() {
    this.front = null;
    this.rear = null;
    this.size = 0;
  }

  public concat(queue: Queue<T>) {
    while (queue.size > 0) {
      this.enqueue(queue.dequeue()!);
    }
  }

  public dequeue(): T | null {
    if (this.front == null) {
      return null;
    }
    const removed = this.front;
    this.front = this.front.next;
    if (this.front == null) {
      this.rear = null;
    }
    this.size -= 1;
    return removed.data;
  }

  public enqueue(data: T) {
    const newNode = new Node(data);
    if (this.front == null) {
      this.front = newNode;
    } else {
      this.rear!.next = newNode;
    }
    this.rear = newNode;
    this.size += 1;
  }

  public isEmpty() {
    return this.size === 0;
  }

  public peek() {
    return this.front ? this.front.data : null;
  }
}

const SHAPES: Record<string, Direction[]> = {
  "|": [Direction.top, Direction.bottom],
  "-": [Direction.left, Direction.right],
  F: [Direction.bottom, Direction.right],
  "7": [Direction.bottom, Direction.left],
  L: [Direction.top, Direction.right],
  J: [Direction.top, Direction.left],
};

const UNKNOWN = -1;
const OFF = 0;
const ON = 1;

type LoopState = {
  /** state of each edge: UNKNOWN, OFF or ON */
  edges: Int8Array;
  /** number of ON edges of each cell */
  degrees: Uint8Array;
  /** for a cell at the end of a path fragment, the cell at the other end (itself when it has no ON edge) */
  ends: Int32Array;
  onCount: number;
};

/**
 * Finds the single closed loop that goes through every non-obstruction cell.
 * Works on the edges between neighbouring cells: edge c*2 links cell c to its right neighbour, c*2+1 to the one below.
 */
export class LoopSolver {
  private active: boolean[];
  private activeCount: number;
  /** edge id for each cell and direction, -1 when there is no usable edge */
  private cellEdges: Int32Array;
  /** the two cells of each edge */
  private edgeCells: Int32Array;
  private height: number;
  private size: number;
  private width: number;

  constructor(private grid: string[][]) {
    this.height = grid.length;
    this.width = grid[0].length;
    this.size = this.width * this.height;
    this.active = grid.flat().map((v) => v !== "#");
    this.activeCount = this.active.filter(Boolean).length;
    this.cellEdges = new Int32Array(this.size * 4).fill(-1);
    this.edgeCells = new Int32Array(this.size * 4).fill(-1);

    for (let c = 0; c < this.size; c++) {
      const x = c % this.width;
      const y = Math.floor(c / this.width);
      if (x < this.width - 1) this.link(c, c + 1, c * 2, Direction.right, Direction.left);
      if (y < this.height - 1) this.link(c, c + this.width, c * 2 + 1, Direction.bottom, Direction.top);
    }
  }

  private clone(s: LoopState): LoopState {
    return { edges: s.edges.slice(), degrees: s.degrees.slice(), ends: s.ends.slice(), onCount: s.onCount };
  }

  private edgeBetween(a: number, b: number): number {
    for (let d = 0; d < 4; d++) {
      const e = this.cellEdges[a * 4 + d];
      if (e >= 0 && (this.edgeCells[e * 2] === b || this.edgeCells[e * 2 + 1] === b)) {
        return e;
      }
    }
    return -1;
  }

  private link(a: number, b: number, edge: number, dirA: Direction, dirB: Direction) {
    if (!this.active[a] || !this.active[b]) {
      return;
    }
    this.cellEdges[a * 4 + dirA] = edge;
    this.cellEdges[b * 4 + dirB] = edge;
    this.edgeCells[edge * 2] = a;
    this.edgeCells[edge * 2 + 1] = b;
  }

  /** an UNKNOWN edge to guess, preferring one at the end of a path fragment */
  private pickEdge(s: LoopState): number {
    let fallback = -1;
    for (let c = 0; c < this.size; c++) {
      if (!this.active[c] || s.degrees[c] === 2) continue;
      for (let d = 0; d < 4; d++) {
        const e = this.cellEdges[c * 4 + d];
        if (e < 0 || s.edges[e] !== UNKNOWN) continue;
        if (s.degrees[c] === 1) return e;
        if (fallback < 0) fallback = e;
      }
    }
    return fallback;
  }

  /** degree rule: every cell has exactly 2 ON edges */
  private propagate(s: LoopState, queue: number[]): boolean {
    while (queue.length) {
      const c = queue.pop()!;
      let on = 0;
      let unknown = 0;
      for (let d = 0; d < 4; d++) {
        const e = this.cellEdges[c * 4 + d];
        if (e < 0) continue;
        if (s.edges[e] === ON) on++;
        else if (s.edges[e] === UNKNOWN) unknown++;
      }
      if (on > 2 || on + unknown < 2) return false;
      if (unknown === 0) continue;
      if (on === 2 || on + unknown === 2) {
        const value = on === 2 ? OFF : ON;
        for (let d = 0; d < 4; d++) {
          const e = this.cellEdges[c * 4 + d];
          if (e < 0 || s.edges[e] !== UNKNOWN) continue;
          if (!(value === ON ? this.setOn(s, e, queue) : this.setOff(s, e, queue))) return false;
        }
      }
    }
    return true;
  }

  private search(s: LoopState, queue: number[]): LoopState | undefined {
    if (!this.propagate(s, queue)) return undefined;
    if (s.onCount === this.activeCount) return s;

    const e = this.pickEdge(s);
    if (e < 0) return undefined;

    const tryOn = this.clone(s);
    const onQueue: number[] = [];
    if (this.setOn(tryOn, e, onQueue)) {
      const solved = this.search(tryOn, onQueue);
      if (solved) return solved;
    }

    const offQueue: number[] = [];
    if (!this.setOff(s, e, offQueue)) return undefined;
    return this.search(s, offQueue);
  }

  private setOff(s: LoopState, e: number, queue: number[]): boolean {
    if (s.edges[e] === OFF) return true;
    if (s.edges[e] === ON) return false;
    s.edges[e] = OFF;
    queue.push(this.edgeCells[e * 2], this.edgeCells[e * 2 + 1]);
    return true;
  }

  private setOn(s: LoopState, e: number, queue: number[]): boolean {
    if (s.edges[e] === ON) return true;
    if (s.edges[e] === OFF) return false;
    const a = this.edgeCells[e * 2];
    const b = this.edgeCells[e * 2 + 1];
    if (s.degrees[a] >= 2 || s.degrees[b] >= 2) return false;

    const endA = s.ends[a];
    const endB = s.ends[b];
    s.edges[e] = ON;
    s.degrees[a]++;
    s.degrees[b]++;
    s.onCount++;

    if (endA === b) {
      // this edge closes a loop: only allowed if that loop holds every cell
      if (s.onCount !== this.activeCount) return false;
    } else {
      s.ends[endA] = endB;
      s.ends[endB] = endA;
      // no-small-loop rule: joining the two new ends would close a loop too early
      const closing = this.edgeBetween(endA, endB);
      if (closing >= 0 && s.edges[closing] === UNKNOWN && s.onCount + 1 !== this.activeCount) {
        s.edges[closing] = OFF;
        queue.push(endA, endB);
      }
    }
    queue.push(a, b);
    return true;
  }

  /** fills every damaged trace of the grid, returns false when there is no single loop */
  public solve(): boolean {
    const s: LoopState = {
      edges: new Int8Array(this.size * 2).fill(UNKNOWN),
      degrees: new Uint8Array(this.size),
      ends: Int32Array.from({ length: this.size }, (_, i) => i),
      onCount: 0,
    };
    const queue: number[] = [];

    // traces that are already known fix their 4 edges
    for (let c = 0; c < this.size; c++) {
      const shape = SHAPES[this.grid[Math.floor(c / this.width)][c % this.width]];
      if (!shape) continue;
      for (let d = 0; d < 4; d++) {
        const e = this.cellEdges[c * 4 + d];
        if (shape.includes(d)) {
          if (e < 0 || !this.setOn(s, e, queue)) return false;
        } else if (e >= 0 && !this.setOff(s, e, queue)) {
          return false;
        }
      }
    }
    for (let c = 0; c < this.size; c++) {
      if (this.active[c]) queue.push(c);
    }

    const solved = this.search(s, queue);
    if (!solved) return false;

    for (let c = 0; c < this.size; c++) {
      if (!this.active[c]) continue;
      const dirs = [0, 1, 2, 3].filter((d) => this.cellEdges[c * 4 + d] >= 0 && solved.edges[this.cellEdges[c * 4 + d]] === ON);
      const shape = Object.keys(SHAPES).find((k) => SHAPES[k].every((d) => dirs.includes(d)));
      this.grid[Math.floor(c / this.width)][c % this.width] = shape!;
    }
    return true;
  }
}
