export interface EnemySpawnConfig {
  type: 'snowbully' | 'mischiefElf';
  position: { x: number; y: number };
  patrolPath: Array<{ x: number; y: number }>;
  speed: number;
}

export interface BridgeConfig {
  id: string;
  position: { x: number; y: number };
  width: number;
  broken: boolean;
  repairCost: number;
}

export class EnemyManager {
  private rank = 1;
  private levelWidth = 2400;
  private levelHeight = 600;

  setRank(rank: number): void {
    this.rank = rank;
  }

  setLevelDimensions(width: number, height: number): void {
    this.levelWidth = width;
    this.levelHeight = height;
  }

  generateEnemies(level: number): EnemySpawnConfig[] {
    const enemies: EnemySpawnConfig[] = [];

    // Snowbullies: 1 at low ranks, 2 at rank 4+
    const snowbullyCount = this.rank >= 4 ? 2 : 1;
    const baseSpeed = 100 + this.rank * 20;

    for (let i = 0; i < snowbullyCount; i++) {
      const y = 80 + Math.random() * 120;
      enemies.push({
        type: 'snowbully',
        position: { x: Math.random() * this.levelWidth, y },
        patrolPath: [
          { x: 50, y },
          { x: this.levelWidth - 50, y },
        ],
        speed: baseSpeed + Math.random() * 40,
      });
    }

    // Mischief Elves: appear at rank 2+
    if (this.rank >= 2) {
      const mischiefCount = Math.min(this.rank - 1, 3);
      for (let i = 0; i < mischiefCount; i++) {
        const x = 200 + Math.random() * (this.levelWidth - 400);
        const y = this.levelHeight * 0.5 + Math.random() * (this.levelHeight * 0.25);
        enemies.push({
          type: 'mischiefElf',
          position: { x, y },
          patrolPath: [
            { x: x - 100, y },
            { x: x + 100, y },
          ],
          speed: 60 + this.rank * 10,
        });
      }
    }

    return enemies;
  }

  generateBridges(level: number): BridgeConfig[] {
    if (this.rank < 4) return [];

    const bridgeCount = level === 1 ? 1 : level === 2 ? 2 : 2;
    const bridges: BridgeConfig[] = [];

    for (let i = 0; i < bridgeCount; i++) {
      bridges.push({
        id: `bridge-${level}-${i}`,
        position: {
          x: 300 + (i + 1) * (this.levelWidth / (bridgeCount + 1)),
          y: this.levelHeight * 0.65,
        },
        width: 80 + Math.random() * 40,
        broken: false,
        repairCost: 1,
      });
    }

    return bridges;
  }

  getSnowbullyDamage(): number {
    return 5; // lose 5 coins on hit
  }

  getMischiefElfDamage(): number {
    return 1; // lose 1 coin on dust hit
  }

  getMischiefElfReward(): number {
    return 2; // earn 2 coins on capture
  }
}
