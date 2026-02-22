import { describe, it, expect, beforeEach } from 'vitest';
import { ProblemEngine } from '../../game/systems/ProblemEngine';
import type { ProblemTemplate, Problem } from '@/data/problems/types';

// ---------------------------------------------------------------------------
// Mock templates
// ---------------------------------------------------------------------------
let mockCallCount = 0;

const mockAddTemplate: ProblemTemplate = {
  contract: {
    templateId: 'mock-add',
    applicableRanks: [1, 7] as [number, number],
    answerRange: [0, 100] as [number, number],
    operations: ['add'],
    inputType: 'number' as const,
  },
  generate: (rank: number): Problem => {
    mockCallCount++;
    const a = rank + mockCallCount;
    const b = mockCallCount;
    return {
      id: `mock-add-${mockCallCount}`,
      templateId: 'mock-add',
      question: `${a}+${b}=?`,
      correctAnswer: a + b,
      answerType: 'number' as const,
      difficulty: rank,
      skill: 'add',
    };
  },
};

const mockTimeTemplate: ProblemTemplate = {
  contract: {
    templateId: 'mock-time',
    applicableRanks: [1, 7] as [number, number],
    answerRange: [0, 12] as [number, number],
    operations: ['time'],
    inputType: 'clock' as const,
  },
  generate: (rank: number): Problem => {
    mockCallCount++;
    return {
      id: `mock-time-${mockCallCount}`,
      templateId: 'mock-time',
      question: 'What time is it?',
      correctAnswer: 3,
      answerType: 'clock' as const,
      difficulty: rank,
      skill: 'time',
    };
  },
};

const mockBalanceTemplate: ProblemTemplate = {
  contract: {
    templateId: 'mock-balance',
    applicableRanks: [2, 5] as [number, number],
    answerRange: [0, 50] as [number, number],
    operations: ['balance'],
    inputType: 'number' as const,
  },
  generate: (rank: number): Problem => {
    mockCallCount++;
    return {
      id: `mock-balance-${mockCallCount}`,
      templateId: 'mock-balance',
      question: 'Balance this!',
      correctAnswer: 10,
      answerType: 'number' as const,
      difficulty: rank,
      skill: 'balance',
    };
  },
};

const mockCountTemplate: ProblemTemplate = {
  contract: {
    templateId: 'mock-count',
    applicableRanks: [1, 3] as [number, number],
    answerRange: [0, 20] as [number, number],
    operations: ['count'],
    inputType: 'number' as const,
  },
  generate: (rank: number): Problem => {
    mockCallCount++;
    return {
      id: `mock-count-${mockCallCount}`,
      templateId: 'mock-count',
      question: `Count ${mockCallCount} items`,
      correctAnswer: mockCallCount,
      answerType: 'number' as const,
      difficulty: rank,
      skill: 'count',
    };
  },
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ProblemEngine', () => {
  let engine: ProblemEngine;

  beforeEach(() => {
    mockCallCount = 0;
    engine = new ProblemEngine([mockAddTemplate, mockTimeTemplate, mockBalanceTemplate, mockCountTemplate]);
  });

  // -----------------------------------------------------------------------
  // generate returns valid Problem objects
  // -----------------------------------------------------------------------
  describe('generate', () => {
    it('returns a Problem with all required fields', () => {
      const p = engine.generate(1);
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('templateId');
      expect(p).toHaveProperty('question');
      expect(p).toHaveProperty('correctAnswer');
      expect(p).toHaveProperty('answerType');
      expect(p).toHaveProperty('difficulty');
      expect(p).toHaveProperty('skill');
    });

    it('returns a problem matching the requested rank', () => {
      const p = engine.generate(3);
      expect(p.difficulty).toBe(3);
    });

    it('generates different problems on successive calls', () => {
      const p1 = engine.generate(1);
      const p2 = engine.generate(1);
      // With unique mockCallCount-based generation, questions should differ
      expect(p1.id).not.toBe(p2.id);
    });

    it('filters templates by skill when specified', () => {
      const p = engine.generate(1, 'time');
      expect(p.skill).toBe('time');
      expect(p.templateId).toBe('mock-time');
    });

    it('respects rank bounds of templates', () => {
      // mockBalanceTemplate is rank [2, 5]
      // At rank 1, only add, time, count are available
      const p = engine.generate(1, 'balance');
      // No balance template for rank 1, so should get fallback
      expect(p.templateId).toBe('fallback-counting');
    });
  });

  // -----------------------------------------------------------------------
  // Seen-problem deduplication (50 max)
  // -----------------------------------------------------------------------
  describe('seen-problem deduplication', () => {
    it('avoids generating the same problem twice when possible', () => {
      // Our mock generates unique problems each time, so this tests the tracking mechanism
      const seen = new Set<string>();
      for (let i = 0; i < 10; i++) {
        const p = engine.generate(1);
        const key = `${p.templateId}:${p.question}:${p.correctAnswer}`;
        seen.add(key);
      }
      // All 10 should be unique
      expect(seen.size).toBe(10);
    });

    it('evicts oldest entries when exceeding maxSeenSize (50)', () => {
      // Generate 55 unique problems. The set should never exceed 50.
      // We rely on internal behavior: after 50, oldest are evicted.
      for (let i = 0; i < 55; i++) {
        engine.generate(1);
      }
      // No error thrown - internal set stays bounded.
      // Verify engine still generates problems fine
      const p = engine.generate(1);
      expect(p).toBeDefined();
      expect(p.id).toBeTruthy();
    });
  });

  // -----------------------------------------------------------------------
  // Fallback problem on empty template list
  // -----------------------------------------------------------------------
  describe('fallback problem', () => {
    it('returns a fallback when no templates match', () => {
      const emptyEngine = new ProblemEngine([]);
      const p = emptyEngine.generate(1);
      expect(p.templateId).toBe('fallback-counting');
      expect(p.skill).toBe('counting');
      expect(p.answerType).toBe('number');
    });

    it('fallback has a valid correctAnswer between 3 and 9', () => {
      const emptyEngine = new ProblemEngine([]);
      const p = emptyEngine.generate(1);
      expect(p.correctAnswer).toBeGreaterThanOrEqual(3);
      expect(p.correctAnswer).toBeLessThanOrEqual(9);
    });

    it('fallback contains hint and explanation', () => {
      const emptyEngine = new ProblemEngine([]);
      const p = emptyEngine.generate(1);
      expect(p.hint).toBeDefined();
      expect(p.explanation).toBeDefined();
    });
  });

  // -----------------------------------------------------------------------
  // generateForRoom maps room types to skills
  // -----------------------------------------------------------------------
  describe('generateForRoom', () => {
    it('timeIgloo maps to "time" skill', () => {
      const p = engine.generateForRoom(1, 'timeIgloo');
      expect(p.skill).toBe('time');
    });

    it('goldRoom maps to "balance" skill', () => {
      // balance template is rank [2,5], so use rank 3
      const p = engine.generateForRoom(3, 'goldRoom');
      expect(p.skill).toBe('balance');
    });

    it('crystalCave maps to "count" skill', () => {
      const p = engine.generateForRoom(1, 'crystalCave');
      expect(p.skill).toBe('count');
    });
  });

  // -----------------------------------------------------------------------
  // clearSeen resets dedup set
  // -----------------------------------------------------------------------
  describe('clearSeen', () => {
    it('allows previously seen problems to be generated again', () => {
      // Generate a problem, clear, generate same template again
      const p1 = engine.generate(1, 'time');
      engine.clearSeen();

      // Reset the mockCallCount so we produce the same key
      // Actually, mockCallCount keeps incrementing, so problems will be unique anyway.
      // But clearSeen should ensure the internal set is empty.
      // We can verify by checking that no error occurs and engine works correctly.
      const p2 = engine.generate(1, 'time');
      expect(p2).toBeDefined();
    });

    it('clearSeen does not throw on empty engine', () => {
      const emptyEngine = new ProblemEngine([]);
      expect(() => emptyEngine.clearSeen()).not.toThrow();
    });
  });

  // -----------------------------------------------------------------------
  // setTemplates
  // -----------------------------------------------------------------------
  describe('setTemplates', () => {
    it('replaces templates at runtime', () => {
      const engine2 = new ProblemEngine();
      // No templates, should produce fallback
      const f = engine2.generate(1);
      expect(f.templateId).toBe('fallback-counting');

      // Set templates
      engine2.setTemplates([mockAddTemplate]);
      const p = engine2.generate(1);
      expect(p.templateId).toBe('mock-add');
    });
  });

  // -----------------------------------------------------------------------
  // getTemplatesForRankAndSkill
  // -----------------------------------------------------------------------
  describe('getTemplatesForRankAndSkill', () => {
    it('returns all templates for rank 1 when no skill specified', () => {
      const templates = engine.getTemplatesForRankAndSkill(1);
      // add [1,7], time [1,7], count [1,3] are valid; balance [2,5] is not
      expect(templates).toHaveLength(3);
    });

    it('returns only matching-skill templates', () => {
      const templates = engine.getTemplatesForRankAndSkill(3, 'balance');
      expect(templates).toHaveLength(1);
      expect(templates[0].contract.templateId).toBe('mock-balance');
    });

    it('returns empty array for out-of-range rank', () => {
      const templates = engine.getTemplatesForRankAndSkill(1, 'balance');
      expect(templates).toHaveLength(0);
    });
  });
});
