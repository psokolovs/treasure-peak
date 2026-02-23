import React, { useState, useEffect, useRef, useMemo } from 'react';

interface Problem {
  id: string;
  question: string;
  correctAnswer: number | string;
  answerType: string;
  choices?: string[];
  hint?: string;
  explanation?: string;
  difficulty: number;
  skill: string;
  visualData?: Record<string, unknown>;
}

interface ProblemOverlayProps {
  problem: Problem;
  isGoldenScroll: boolean;
  onAnswer: (correct: boolean) => void;
  onClose: () => void;
}

/* ---- Emoji mappings for object types ---- */
const objectEmoji: Record<string, string> = {
  snowflakes: '❄️', crystals: '💎', 'pine cones': '🌲', icicles: '🧊',
  pebbles: '🪨', acorns: '🌰', stars: '⭐', mittens: '🧤',
};

/* ---- Renders the visual component for problems that have visualData ---- */
const VisualDisplay: React.FC<{ data: Record<string, unknown> }> = ({ data }) => {
  const type = data.type as string;

  if (type === 'objectGrid') {
    const count = data.count as number;
    const kind = data.objectKind as string;
    const emoji = objectEmoji[kind] || '●';
    // Lay out objects in rows of up to 5
    const items = Array.from({ length: count }, (_, i) => (
      <span key={i} className="text-2xl mx-1 inline-block">{emoji}</span>
    ));
    return (
      <div className="flex flex-wrap justify-center gap-1 py-2 max-w-[320px] mx-auto">
        {items}
      </div>
    );
  }

  if (type === 'twoGroups') {
    const groupA = data.groupA as { kind: string; count: number; label: string };
    const groupB = data.groupB as { kind: string; count: number; label: string };
    const emojiA = objectEmoji[groupA.kind] || '●';
    const emojiB = objectEmoji[groupB.kind] || '●';
    return (
      <div className="flex justify-center gap-6 py-2">
        <div className="text-center">
          <div className="font-ui text-xs text-blue-300 mb-1">{groupA.label}</div>
          <div className="flex flex-wrap justify-center gap-0.5 max-w-[140px]">
            {Array.from({ length: groupA.count }, (_, i) => (
              <span key={i} className="text-xl">{emojiA}</span>
            ))}
          </div>
        </div>
        <div className="text-gray-500 self-center text-xl">vs</div>
        <div className="text-center">
          <div className="font-ui text-xs text-blue-300 mb-1">{groupB.label}</div>
          <div className="flex flex-wrap justify-center gap-0.5 max-w-[140px]">
            {Array.from({ length: groupB.count }, (_, i) => (
              <span key={i} className="text-xl">{emojiB}</span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'groupsOfTen') {
    const groupCount = data.groupCount as number;
    const kind = data.objectKind as string;
    const emoji = objectEmoji[kind] || '●';
    return (
      <div className="flex flex-wrap justify-center gap-3 py-2">
        {Array.from({ length: groupCount }, (_, g) => (
          <div key={g} className="bg-[#1a1a4a] rounded-lg p-2 border border-[#3a3a6a]">
            <div className="flex flex-wrap justify-center w-[60px] gap-0.5">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className="text-xs">{emoji}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'fingers') {
    const count = data.count as number;
    return (
      <div className="flex justify-center gap-1 py-2 text-3xl">
        {Array.from({ length: count }, (_, i) => (
          <span key={i}>☝️</span>
        ))}
      </div>
    );
  }

  if (type === 'clockFace') {
    const hour = (data.hour as number) % 12;
    const minute = data.minute as number;
    const cx = 80, cy = 80, r = 70;
    // Hour hand: shorter, thicker
    const hourAngle = ((hour * 30) + (minute * 0.5) - 90) * (Math.PI / 180);
    const hx = cx + Math.cos(hourAngle) * 40;
    const hy = cy + Math.sin(hourAngle) * 40;
    // Minute hand: longer, thinner
    const minAngle = ((minute * 6) - 90) * (Math.PI / 180);
    const mx = cx + Math.cos(minAngle) * 58;
    const my = cy + Math.sin(minAngle) * 58;
    // Hour numbers
    const numbers = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1;
      const a = ((n * 30) - 90) * (Math.PI / 180);
      return { n, x: cx + Math.cos(a) * 55, y: cy + Math.sin(a) * 55 };
    });
    // Tick marks
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const a = ((i * 6) - 90) * (Math.PI / 180);
      const isHour = i % 5 === 0;
      const inner = r - (isHour ? 10 : 5);
      const outer = r - 2;
      return { x1: cx + Math.cos(a) * inner, y1: cy + Math.sin(a) * inner, x2: cx + Math.cos(a) * outer, y2: cy + Math.sin(a) * outer, isHour };
    });
    return (
      <div className="flex justify-center py-2">
        <svg width="160" height="160" viewBox="0 0 160 160">
          <circle cx={cx} cy={cy} r={r} fill="white" stroke="#333" strokeWidth="3" />
          {ticks.map((t, i) => (
            <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#666" strokeWidth={t.isHour ? 2 : 1} />
          ))}
          {numbers.map(({ n, x, y }) => (
            <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="bold" fill="#333">{n}</text>
          ))}
          <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#222" strokeWidth="4" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={mx} y2={my} stroke="#4444cc" strokeWidth="2" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="4" fill="#333" />
        </svg>
      </div>
    );
  }

  if (type === 'largeNumber') {
    const value = data.value as number;
    return (
      <div className="text-center py-2">
        <span className="text-5xl font-game text-yellow-300">{value}</span>
      </div>
    );
  }

  return null;
};

export const ProblemOverlay: React.FC<ProblemOverlayProps> = ({ problem, isGoldenScroll, onAnswer, onClose }) => {
  const [answer, setAnswer] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | 'hint' | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const startTime = useRef(Date.now());

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Keyboard shortcuts: number keys for multiple choice, Enter to submit, Escape to skip
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (feedback === 'correct') return;
      if (problem.choices && e.key >= '1' && e.key <= '4') {
        const idx = parseInt(e.key) - 1;
        if (idx < problem.choices.length) {
          setAnswer(problem.choices[idx]);
          submitRef.current?.focus();
        }
      }
      if (e.key === 'Enter' && problem.choices) {
        e.preventDefault();
        submitRef.current?.click();
      }
      if (e.key === 'Escape') {
        try { onAnswer(false); } catch (err) { console.error('ProblemOverlay: onAnswer error on escape', err); }
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [problem.choices, feedback, onAnswer, onClose]);

  const handleSubmit = () => {
    if (!answer.trim()) return;

    const isCorrect = String(problem.correctAnswer).toLowerCase() === answer.trim().toLowerCase();

    if (isCorrect) {
      setFeedback('correct');
      setTimeout(() => {
        try { onAnswer(true); } catch (e) { console.error('ProblemOverlay: onAnswer error', e); }
        onClose();
      }, 1200);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (newAttempts >= 3) {
        setShowExplanation(true);
        setFeedback('wrong');
        setTimeout(() => {
          try { onAnswer(false); } catch (e) { console.error('ProblemOverlay: onAnswer error', e); }
          onClose();
        }, 3000);
      } else if (newAttempts >= 2 && problem.hint) {
        setFeedback('hint');
      } else {
        setFeedback('wrong');
      }
      setAnswer('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className={`w-[420px] rounded-xl p-6 shadow-2xl border-2 ${
        isGoldenScroll ? 'bg-[#2a2a1a] border-yellow-500' : 'bg-[#1a1a3a] border-blue-500'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <span className={`font-game text-xs ${isGoldenScroll ? 'text-yellow-400' : 'text-blue-400'}`}>
            {isGoldenScroll ? '★ Golden Scroll ★' : 'Math Problem'}
          </span>
          <span className="font-ui text-xs text-gray-500">
            Skill: {problem.skill}
          </span>
        </div>

        {/* Question */}
        <div className="bg-[#0a0a2a] rounded-lg p-4 mb-4">
          <p className="font-ui text-lg text-white text-center leading-relaxed">
            {problem.question}
          </p>
          {problem.visualData && (
            <div className="mt-3 border-t border-[#2a2a5a] pt-3">
              <VisualDisplay data={problem.visualData} />
            </div>
          )}
        </div>

        {/* Multiple choice */}
        {problem.choices ? (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {problem.choices.map((choice, i) => (
              <button
                key={i}
                onClick={() => { setAnswer(choice); submitRef.current?.focus(); }}
                className={`p-3 rounded-lg font-ui text-sm border transition-colors ${
                  answer === choice
                    ? 'bg-yellow-500 text-black border-yellow-400'
                    : 'bg-[#2a2a4a] text-white border-[#3a3a6a] hover:border-yellow-400'
                }`}
              >
                {choice}
              </button>
            ))}
          </div>
        ) : (
          /* Text input */
          <div className="mb-4">
            <input
              ref={inputRef}
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Your answer..."
              className="w-full bg-[#0a0a2a] border-2 border-[#3a3a6a] focus:border-yellow-400 rounded-lg px-4 py-3 text-white text-xl text-center font-ui focus:outline-none"
              autoComplete="off"
            />
          </div>
        )}

        {/* Submit button */}
        <button
          ref={submitRef}
          onClick={handleSubmit}
          disabled={!answer.trim() || feedback === 'correct'}
          className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-600 disabled:text-gray-400 rounded-lg py-3 font-game text-sm text-black transition-colors mb-3"
        >
          {feedback === 'correct' ? 'Correct!' : 'Submit Answer'}
        </button>

        {/* Feedback */}
        {feedback === 'correct' && (
          <div className="text-center">
            <p className="font-game text-sm text-green-400 animate-pulse">
              Great job!
            </p>
          </div>
        )}

        {feedback === 'wrong' && !showExplanation && (
          <div className="text-center">
            <p className="font-ui text-sm text-orange-400">
              Almost! Try again. ({3 - attempts} {3 - attempts === 1 ? 'try' : 'tries'} left)
            </p>
          </div>
        )}

        {feedback === 'hint' && problem.hint && (
          <div className="text-center">
            <p className="font-ui text-sm text-blue-300">
              Hint: {problem.hint}
            </p>
          </div>
        )}

        {showExplanation && (
          <div className="text-center space-y-1">
            <p className="font-ui text-sm text-orange-400">
              The answer is: <span className="font-bold text-yellow-400">{problem.correctAnswer}</span>
            </p>
            {problem.explanation && (
              <p className="font-ui text-xs text-gray-400">
                {problem.explanation}
              </p>
            )}
          </div>
        )}

        {/* Skip button (always available) */}
        <button
          onClick={() => {
            try { onAnswer(false); } catch (e) { console.error('ProblemOverlay: onAnswer error on skip', e); }
            onClose();
          }}
          disabled={feedback === 'correct'}
          className="w-full mt-2 text-gray-500 hover:text-gray-300 text-xs font-ui transition-colors disabled:opacity-30"
        >
          Skip this problem
        </button>
      </div>
    </div>
  );
};
