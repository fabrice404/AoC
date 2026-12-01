// Written by Claude (Claude Code, Opus 5.5)

import AoCPuzzle from "../../puzzle";

interface Packet {
  children: Packet[];
  type: number;
  value: bigint;
  version: number;
}

export default class Puzzle extends AoCPuzzle {
  private bits = "";

  private pos = 0;

  private evaluate(p: Packet): bigint {
    const values = p.children.map((c) => this.evaluate(c));
    switch (p.type) {
      case 0:
        return values.reduce((a, b) => a + b, 0n);
      case 1:
        return values.reduce((a, b) => a * b, 1n);
      case 2:
        return values.reduce((a, b) => (b < a ? b : a));
      case 3:
        return values.reduce((a, b) => (b > a ? b : a));
      case 4:
        return p.value;
      case 5:
        return values[0] > values[1] ? 1n : 0n;
      case 6:
        return values[0] < values[1] ? 1n : 0n;
      default:
        return values[0] === values[1] ? 1n : 0n;
    }
  }

  private parse(): Packet {
    this.bits = this.input
      .trim()
      .split("")
      .map((c) => parseInt(c, 16).toString(2).padStart(4, "0"))
      .join("");
    this.pos = 0;
    return this.readPacket();
  }

  private read(n: number): number {
    const v = parseInt(this.bits.slice(this.pos, this.pos + n), 2);
    this.pos += n;
    return v;
  }

  private readPacket(): Packet {
    const version = this.read(3);
    const type = this.read(3);
    const packet: Packet = { children: [], type, value: 0n, version };

    if (type === 4) {
      let more = 1;
      while (more) {
        more = this.read(1);
        packet.value = packet.value * 16n + BigInt(this.read(4));
      }
    } else if (this.read(1) === 0) {
      const length = this.read(15);
      const end = this.pos + length;
      while (this.pos < end) {
        packet.children.push(this.readPacket());
      }
    } else {
      const count = this.read(11);
      for (let i = 0; i < count; i += 1) {
        packet.children.push(this.readPacket());
      }
    }
    return packet;
  }

  private versionSum(p: Packet): number {
    return p.version + p.children.reduce((acc, c) => acc + this.versionSum(c), 0);
  }

  public async part1(): Promise<string | number> {
    return this.versionSum(this.parse());
  }

  public async part2(): Promise<string | number> {
    return this.evaluate(this.parse()).toString();
  }
}
