export type FriendlyElfType = 'plain' | 'scroll' | 'goldenScroll';

export interface ElfSpawnConfig {
  type: FriendlyElfType;
  patrolPath: Array<{ x: number; y: number }>;
  scrollSkill?: string;
}

export class ElfSpawner {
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

  generateSpawns(level: number): ElfSpawnConfig[] {
    const spawns: ElfSpawnConfig[] = [];
    const elfCount = this.getElfCount();

    // Distribution: ~40% plain, ~35% scroll, ~25% golden scroll
    // Guarantee at least 1 golden scroll elf for snowball pile discovery
    const goldenCount = Math.max(1, Math.round(elfCount * 0.25));
    const scrollCount = Math.max(1, Math.round(elfCount * 0.35));
    const plainCount = elfCount - goldenCount - scrollCount;

    const positions = this.generateNonOverlappingPositions(elfCount);

    let idx = 0;
    for (let i = 0; i < plainCount && idx < positions.length; i++, idx++) {
      spawns.push({
        type: 'plain',
        patrolPath: this.generatePatrolPath(positions[idx]),
      });
    }

    const skills = this.getScrollSkillsForLevel(level);
    for (let i = 0; i < scrollCount && idx < positions.length; i++, idx++) {
      spawns.push({
        type: 'scroll',
        patrolPath: this.generatePatrolPath(positions[idx]),
        scrollSkill: skills[i % skills.length],
      });
    }

    for (let i = 0; i < goldenCount && idx < positions.length; i++, idx++) {
      spawns.push({
        type: 'goldenScroll',
        patrolPath: this.generatePatrolPath(positions[idx]),
        scrollSkill: skills[i % skills.length],
      });
    }

    return spawns;
  }

  private getElfCount(): number {
    const base = 6;
    return base + Math.min(this.rank - 1, 4);
  }

  private getScrollSkillsForLevel(level: number): string[] {
    const base = ['addition', 'subtraction', 'counting'];
    if (this.rank >= 2) base.push('skip counting');
    if (this.rank >= 3) base.push('place value');
    if (this.rank >= 4) base.push('multiplication');
    if (this.rank >= 5) base.push('fractions', 'word problem');

    // Level-specific emphasis
    if (level === 1) base.unshift('telling time');
    if (level === 2) base.unshift('balance', 'money');
    if (level === 3) base.unshift('place value', 'counting');

    return base;
  }

  private generateNonOverlappingPositions(count: number): Array<{ x: number; y: number }> {
    const positions: Array<{ x: number; y: number }> = [];
    const minDistance = 150;
    const margin = 100;

    for (let attempt = 0; attempt < count * 20 && positions.length < count; attempt++) {
      const x = margin + Math.random() * (this.levelWidth - margin * 2);
      const y = this.levelHeight * 0.5 + Math.random() * (this.levelHeight * 0.3);

      const tooClose = positions.some(
        (p) => Math.hypot(p.x - x, p.y - y) < minDistance
      );
      if (!tooClose) {
        positions.push({ x, y });
      }
    }

    // Fallback: just space evenly if random placement failed
    while (positions.length < count) {
      positions.push({
        x: margin + (positions.length / count) * (this.levelWidth - margin * 2),
        y: this.levelHeight * 0.6,
      });
    }

    return positions;
  }

  private generatePatrolPath(origin: { x: number; y: number }): Array<{ x: number; y: number }> {
    const range = 100 + Math.random() * 150;
    return [
      { x: origin.x - range / 2, y: origin.y },
      { x: origin.x + range / 2, y: origin.y },
    ];
  }
}
