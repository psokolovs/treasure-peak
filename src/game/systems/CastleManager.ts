export interface PatternPuzzle {
  sequence: number[];
  answer: number;
  hint: string;
  rule: string;
}

export interface MazeLayout {
  width: number;
  height: number;
  ladders: Array<{ x: number; yStart: number; yEnd: number; isCorrectPath: boolean }>;
  platforms: Array<{ x: number; y: number; width: number }>;
  villainPatrol: Array<{ x: number; y: number }>;
  startPosition: { x: number; y: number };
  exitPosition: { x: number; y: number };
}

export class CastleManager {
  private rank = 1;

  setRank(rank: number): void {
    this.rank = rank;
  }

  generateYetiPuzzle(): PatternPuzzle {
    const generators = this.getPatternGenerators();
    const gen = generators[Math.floor(Math.random() * generators.length)];
    return gen();
  }

  private getPatternGenerators(): Array<() => PatternPuzzle> {
    const generators: Array<() => PatternPuzzle> = [];

    // Count by N
    generators.push(() => {
      const step = this.rank <= 2 ? pickFrom([2, 5, 10]) : pickFrom([3, 4, 6, 7, 8, 9]);
      const start = Math.floor(Math.random() * 5) * step;
      const seq = Array.from({ length: 4 }, (_, i) => start + i * step);
      return {
        sequence: seq,
        answer: start + 4 * step,
        hint: `The numbers increase by ${step} each time.`,
        rule: `+${step}`,
      };
    });

    // Count down by N
    generators.push(() => {
      const step = this.rank <= 3 ? pickFrom([2, 5, 10]) : pickFrom([3, 7, 9, 11]);
      const start = step * 8 + Math.floor(Math.random() * step * 3);
      const seq = Array.from({ length: 4 }, (_, i) => start - i * step);
      return {
        sequence: seq,
        answer: start - 4 * step,
        hint: `The numbers decrease by ${step} each time.`,
        rule: `-${step}`,
      };
    });

    if (this.rank >= 3) {
      // Doubling
      generators.push(() => {
        const start = pickFrom([2, 3, 5]);
        const seq = Array.from({ length: 4 }, (_, i) => start * Math.pow(2, i));
        return {
          sequence: seq,
          answer: start * Math.pow(2, 4),
          hint: 'Each number is double the last one.',
          rule: '×2',
        };
      });
    }

    if (this.rank >= 4) {
      // Alternating pattern
      generators.push(() => {
        const a = pickFrom([1, 2, 3]);
        const b = pickFrom([5, 7, 10]);
        const seq = [a, b, a + 1, b + 1, a + 2];
        return {
          sequence: seq.slice(0, 4),
          answer: seq[4],
          hint: 'Look at the odd and even positions separately.',
          rule: 'alternating +1',
        };
      });

      // Multiply by N
      generators.push(() => {
        const mult = pickFrom([3, 4, 5]);
        const start = pickFrom([1, 2]);
        const seq = Array.from({ length: 4 }, (_, i) => start * Math.pow(mult, i));
        return {
          sequence: seq,
          answer: start * Math.pow(mult, 4),
          hint: `Each number is ${mult} times the last one.`,
          rule: `×${mult}`,
        };
      });
    }

    return generators;
  }

  generateMazeLayout(): MazeLayout {
    const complexity = Math.min(this.rank, 5);
    const width = 600;
    const height = 400 + complexity * 50;
    const ladderCount = 3 + complexity * 2;
    const correctPathLength = 2 + complexity;

    const platforms: MazeLayout['platforms'] = [];
    const ladders: MazeLayout['ladders'] = [];
    const platformCount = correctPathLength + 1;
    const platformHeight = height / (platformCount + 1);
    const segmentCount = 2 + Math.floor(complexity / 2);
    const segWidth = width / segmentCount;
    const platWidth = segWidth - 20;

    // Phase 1: Generate random platforms (decorative + some path coverage)
    for (let row = 0; row < platformCount; row++) {
      const y = height - (row + 1) * platformHeight;
      for (let s = 0; s < segmentCount; s++) {
        if (Math.random() < 0.7 || row === 0) {
          platforms.push({
            x: s * segWidth + 10,
            y,
            width: platWidth,
          });
        }
      }
    }

    // Phase 2: Generate correct-path ladders with platform guarantees
    let currentX = width * 0.3 + Math.random() * width * 0.4;

    // First ladder: ground floor up to first platform
    const row0Y = height - platformHeight;
    this.ensurePlatformAt(platforms, currentX, row0Y, width, platWidth);
    ladders.push({
      x: currentX,
      yStart: height - 10,
      yEnd: row0Y,
      isCorrectPath: true,
    });

    // Remaining ladders connect each platform to the one above it
    for (let row = 0; row < platformCount - 1; row++) {
      const rowY = height - (row + 1) * platformHeight;
      const nextRowY = height - (row + 2) * platformHeight;

      // Find the platform the player stands on at rowY
      const standingPlatform = platforms.find(
        (p) => p.y === rowY && currentX >= p.x && currentX <= p.x + p.width,
      );

      // Pick next ladder X: drift randomly but stay within the standing platform
      let nextX = currentX + (Math.random() - 0.5) * 200;
      if (standingPlatform) {
        nextX = Math.max(
          standingPlatform.x + 10,
          Math.min(standingPlatform.x + standingPlatform.width - 10, nextX),
        );
      }
      nextX = Math.max(50, Math.min(width - 50, nextX));

      // Guarantee a platform at the top of this ladder
      this.ensurePlatformAt(platforms, nextX, nextRowY, width, platWidth);

      ladders.push({
        x: nextX,
        yStart: rowY,
        yEnd: nextRowY,
        isCorrectPath: true,
      });

      currentX = nextX;
    }

    // Final ladder: top platform up to exit zone
    const exitY = 30;
    const topPlatY = height - platformCount * platformHeight;
    ladders.push({
      x: width / 2,
      yStart: topPlatY,
      yEnd: exitY,
      isCorrectPath: true,
    });
    // Ensure a platform exists under this final ladder's base
    this.ensurePlatformAt(platforms, width / 2, topPlatY, width, platWidth);

    // Phase 3: Generate fake ladders (dead ends)
    const fakeLadderCount = ladderCount - correctPathLength;
    for (let i = 0; i < fakeLadderCount; i++) {
      const row = Math.floor(Math.random() * (platformCount - 1));
      ladders.push({
        x: Math.random() * (width - 100) + 50,
        yStart: height - (row + 1) * platformHeight,
        yEnd: height - (row + 1.5) * platformHeight,
        isCorrectPath: false,
      });
    }

    // Phase 4: Villain patrol
    const villainPatrol: Array<{ x: number; y: number }> = [];
    for (let row = 1; row < platformCount; row += 2) {
      const y = height - (row + 1) * platformHeight;
      villainPatrol.push({ x: 50, y }, { x: width - 50, y });
    }

    return {
      width,
      height,
      ladders,
      platforms,
      villainPatrol,
      startPosition: { x: width / 2, y: height - 30 },
      exitPosition: { x: width / 2, y: 30 },
    };
  }

  private ensurePlatformAt(
    platforms: MazeLayout['platforms'],
    x: number,
    y: number,
    mazeWidth: number,
    minWidth: number,
  ): void {
    const exists = platforms.some(
      (p) => p.y === y && x >= p.x && x <= p.x + p.width,
    );
    if (exists) return;

    const px = Math.max(0, Math.min(mazeWidth - minWidth, x - minWidth / 2));
    platforms.push({ x: px, y, width: minWidth });
  }

  getVillainSpeed(): number {
    return 60 + this.rank * 20;
  }
}

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
