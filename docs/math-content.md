# Math Content Reference

Documentation of all 76 math problem templates in Treasure Peak, organized by skill category.

---

## Template System

Each problem template consists of:
- **Contract**: Metadata (templateId, applicable rank range, answer range, operations, input type)
- **Generator**: `generate(rank)` function returning a fresh `Problem` instance

### Problem Interface

```typescript
interface Problem {
  id: string;                    // Unique instance ID
  templateId: string;            // Source template
  question: string;              // Display text
  correctAnswer: number | string;
  answerType: 'number' | 'clock' | 'coins' | 'multipleChoice' | 'dragAndDrop';
  choices?: string[];            // For multiple choice
  hint?: string;                 // Shown after 2 wrong attempts
  explanation?: string;          // Shown after 3 wrong attempts
  difficulty: number;            // 1-7
  skill: string;                 // Category tag
  visualData?: Record<string, unknown>;  // For UI rendering
}
```

### Visual Data Types

The `ProblemOverlay` React component renders these visual types:

| Type | Description | Rendering |
|------|-------------|-----------|
| `objectGrid` | Grid of countable objects | Emoji grid (snowflakes, stars, etc.) |
| `twoGroups` | Two labeled groups to compare | Side-by-side emoji groups |
| `groupsOfTen` | Bags/boxes of 10 items | Boxed emoji groups |
| `fingers` | Finger counting | ☝️ emoji row |
| `largeNumber` | Number recognition | Large yellow number display |

---

## Categories

### 1. Counting (8 templates, ranks 1-2)
**File**: `src/data/problems/counting.ts`

| Template | Input | Description |
|----------|-------|-------------|
| counting-objects | number | Count emoji objects displayed visually |
| counting-number-recognition | multipleChoice | Identify a displayed number |
| counting-compare-groups | multipleChoice | Which emoji group has more? |
| counting-next-number | number | What comes after N? |
| counting-before-number | number | What comes before N? |
| counting-by-tens | number | Count bags of 10 (visual) |
| counting-order-numbers | multipleChoice | Order 3 numbers smallest to largest |
| counting-fingers | number | Count displayed fingers |

Rank 1: numbers up to 10-12. Rank 2: numbers up to 20-50.

### 2. Addition (6 templates, ranks 1-4)
**File**: `src/data/problems/addition.ts`

| Template | Input | Description |
|----------|-------|-------------|
| addition-single-digit | number | a + b (single digits) |
| addition-double-digit | number | a + b (up to 99) |
| addition-three-addends | number | a + b + c |
| addition-missing-addend | number | a + ? = c |
| addition-visual | number | Count combined object groups |
| addition-mc | multipleChoice | Multiple choice addition |

### 3. Subtraction (6 templates, ranks 1-4)
**File**: `src/data/problems/subtraction.ts`

| Template | Input | Description |
|----------|-------|-------------|
| subtraction-single-digit | number | a - b (single digits) |
| subtraction-double-digit | number | a - b (up to 99) |
| subtraction-missing | number | a - ? = c |
| subtraction-visual | number | Objects removed from group |
| subtraction-regrouping | number | Borrowing required |
| subtraction-mc | multipleChoice | Multiple choice subtraction |

### 4. Skip Counting (5 templates, ranks 2-4)
**File**: `src/data/problems/skip-counting.ts`

| Template | Input | Description |
|----------|-------|-------------|
| skip-count-by-2s | number | 2, 4, 6, 8, ? |
| skip-count-by-5s | number | 5, 10, 15, 20, ? |
| skip-count-by-10s | number | 10, 20, 30, 40, ? |
| skip-count-missing | number | 3, 6, ?, 12, 15 |
| skip-count-rule | multipleChoice | What's the counting pattern? |

### 5. Telling Time (7 templates, ranks 1-5)
**File**: `src/data/problems/telling-time.ts`

| Template | Input | Description |
|----------|-------|-------------|
| time-hour | multipleChoice | Read o'clock time |
| time-half-hour | multipleChoice | Read half-past time |
| time-quarter-hour | multipleChoice | Read quarter past/to |
| time-five-minutes | number | Read 5-minute intervals |
| time-exact-minutes | number | Read exact minutes |
| time-elapsed | number | How much time has passed? |
| time-word-problem | number | Time-based word problem |

Used by the Time Igloo challenge room.

### 6. Money (6 templates, ranks 2-5)
**File**: `src/data/problems/money.ts`

| Template | Input | Description |
|----------|-------|-------------|
| money-count-coins | number | Total value of shown coins |
| money-total-value | number | Add prices together |
| money-make-change | number | Change from a purchase |
| money-compare | multipleChoice | Which amount is more? |
| money-coin-combinations | number | Ways to make an amount |
| money-word-problem | number | Money word problem |

### 7. Place Value (5 templates, ranks 3-5)
**File**: `src/data/problems/place-value.ts`

| Template | Input | Description |
|----------|-------|-------------|
| place-value-identify | number | What digit is in the tens place? |
| place-value-expanded | number | 300 + 40 + 5 = ? |
| place-value-compare | multipleChoice | Which number is greater? |
| place-value-compose | number | 3 hundreds, 4 tens, 5 ones = ? |
| place-value-rounding | number | Round to nearest 10/100 |

Used by the Crystal Cave challenge room (crystal sizes = place values).

### 8. Balance (4 templates, ranks 2-5)
**File**: `src/data/problems/balance.ts`

| Template | Input | Description |
|----------|-------|-------------|
| balance-compare | multipleChoice | Which side is heavier? |
| balance-equation | number | Left side = right side, find ? |
| balance-missing-weight | number | What weight makes it balance? |
| balance-two-pan | number | Two-pan reasoning puzzle |

Used by the Gold Room challenge room.

### 9. Multiplication (5 templates, ranks 4-7)
**File**: `src/data/problems/multiplication.ts`

| Template | Input | Description |
|----------|-------|-------------|
| multiplication-basic | number | a × b basic facts |
| multiplication-visual | number | Groups of items (visual) |
| multiplication-missing-factor | number | a × ? = c |
| multiplication-two-digit | number | ab × c (up to 99 × 9) |
| multiplication-mc | multipleChoice | Multiple choice multiplication |

### 10. Division (4 templates, ranks 4-7)
**File**: `src/data/problems/division.ts`

| Template | Input | Description |
|----------|-------|-------------|
| division-basic | number | a ÷ b basic facts |
| division-equal-sharing | number | Share N items among M groups |
| division-remainders | number | Division with remainder |
| division-mc | multipleChoice | Multiple choice division |

### 11. Fractions (5 templates, ranks 5-7)
**File**: `src/data/problems/fractions.ts`

| Template | Input | Description |
|----------|-------|-------------|
| fractions-identify | multipleChoice | What fraction is shaded? |
| fractions-compare | multipleChoice | Which fraction is larger? |
| fractions-equivalent | multipleChoice | Which fractions are equal? |
| fractions-add | number | a/d + b/d = ? |
| fractions-of-number | number | 1/3 of 12 = ? |

### 12. Word Problems (10 templates, ranks 5-7)
**File**: `src/data/problems/word-problems.ts`

| Template | Input | Description |
|----------|-------|-------------|
| word-add-subtract | number | Multi-step add/subtract |
| word-multiply | number | Multiplication scenario |
| word-divide | number | Division scenario |
| word-comparison | number | Comparing quantities |
| word-elapsed-time | number | Time-based scenario |
| word-money | number | Shopping/money scenario |
| word-measurement | number | Length/weight scenario |
| word-pattern | number | Pattern recognition in context |
| word-fraction | number | Fraction in real-world context |
| word-combined | number | Mixed operations |

---

## Difficulty Scaling

Each template uses the `rank` parameter (1-7) to scale difficulty:

- **Number ranges** increase (e.g., addition: 1-9 at rank 1, up to 99+99 at rank 4)
- **Operations** become more complex (e.g., regrouping, multi-step)
- **Answer types** may change (e.g., simple counting → multiple choice)
- **Distractors** become closer to the correct answer at higher ranks

## Adding New Templates

1. Create a file in `src/data/problems/` following the pattern
2. Export an array of `ProblemTemplate` objects
3. Import into `src/data/problems/index.ts` and add to `ALL_TEMPLATES`
4. If using `visualData`, add rendering support in `src/ui/ProblemOverlay.tsx`
5. Add unit tests in `src/__tests__/unit/ProblemEngine.test.ts`
