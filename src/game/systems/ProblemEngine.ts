import { Problem, ProblemTemplate, TemplateContract } from '@/data/problems';

export class ProblemEngine {
  private seenProblems = new Set<string>();
  private maxSeenSize = 50;
  private allTemplates: ProblemTemplate[] = [];

  constructor(templates?: ProblemTemplate[]) {
    if (templates) {
      this.allTemplates = templates;
    }
  }

  setTemplates(templates: ProblemTemplate[]): void {
    this.allTemplates = templates;
  }

  getTemplatesForRankAndSkill(rank: number, skill?: string): ProblemTemplate[] {
    return this.allTemplates.filter((t) => {
      const [minRank, maxRank] = t.contract.applicableRanks;
      const rankMatch = rank >= minRank && rank <= maxRank;
      const skillMatch = !skill || t.contract.operations.includes(skill);
      return rankMatch && skillMatch;
    });
  }

  generate(rank: number, skill?: string): Problem {
    const applicable = this.getTemplatesForRankAndSkill(rank, skill);

    if (applicable.length === 0) {
      return this.fallbackProblem();
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      const template = applicable[Math.floor(Math.random() * applicable.length)];
      try {
        const problem = template.generate(rank);
        const key = `${problem.templateId}:${problem.question}:${problem.correctAnswer}`;

        if (!this.seenProblems.has(key)) {
          this.seenProblems.add(key);
          if (this.seenProblems.size > this.maxSeenSize) {
            const first = this.seenProblems.values().next().value;
            if (first) this.seenProblems.delete(first);
          }
          return problem;
        }
      } catch (err) {
        console.error(`ProblemEngine: template ${template.contract.templateId} failed`, err);
      }
    }

    // Fallback: serve a duplicate or fallback problem
    const template = applicable[Math.floor(Math.random() * applicable.length)];
    try {
      return template.generate(rank);
    } catch {
      return this.fallbackProblem();
    }
  }

  generateForRoom(rank: number, roomType: 'timeIgloo' | 'goldRoom' | 'crystalCave'): Problem {
    const skillMap: Record<string, string> = {
      timeIgloo: 'time',
      goldRoom: 'balance',
      crystalCave: 'count',
    };
    return this.generate(rank, skillMap[roomType]);
  }

  generateYetiPattern(rank: number): Problem {
    return this.generate(rank, 'pattern');
  }

  private fallbackProblem(): Problem {
    const count = Math.floor(Math.random() * 7) + 3;
    return {
      id: `fallback-${Date.now()}`,
      templateId: 'fallback-counting',
      question: `Count the stars. How many do you see?`,
      correctAnswer: count,
      answerType: 'number',
      hint: 'Count each star carefully!',
      explanation: `There are ${count} stars.`,
      difficulty: 1,
      skill: 'counting',
      visualData: { type: 'objectGrid', objectKind: 'stars', count },
    };
  }

  clearSeen(): void {
    this.seenProblems.clear();
  }
}
