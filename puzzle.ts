import { writeFileSync } from "fs";
import path from "path";
import { deflateSync } from "zlib";
import { ConsoleColor, pointToKey } from "./helpers/helpers";
import { Point } from "./types";

export default abstract class AoCPuzzle {
  private originalInput: any;

  protected grid: any[][] = [];

  protected highlights: Map<string, ConsoleColor>;

  protected input: string;

  protected isExample: boolean;

  protected lines: string[];

  /** folder of the puzzle class, set by the runner; files such as grid.png are written there */
  public folder: string = process.cwd();

  constructor(input: string, isExample = false) {
    this.input = input;
    this.originalInput = JSON.parse(JSON.stringify(input));
    this.lines = this.input.split(/\n/gi);
    this.grid = this.lines.map((line) => line.split(""));
    this.isExample = isExample;
    this.highlights = new Map();
  }

  public clearHighlights() {
    this.highlights = new Map();
  }

  public cloneGrid(): any[][] {
    return JSON.parse(JSON.stringify(this.grid));
  }

  public extendGrid(size: number) {
    const a = Array.from({ length: size }, () => ".");
    for (let y = 0; y < this.grid.length; y += 1) {
      this.grid[y] = [...a, ...this.grid[y], ...a];
    }

    const b = Array.from({ length: this.grid[0].length }, () => ".");
    for (let i = 0; i < size; i += 1) {
      this.grid.unshift([...b]);
      this.grid.push([...b]);
    }
  }

  public findCellByValue(value: any): Point[] {
    return this.getGridLoopXY().filter(({ x, y }) => this.grid[y][x] === value);
  }

  public getGridLoopXY(): Point[] {
    const result = [];
    for (let y = 0; y < this.grid.length; y += 1) {
      for (let x = 0; x < this.grid[y].length; x += 1) {
        result.push({ x, y });
      }
    }
    return result;
  }

  public getValue(p: Point): any {
    return this.grid[p.y][p.x];
  }

  public highlightCell(p: Point, color: ConsoleColor = ConsoleColor.Green): void {
    const key = pointToKey(p);
    if (!this.highlights.has(key)) {
      this.highlights.set(key, color);
    }
  }
  public isInGrid(p: Point): boolean {
    return p.y >= 0 && p.y < this.grid.length && p.x >= 0 && p.x < this.grid[p.y].length;
  }

  public abstract part1(): Promise<string | number>;

  public abstract part2(): Promise<string | number>;

  public printGrid() {
    console.log("");
    for (let y = 0; y < this.grid.length; y += 1) {
      const row = [];
      for (let x = 0; x < Math.min(this.grid[y].length, 200); x += 1) {
        const key = pointToKey({ x, y });
        if (this.highlights.has(key)) {
          row.push(`\x1b[${this.highlights.get(key)!}m${this.grid[y][x]}\x1b[0m`);
        } else {
          row.push(this.grid[y][x]);
        }
      }
      console.log(row.join(""));
    }
    console.log("");
  }

  /**
   * Write a PNG of the grid next to the puzzle class: grid.png, or grid-example.png for the example.
   * One pixel per cell, no scaling.
   * @param filepath where to write the PNG, defaults to the puzzle's folder
   */
  public printGridFancy(filepath = path.join(this.folder, this.isExample ? "grid-example.png" : "grid.png")) {
    // indexed PNG: one byte per pixel, colour and alpha taken from these tables
    const palette = [
      [0, 0, 0], // 0: no cell (row shorter than the widest one), transparent
      [211, 211, 211], // 1: . light grey
      [0, 0, 0], // 2: anything else, black
      [255, 0, 0], // 3: # red
      [0, 0, 255], // 4: X blue
    ];
    const alpha = [0, 255, 255, 255, 255];
    const colorIndex = (value: any): number => {
      if (value === ".") return 1;
      if (value === "#") return 3;
      if (value === "X") return 4;
      return 2;
    };

    const height = this.grid.length;
    const width = this.grid.reduce((max, row) => Math.max(max, row.length), 0);
    const outWidth = Math.max(1, width);
    const outHeight = Math.max(1, height);

    // PNG rows: one filter byte (0) followed by one palette index per pixel
    const stride = outWidth + 1;
    const raw = Buffer.alloc(outHeight * stride);
    for (let y = 0; y < height; y += 1) {
      const row = this.grid[y];
      const rowStart = y * stride + 1;
      for (let x = 0; x < row.length; x += 1) {
        raw[rowStart + x] = colorIndex(row[x]);
      }
    }

    const crcTable = Array.from({ length: 256 }, (_, n) => {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      return c >>> 0;
    });
    const crc32 = (buf: Buffer): number => {
      let c = 0xffffffff;
      for (let i = 0; i < buf.length; i += 1) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };
    const chunk = (type: string, data: Buffer): Buffer => {
      const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
      const out = Buffer.alloc(body.length + 8);
      out.writeUInt32BE(data.length, 0);
      body.copy(out, 4);
      out.writeUInt32BE(crc32(body), body.length + 4);
      return out;
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(outWidth, 0);
    ihdr.writeUInt32BE(outHeight, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 3; // colour type: indexed
    const png = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", ihdr),
      chunk("PLTE", Buffer.from(palette.flat())),
      chunk("tRNS", Buffer.from(alpha)),
      chunk("IDAT", deflateSync(raw)),
      chunk("IEND", Buffer.alloc(0)),
    ]);

    writeFileSync(filepath, png);
    console.log(`Grid ${width}x${height} written to ${filepath}`);
  }

  public removeHighlight(p: Point): void {
    const key = pointToKey(p);
    this.highlights.delete(key);
  }

  public resetInput() {
    this.setInput(this.originalInput);
  }

  public setInput(input: string) {
    this.input = input;
    this.lines = this.input.split(/\n/gi);
    this.grid = this.lines.map((line) => line.split(""));
  }

  public setValue(p: Point, v: any): void {
    this.grid[p.y][p.x] = v;
  }
}
