import { describe, it, expect, beforeEach } from 'vitest';
import { CastleManager } from '../../game/systems/CastleManager';

describe('CastleManager', () => {
  let cm: CastleManager;

  beforeEach(() => {
    cm = new CastleManager();
  });

  // -----------------------------------------------------------------------
  // generateYetiPuzzle returns valid puzzle with sequence + answer
  // -----------------------------------------------------------------------
  describe('generateYetiPuzzle', () => {
    it('returns a puzzle with a sequence array', () => {
      const puzzle = cm.generateYetiPuzzle();
      expect(Array.isArray(puzzle.sequence)).toBe(true);
      expect(puzzle.sequence.length).toBeGreaterThanOrEqual(4);
    });

    it('returns a puzzle with a numeric answer', () => {
      const puzzle = cm.generateYetiPuzzle();
      expect(typeof puzzle.answer).toBe('number');
    });

    it('returns a puzzle with a hint string', () => {
      const puzzle = cm.generateYetiPuzzle();
      expect(typeof puzzle.hint).toBe('string');
      expect(puzzle.hint.length).toBeGreaterThan(0);
    });

    it('returns a puzzle with a rule string', () => {
      const puzzle = cm.generateYetiPuzzle();
      expect(typeof puzzle.rule).toBe('string');
      expect(puzzle.rule.length).toBeGreaterThan(0);
    });

    it('generates puzzles successfully at rank 1', () => {
      cm.setRank(1);
      // Run multiple times to test randomness
      for (let i = 0; i < 20; i++) {
        const puzzle = cm.generateYetiPuzzle();
        expect(puzzle.sequence.length).toBeGreaterThanOrEqual(4);
        expect(typeof puzzle.answer).toBe('number');
      }
    });

    it('generates puzzles successfully at rank 4 (adds more pattern types)', () => {
      cm.setRank(4);
      for (let i = 0; i < 20; i++) {
        const puzzle = cm.generateYetiPuzzle();
        expect(puzzle.sequence.length).toBeGreaterThanOrEqual(4);
        expect(typeof puzzle.answer).toBe('number');
      }
    });

    it('generates puzzles successfully at rank 7', () => {
      cm.setRank(7);
      for (let i = 0; i < 20; i++) {
        const puzzle = cm.generateYetiPuzzle();
        expect(puzzle.sequence.length).toBeGreaterThanOrEqual(4);
        expect(typeof puzzle.answer).toBe('number');
      }
    });
  });

  // -----------------------------------------------------------------------
  // All puzzles have exactly one correct answer
  // -----------------------------------------------------------------------
  describe('puzzle answer correctness', () => {
    it('each puzzle has a single definite answer', () => {
      for (let rank = 1; rank <= 7; rank++) {
        cm.setRank(rank);
        for (let i = 0; i < 10; i++) {
          const puzzle = cm.generateYetiPuzzle();
          expect(typeof puzzle.answer).toBe('number');
          expect(Number.isFinite(puzzle.answer)).toBe(true);
        }
      }
    });

    it('count-up pattern: answer follows the sequence rule', () => {
      cm.setRank(1);
      // Generate many puzzles and check count-up ones
      for (let i = 0; i < 50; i++) {
        const puzzle = cm.generateYetiPuzzle();
        if (puzzle.rule.startsWith('+')) {
          const step = parseInt(puzzle.rule.slice(1));
          const expected = puzzle.sequence[puzzle.sequence.length - 1] + step;
          expect(puzzle.answer).toBe(expected);
        }
      }
    });

    it('count-down pattern: answer follows the sequence rule', () => {
      cm.setRank(1);
      for (let i = 0; i < 50; i++) {
        const puzzle = cm.generateYetiPuzzle();
        if (puzzle.rule.startsWith('-')) {
          const step = parseInt(puzzle.rule.slice(1));
          const expected = puzzle.sequence[puzzle.sequence.length - 1] - step;
          expect(puzzle.answer).toBe(expected);
        }
      }
    });
  });

  // -----------------------------------------------------------------------
  // Maze layout has at least one valid path
  // -----------------------------------------------------------------------
  describe('generateMazeLayout', () => {
    it('returns a layout with width and height', () => {
      const maze = cm.generateMazeLayout();
      expect(maze.width).toBeGreaterThan(0);
      expect(maze.height).toBeGreaterThan(0);
    });

    it('has at least one ladder with isCorrectPath=true', () => {
      for (let rank = 1; rank <= 7; rank++) {
        cm.setRank(rank);
        const maze = cm.generateMazeLayout();
        const correctLadders = maze.ladders.filter((l) => l.isCorrectPath);
        expect(correctLadders.length).toBeGreaterThanOrEqual(1);
      }
    });

    it('has start and exit positions', () => {
      const maze = cm.generateMazeLayout();
      expect(maze.startPosition).toBeDefined();
      expect(maze.exitPosition).toBeDefined();
      expect(typeof maze.startPosition.x).toBe('number');
      expect(typeof maze.startPosition.y).toBe('number');
      expect(typeof maze.exitPosition.x).toBe('number');
      expect(typeof maze.exitPosition.y).toBe('number');
    });

    it('exit is above the start (lower y value)', () => {
      const maze = cm.generateMazeLayout();
      expect(maze.exitPosition.y).toBeLessThan(maze.startPosition.y);
    });

    it('has platforms', () => {
      const maze = cm.generateMazeLayout();
      expect(maze.platforms.length).toBeGreaterThan(0);
    });

    it('has villain patrol points', () => {
      const maze = cm.generateMazeLayout();
      expect(maze.villainPatrol.length).toBeGreaterThan(0);
    });

    it('complexity increases with rank (more ladders at higher ranks)', () => {
      cm.setRank(1);
      const mazeR1 = cm.generateMazeLayout();

      cm.setRank(5);
      const mazeR5 = cm.generateMazeLayout();

      expect(mazeR5.ladders.length).toBeGreaterThan(mazeR1.ladders.length);
    });

    it('height increases with rank', () => {
      cm.setRank(1);
      const mazeR1 = cm.generateMazeLayout();

      cm.setRank(5);
      const mazeR5 = cm.generateMazeLayout();

      expect(mazeR5.height).toBeGreaterThan(mazeR1.height);
    });

    it('correct path ladders connect between platform levels', () => {
      const maze = cm.generateMazeLayout();
      const correctLadders = maze.ladders.filter((l) => l.isCorrectPath);
      for (const ladder of correctLadders) {
        expect(ladder.yEnd).toBeLessThan(ladder.yStart); // yEnd is above yStart
      }
    });

    it('every correct-path ladder top lands on a platform (except exit ladder)', () => {
      for (let rank = 1; rank <= 7; rank++) {
        cm.setRank(rank);
        for (let trial = 0; trial < 20; trial++) {
          const maze = cm.generateMazeLayout();
          const correctLadders = maze.ladders.filter((l) => l.isCorrectPath);
          // The final ladder reaches the exit zone, not a platform — skip it
          const exitLadder = correctLadders.reduce((min, l) =>
            l.yEnd < min.yEnd ? l : min,
          );
          for (const ladder of correctLadders) {
            if (ladder === exitLadder) continue;
            const hasPlatform = maze.platforms.some(
              (p) =>
                p.y === ladder.yEnd &&
                ladder.x >= p.x &&
                ladder.x <= p.x + p.width,
            );
            expect(
              hasPlatform,
              `Rank ${rank}, trial ${trial}: ladder at x=${ladder.x} yEnd=${ladder.yEnd} has no platform`,
            ).toBe(true);
          }
          // The exit ladder should end at the exit position
          expect(exitLadder.yEnd).toBe(maze.exitPosition.y);
        }
      }
    });

    it('consecutive correct-path ladders are reachable on the same platform row', () => {
      for (let rank = 1; rank <= 7; rank++) {
        cm.setRank(rank);
        for (let trial = 0; trial < 20; trial++) {
          const maze = cm.generateMazeLayout();
          const correctLadders = maze.ladders.filter((l) => l.isCorrectPath);
          for (let i = 0; i < correctLadders.length - 1; i++) {
            const topOfCurrent = correctLadders[i].yEnd;
            const baseOfNext = correctLadders[i + 1].yStart;
            // They connect at the same row
            expect(topOfCurrent).toBe(baseOfNext);

            // Both X positions should be on a platform at this row
            const platformsAtRow = maze.platforms.filter(
              (p) => p.y === topOfCurrent,
            );
            const currentOnPlatform = platformsAtRow.some(
              (p) =>
                correctLadders[i].x >= p.x &&
                correctLadders[i].x <= p.x + p.width,
            );
            const nextOnPlatform = platformsAtRow.some(
              (p) =>
                correctLadders[i + 1].x >= p.x &&
                correctLadders[i + 1].x <= p.x + p.width,
            );
            expect(
              currentOnPlatform,
              `Rank ${rank}: ladder ${i} top at x=${correctLadders[i].x} not on platform at y=${topOfCurrent}`,
            ).toBe(true);
            expect(
              nextOnPlatform,
              `Rank ${rank}: ladder ${i + 1} base at x=${correctLadders[i + 1].x} not on platform at y=${baseOfNext}`,
            ).toBe(true);
          }
        }
      }
    });

    it('maze has a complete correct path from ground to top', () => {
      for (let rank = 1; rank <= 7; rank++) {
        cm.setRank(rank);
        for (let trial = 0; trial < 10; trial++) {
          const maze = cm.generateMazeLayout();
          const correctLadders = maze.ladders
            .filter((l) => l.isCorrectPath)
            .sort((a, b) => b.yStart - a.yStart); // bottom-to-top

          expect(correctLadders.length).toBeGreaterThanOrEqual(2);

          // First ladder starts near ground
          expect(correctLadders[0].yStart).toBeGreaterThan(maze.height - 50);

          // Last ladder ends near the top
          expect(
            correctLadders[correctLadders.length - 1].yEnd,
          ).toBeLessThan(maze.height * 0.3);

          // Each ladder's yEnd matches next ladder's yStart (connected chain)
          for (let i = 0; i < correctLadders.length - 1; i++) {
            expect(correctLadders[i].yEnd).toBe(
              correctLadders[i + 1].yStart,
            );
          }
        }
      }
    });
  });

  // -----------------------------------------------------------------------
  // Villain speed scales with rank
  // -----------------------------------------------------------------------
  describe('villain speed', () => {
    it('getVillainSpeed returns base + rank*20', () => {
      cm.setRank(1);
      expect(cm.getVillainSpeed()).toBe(80); // 60 + 1*20

      cm.setRank(3);
      expect(cm.getVillainSpeed()).toBe(120); // 60 + 3*20

      cm.setRank(7);
      expect(cm.getVillainSpeed()).toBe(200); // 60 + 7*20
    });

    it('villain speed increases monotonically with rank', () => {
      let prevSpeed = 0;
      for (let rank = 1; rank <= 7; rank++) {
        cm.setRank(rank);
        const speed = cm.getVillainSpeed();
        expect(speed).toBeGreaterThan(prevSpeed);
        prevSpeed = speed;
      }
    });
  });

  // -----------------------------------------------------------------------
  // setRank
  // -----------------------------------------------------------------------
  describe('setRank', () => {
    it('affects puzzle generators (rank 3+ enables doubling pattern)', () => {
      cm.setRank(3);
      let foundDoubling = false;
      // Try many times - at rank 3 the doubling generator should be available
      for (let i = 0; i < 100; i++) {
        const puzzle = cm.generateYetiPuzzle();
        if (puzzle.rule === '\u00d72') {
          foundDoubling = true;
          break;
        }
      }
      expect(foundDoubling).toBe(true);
    });

    it('rank 1 does not produce doubling or alternating patterns', () => {
      cm.setRank(1);
      for (let i = 0; i < 100; i++) {
        const puzzle = cm.generateYetiPuzzle();
        expect(puzzle.rule).not.toBe('\u00d72');
        expect(puzzle.rule).not.toContain('alternating');
      }
    });
  });
});
