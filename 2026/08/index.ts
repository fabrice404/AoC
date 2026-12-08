import AoCPuzzle from "../../puzzle";

/** Sum of the integers 1..k */
const triangle = (k: number): number => (k * (k + 1)) / 2;

export default class Puzzle extends AoCPuzzle {
  private length: number = 0;
  private seed: string = "";
  private start: number = 0;

  private getPassword(seed: string, start: number, length: number): string {
    let password = "";
    for (let position = start; position < start + length; position += 1) {
      password += seed[this.toSeedPosition(position, seed.length) - 1];
    }
    return password;
  }

  private toSeedPosition(position: number, seedLength: number): number {
    while (position > seedLength) {
      const offset = position - seedLength;

      // smallest block k such that triangle(k) >= offset
      let block = Math.floor((Math.sqrt(8 * offset + 1) - 1) / 2);
      while (triangle(block) < offset) {
        block += 1;
      }

      const indexInBlock = offset - triangle(block - 1); // 1..block
      position = 2 * block - indexInBlock;
    }
    return position;
  }

  public async part1(): Promise<string | number> {
    const [, seed, start, length] = this.input.match(/Seed: (.+)\nPassword start: (\d+)\nPassword length: (\d+)/)!;
    this.length = Number(length);
    this.seed = seed;
    this.start = Number(start);

    return this.getPassword(this.seed, this.start, this.length);
  }

  public async part2(): Promise<string | number> {
    return this.getPassword(this.seed, this.start + 10e13, this.length);
  }
}
