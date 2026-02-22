# Treasure Peak — Game Specification v2

> A web-based educational math adventure game for kids ages 6–10, faithfully inspired by *Treasure MathStorm!* and *Treasure Mountain!* by The Learning Company.

---

## 1. Game Overview

### Concept
The player is a young explorer ascending **Treasure Peak**, a magical mountain frozen by the villainous **Master of Mischief** and his Weather Machine. The storm has scattered the kingdom's treasures, broken the clocks, unbalanced the gold scales, and crumbled the crystal caves. The player must climb the mountain, solve math challenges, collect buried treasures, and deposit them in the castle at the summit — over and over, with escalating difficulty — until all **450 treasures** are recovered, the Weather Machine is destroyed, and the mountain thaws back to spring.

### Core Loop (Per Ascent)
1. **Explore** a side-scrolling mountain level
2. **Catch elves** with a limited supply of nets
3. **Solve math problems** from scroll-carrying elves to earn coins and discover snowball pile target numbers
4. **Enter Challenge Rooms** (Time Igloo, Gold Room, Crystal Cave) to earn climbing tools
5. **Place snowballs** at snowball piles to uncover buried treasures
6. **Collect climbing tools** (4 required) to advance to the next level
7. **Dodge Snowbullies** and other hazards
8. **Buy supplies** at the Making-Change Shop using real coin math
9. After 3 levels, face the **Yeti Gatekeeper** (pattern puzzle) to enter the castle
10. **Climb the castle ladder maze**, dodging the Master of Mischief
11. **Deposit treasures**, receive a **toy prize**, and **parachute** back to the Clubhouse
12. **Repeat** at a higher Star Rank with increased difficulty

### Target Audience
- Primary: Ages 6–10 (1st–4th grade math)
- Playable solo with no required reading beyond basic instructions
- All problem prompts have optional audio narration (text-to-speech)

---

## 2. Mountain Structure & Multi-Ascent Progression

### The Three Levels (Per Ascent)

Each ascent of the mountain consists of 3 levels, bottom to top. The levels share the same general structure but have distinct visual themes and each features a different signature Challenge Room.

| Level | Name | Signature Room | Climbing Tool | Visual Theme |
|-------|------|----------------|---------------|-------------|
| 1 | **Foothill Forest** | Time Igloo | Ice Axes (×4) | Snowy forest, frozen streams, the Clubhouse |
| 2 | **Crystal Cliffs** | Gold Room (Balance Scales) | Springboard Parts (×4) | Rocky cliffs, icy caves, windy ledges |
| 3 | **Snow Summit** | Crystal Cave | Ladders (×4) | Snowy peaks, blizzard winds, castle approach |

### Star Rank System

The game is designed for **dozens of ascents**, not a single playthrough. After each completed ascent (depositing treasures at the castle), the player earns progress toward a higher Star Rank.

| Stars | Rank Title | Snowball Piles Per Level | Max Treasures Per Ascent | Changes |
|-------|-----------|------------------------|------------------------|---------|
| ☆ | Beginner | 2 | 6 | Basic problems, slow Snowbullies |
| ☆☆ | Explorer | 3 | 9 | Harder problems, Mischief Elves appear |
| ☆☆☆ | Adventurer | 3 | 9 | Mystery bags in Gold Room, faster enemies |
| ☆☆☆☆ | Mountaineer | 4 | 12 | Complex castle maze, plank bridges break |
| ☆☆☆☆☆ | Trailblazer | 4 | 12 | Multi-step word problems, all hazards active |
| ☆☆☆☆☆☆ | Summit Seeker | 5 | 15 | Maximum difficulty on all problems |
| ☆☆☆☆☆☆☆ | **Champion** | 5 | 15 | Champion rank — game continues forever |

Stars are earned by depositing treasures. The exact thresholds scale so the player reaches Champion after roughly 20–30 full ascents.

### 450-Treasure Long-Term Goal & Weather Machine Plot

- The mountain starts **completely frozen** — snow covers everything, the environment is icy and wintery
- As the player deposits treasures across many ascents, a **global progress meter** (visible in the Clubhouse) fills toward 450
- At milestones (every ~75 treasures), a section of the mountain visibly **thaws**: snow melts, flowers appear, streams flow, colors warm
- At **450 treasures**, the Weather Machine is destroyed, the mountain fully restores to spring, and the **true ending** plays:
  - The Master of Mischief is defeated
  - The magic crown is unfrozen
  - A celebratory cutscene shows the restored kingdom
  - The game can continue in "Champion" mode indefinitely

---

## 3. Gameplay Mechanics

### 3.1 Exploration (Side-Scrolling)

Each level is a horizontally scrolling 2D environment. The player character walks left/right, climbs ladders, crosses bridges, enters doorways, and navigates terrain.

**Controls:**
- Arrow keys / WASD / on-screen touch buttons (mobile-friendly)
- **Speed Skating**: Press Down + Left/Right to crouch and speed-skate across icy terrain (faster movement, also dodges Snowbullies)
- Spacebar / tap: Throw net (to catch elves or trap Snowbullies)
- Enter / tap: Interact with snowball piles, shop doors, room entrances

**The environment contains:**
- **Roaming elves** (some with scrolls, some without)
- **Snowball piles** (treasure locations)
- **Challenge Room doorways** (Time Igloo, Gold Room, Crystal Cave)
- **The Making-Change Shop**
- **Net Cave** — drop coins here to replenish nets
- **Scattered coins** — small amounts in the environment
- **Snowbullies** (flying enemies, higher ranks)
- **Mischief Elves** (throw elf dust, higher ranks)
- **Breakable plank bridges** (higher ranks)
- **Signposts** with hints or fun math facts

### 3.2 Elf Encounters & Net Economy

Elves roam each level on patrol paths. The player catches them by throwing a **net** (spacebar/tap). Nets are a **limited resource**.

**Net rules:**
- Player starts each ascent with **10 nets**
- Every net thrown (hit or miss) costs 1 net
- New nets (5 per purchase) cost **4 coins** at the Net Cave (simple exchange — no making-change math required)
- Nets are also available at the Making-Change Shop using the coin-counting payment system (see §3.7)
- If the player has fewer than 4 coins and 0 nets, coins will randomly appear in the environment (safety net — pun intended — so the game is never unwinnable)

**Elf types:**

| Elf Type | Visual Cue | On Capture |
|----------|-----------|------------|
| **Plain Elf** | Walking normally | Awards **2 coins** |
| **Scroll Elf** | Carrying a visible scroll | Presents a **math problem**. Correct = **3 coins + answer is used contextually** (see below). Wrong = elf escapes, no reward. |
| **Golden Scroll Elf** | Carrying a glowing golden scroll | Presents a math problem. Correct = reveals the **snowball count** for one pile on the current level. Wrong = elf escapes. |
| **Mischief Elf** *(Rank 2+)* | Has a reddish tint, throws dust | Throws **elf dust** that steals 1 coin if it hits the player. Can be netted for 2 coins, but costs a net. Player can also jump to dodge the dust. |

### 3.3 Snowball Pile Treasure System

This replaces the chest/clue system and is faithful to the original MathStorm mechanic.

**How it works:**
1. Each level has **2–5 snowball piles** scattered in the environment (count increases with Star Rank)
2. Each pile has a **hidden target number** (how many snowballs must be placed to uncover the treasure)
3. The player learns these target numbers by catching **Golden Scroll Elves** and answering their math problem correctly
4. Once the player knows a pile's number, they walk to it and use the **snowball placement interface**:
   - A number input or counter appears
   - The player sets the snowball count (type a number or tap +/- buttons)
   - Press Enter/confirm
5. **Correct count** → treasure is unearthed! Animation of the treasure rising from the snow.
6. **Wrong count** → "Not quite! Try again." The pile resets. The player can retry, but each attempt **costs 1 coin** to verify.
7. Treasures collected are stored and deposited at the castle at the end of the ascent.

**Snowball count ranges by difficulty:**
- Beginner: 1–10
- Mid ranks: 1–50 (using skip counting, addition)
- High ranks: 1–100+ (using multiplication, multi-step)

### 3.4 Coin-to-Search Mechanic

In addition to snowball piles, the environment contains **background objects** (rocks, trees, snow drifts, frozen bushes) that may hide bonus items (extra coins, bonus nets, or rarely a climbing tool).

- The player can **spend 1 coin** to search behind any background object
- A brief animation reveals what's there (or nothing)
- This adds strategic coin management — spend coins searching, or save them for nets and the shop?
- At higher difficulties, the clue system from scroll elves can hint at which objects to search ("Look behind something round on this level")

### 3.5 Challenge Rooms (The Three Signature Rooms)

Each level has one signature room, accessed through a glowing doorway. Completing 4 rounds in the room earns 1 climbing tool. Additional correct answers beyond 4 earn bonus coins. The rooms are replayable.

---

#### Time Igloo (Level 1)

A cozy igloo with a wizard NPC who manages the mountain's frozen clocks.

**Mechanic:**
- A **digital clock** display shows a target time on the left
- A large **analog clock** with draggable hour and minute hands is on the right
- The player must set the analog clock hands to match the digital time
- Press confirm → the wizard checks the answer

**Difficulty scaling:**
| Tier | Time Precision | Example |
|------|---------------|---------|
| Beginner | Hours only, on-the-hour | "Set to 3:00" |
| Easy | Half hours | "Set to 7:30" |
| Medium | Quarter hours | "Set to 2:15" |
| Hard | 5-minute increments | "Set to 9:35" |
| Expert | Any minute | "Set to 11:47" |

**Rewards:**
- First 4 correct → 1 **Ice Axe** each (the climbing tool for Level 1)
- Additional correct → **5 coins** each

---

#### Gold Room / Balance Scales (Level 2)

A golden chamber where a woman tends a large two-sided balance scale.

**Mechanic:**
- A scale has two pans (left and right)
- One side has a **target weight** already placed (a number is shown)
- A set of **weight blocks** (values: 1, 2, 3, 5, 10, etc.) sit below the scale
- The player must **drag weight blocks** onto the other pan to balance the scale
- Only a limited number of weights fit on each pan (3 at most)
- Press confirm → the woman checks if the scale is balanced

**Difficulty scaling:**
| Tier | Complexity | Example |
|------|-----------|---------|
| Beginner | One side only, 2 weights | Balance 7: use 5 + 2 |
| Easy | One side, 3 weights | Balance 11: use 5 + 3 + 3 |
| Medium | Weights on both sides | Left has 8, right has 3 + ???. Add weight(s) to right. |
| Hard | **Mystery Bag** appears | A bag with unknown weight — player must deduce it by testing (guess 5 first to halve possibilities!) |
| Expert | Multiple mystery bags, both sides need work | Full algebraic-style balancing |

**Rewards:**
- First 4 correct → 1 **Springboard Part** each (climbing tool for Level 2)
- Additional correct → **5 coins** each

---

#### Crystal Cave (Level 3)

A glittering underground cave filled with crystal formations.

**Mechanic:**
- Crystals appear on screen in various formations
- The player must **count the total number of crystals** and type the answer
- Crystals come in three visual sizes representing place value:
  - **Small crystals** = 1 each
  - **Medium crystal clusters** = 10 each
  - **Large crystal formations** = 100 each
- The player must add up all visible crystals (e.g., 2 large + 3 medium + 7 small = 237)

**Difficulty scaling:**
| Tier | Crystal Range | Types Present |
|------|-------------|---------------|
| Beginner | 1–10 | Small only |
| Easy | 1–50 | Small + Medium |
| Medium | 1–200 | Small + Medium + Large |
| Hard | 1–500 | All three, more cluttered layouts |
| Expert | 1–999 | Dense formations, requires careful counting |

**Rewards:**
- First 4 correct → 1 **Ladder** each (climbing tool for Level 3)
- Additional correct → **5 coins** each

---

### 3.6 Climbing Tool Collection & Zone Gating

To advance from one level to the next, the player must collect **4 climbing tools** specific to that level.

**Sources of climbing tools:**
1. **Challenge Room** — complete 4 rounds (primary source)
2. **Making-Change Shop** — buy tools with coins (backup source)
3. **Searching behind objects** — occasionally find one (rare, costs coins)

Once 4 tools are collected, the transition point activates:
- Level 1 → 2: Player uses 4 Ice Axes to climb a cliff face
- Level 2 → 3: Player assembles 4 Springboard Parts into a catapult/springboard and launches up
- Level 3 → Castle: Player places 4 Ladders to climb to the castle entrance

The climbing transition is a **brief animation/mini-cutscene**, making it feel like a reward.

### 3.7 The Making-Change Shop

Each level has a shop with a different shopkeeper NPC. The shop is both a supply source and a **money math exercise**.

**Available items:**
| Item | Price | Notes |
|------|-------|-------|
| Nets (×5) | Varies by rank (15¢–75¢) | Also available at the Net Cave for 4 coins |
| Climbing Tool (×1) | Varies by rank (25¢–$1.00) | Backup if the player struggles with the Challenge Room |
| Snowball Bag (×5 snowballs) | 10¢–50¢ | Extra snowballs for piles |
| Hint Scroll | 20¢–60¢ | Reveals one snowball pile number for free |

**Making-change mechanic:**
- When the player selects an item, the **price** is displayed
- A **coin tray** appears showing the player's available coins/bills:
  - Pennies (1¢), Nickels (5¢), Dimes (10¢), Quarters (25¢), Dollar bills ($1)
- The player must **drag the correct coins/bills** to the counter to pay the exact price (or overpay and receive change)
- If the player overpays, they must **select the correct change** from options presented
- At beginner difficulty, the exact coins needed are highlighted; at higher difficulties, no hints

This turns every purchase into a real money math exercise — buying a 35¢ item requires the player to think about coin combinations.

### 3.8 Enemies & Obstacles

#### Snowbullies
- Flying enemies that zoom horizontally across the screen
- If hit: player is knocked down and **loses 5 coins**
- **Dodge**: crouch/speed-skate (Down + direction) to avoid
- **Trap**: throw a net to catch a Snowbully (costs 1 net, removes it temporarily)
- 1 Snowbully per level at low ranks; up to 2 at high ranks
- Snowbullies respawn on each new ascent

#### Mischief Elves (Rank 2+)
- Appear at higher Star Ranks
- Look like regular elves but with a reddish tint
- Throw **elf dust** at the player (projectile)
- If hit by dust: **lose 1 coin**
- Can be caught with a net (costs 1 net, awards 2 coins)
- Player can **jump** to dodge elf dust

#### Breakable Plank Bridges (Rank 4+)
- Some bridges collapse after the player crosses them
- If the player needs to go back, they must find an alternate route or spend a coin to have an elf repair it
- Adds route-planning and awareness

#### Master of Mischief (Castle Sequence)
- Appears during the **castle ladder maze** at the end of each ascent
- Patrols across platforms; touching the villain sends the player back to the bottom of the maze (no other penalty)
- The player must time their climbing to avoid him
- At higher ranks, the ladder maze becomes more complex with more wrong-path ladders and faster villain patrol
- Note: `MasterOfMischief.ts` defines a full poke-attack AI, but `CastleMazeScene` currently uses a simpler patrol-and-touch-reset mechanic

### 3.9 Castle Sequence (End of Each Ascent)

After collecting 4 Ladders on Level 3, the player approaches the castle entrance.

**Yeti Gatekeeper:**
- A friendly but firm Yeti blocks the castle door
- Presents a **number pattern/sequence puzzle**: "What comes next? 2, 4, 6, ___"
- At higher ranks: "5, 10, 20, 40, ___" (doubling), "100, 91, 82, 73, ___" (subtract 9), etc.
- Correct answer → Yeti honks his nose, steps aside, door opens
- Wrong answer → "Try again!" (unlimited attempts, no penalty)

**Castle Ladder Maze:**
- A vertical screen with multiple ladders leading upward
- Some ladders are dead ends (half-height), some form a guaranteed correct path to the top
- Maze generation uses `ensurePlatformAt()` to guarantee every correct-path ladder lands on a platform, and constrains ladder X positions to stay within walkable range on each platform row
- A final exit ladder connects the topmost platform to the exit zone
- The Master of Mischief patrols across platforms; touching him resets the player to the bottom
- At low ranks: simple layout, 1 correct path, slow villain
- At high ranks: complex maze, multiple fake paths, faster villain

**Treasure Deposit:**
- At the top, the player reaches the treasure room
- An elf helper takes the collected treasures and deposits them into the castle's treasure chest
- The **global treasure meter** updates (X / 450)
- If a thaw milestone is reached, a brief cutscene shows part of the mountain warming up

**Parachute Descent:**
- The player jumps from the castle window
- A parachute opens automatically
- The player floats gently back down to the **Clubhouse** at the base of Level 1
- During descent, a **wrapped present** (the toy prize) floats down alongside them
- The present lands at the Clubhouse entrance and floats into the Prize Room

### 3.10 Clubhouse & Prize Room

The Clubhouse sits at the base of Level 1 and is the player's home base.

**Features:**
- **Prize Room**: A visual shelf/room displaying all toy prizes earned from completed ascents
  - Each prize is a charming toy: flute, toy train, spinning top, jack-in-the-box, music box, kaleidoscope, snow globe, teddy bear, wind-up robot, etc.
  - Prizes are **interactive** — clicking/tapping a toy plays a brief animation or sound:
    - Flute plays a melody
    - Toy train chugs around a track
    - Spinning top spins
    - Jack-in-the-box pops open
    - Music box plays a tune
  - Some toys have **complementary interactions**: placing the flute near the music box creates a duet; the toy train can carry the teddy bear; etc.
  - The room serves as a visual progress tracker — a full shelf is deeply satisfying
- **Global Progress Meter**: Shows treasures deposited (X / 450) and current thaw state
- **Star Rank Display**: Current rank with visual stars
- **Stats Board**: Problems solved, accuracy, time played
- **Exit to Mountain**: Door leading out to start a new ascent

---

## 4. Math Problem Types (Content Catalog)

Math problems appear in two contexts:
1. **Elf encounters** — presented as riddle/problems when catching scroll elves
2. **Challenge Rooms** — embedded in the room's mechanic (clocks, scales, crystals)

The elf encounter problems cover a broad range of skills. The difficulty of problems scales with the player's Star Rank.

### 4.1 Counting & Number Recognition (Ranks 1–2)
- "How many acorns are on the screen?" (visual counting, 1–20)
- "Which number comes after 7?"
- "Which number is bigger: 14 or 9?"
- "Count by 2s: 2, 4, 6, ___"
- Drag-and-drop number ordering (arrange 5 numbers smallest to largest)

### 4.2 Addition & Subtraction (Ranks 1–4)
- Single-digit: 3 + 5 = ?
- Double-digit: 47 + 28 = ?
- Missing number: 12 + ___ = 19
- Visual: "6 fish in the pond, 4 more jump in. How many now?"
- Subtraction word problems with illustrations

### 4.3 Skip Counting & Patterns (Ranks 2–4)
- "What comes next? 5, 10, 15, 20, ___"
- "Fill in the missing number: 3, 6, ___, 12, 15"
- Odd/even identification: "Is 37 odd or even?"
- Pattern completion with shapes and numbers
- *(Also used by the Yeti Gatekeeper)*

### 4.4 Telling Time (Ranks 1–5, primarily via Time Igloo)
- Read an analog clock: "What time does this clock show?"
- Set clock hands: "Show me 3:30" (interactive draggable hands)
- Elapsed time: "If it's 2:00 and you wait 45 minutes, what time is it?"
- "Which clock shows quarter past four?" (multiple choice with clock faces)

### 4.5 Money & Coins (Ranks 2–5, primarily via Shop + elf problems)
- "How much money is this?" (show pennies, nickels, dimes, quarters, bills)
- "Which set of coins equals 75¢?"
- Making change: "You pay $1.00 for something that costs 63¢. How much change?"
- "Show me two different ways to make 50¢" (drag coins)
- *(Also exercised every time the player uses the Making-Change Shop)*

### 4.6 Place Value (Ranks 3–5, primarily via Crystal Cave)
- "What digit is in the tens place of 472?"
- "What number has 3 hundreds, 5 tens, and 2 ones?"
- Expanded form: 356 = 300 + 50 + 6
- Comparing numbers with >, <, =

### 4.7 Multiplication & Division (Ranks 4–7)
- Basic facts: 7 × 8 = ?
- Visual: "3 rows of 5 stars. How many stars?"
- Missing factor: 6 × ___ = 42
- Simple division: 36 ÷ 4 = ?
- Remainders: "24 cookies shared among 5 friends. How many each? How many left over?"

### 4.8 Fractions (Ranks 5–7)
- Visual fraction identification: "What fraction is shaded?" (pie/bar models)
- Comparing: "Which is bigger, 1/3 or 1/2?"
- Equivalent fractions with visual aids
- Simple fraction addition (same denominator): 1/4 + 2/4 = ?

### 4.9 Word Problems (Ranks 5–7)
- Multi-step problems combining operations
- Problems with irrelevant information
- Unit awareness: "How many minutes in 2 hours?"

---

## 5. Additional Challenge Rooms

Beyond the three signature rooms, additional room types can appear as bonus doorways in the environment. These are **optional** (not required for climbing tools) but reward coins and occasionally bonus items.

### The Coin Cascade
- Coins and number tokens fall from the top of the screen
- Player moves a basket left/right to catch them
- Target: "Catch coins that add up to 25" or "Only catch EVEN numbers"
- Scales with rank: amounts, multiples, fraction matching

### The Sorting Workshop
- Items arrive on a conveyor belt
- Player drags them into labeled bins
- "Less than 10" / "More than 10"; "Odd" / "Even"; sort by value
- Streak bonuses, speed increases

### The Grid Chamber
- A 4×4 or 5×5 grid of tiles (numbers, clocks, coin sets, equations)
- A clue describes which tiles to select: "Find all tiles where the answer > 20"
- Points per correct tile, bonus for perfect rounds

### The Builder's Bench
- Construct an answer using draggable pieces
- Build numbers from base-10 blocks, assemble clock hands, create coin combinations
- Accuracy-based, no time pressure

---

## 6. Progression, Rewards & Persistence

### 6.1 Player Profile
- **Name** and **avatar** selection at start
- Stats tracked:
  - Total treasures deposited (X / 450)
  - Current Star Rank
  - Total ascents completed
  - Prizes collected
  - Coins earned (lifetime)
  - Problems solved (total & by category)
  - Accuracy percentage (overall and by skill)
  - Time played

### 6.2 Mountain Thaw Progression
The mountain's visual state reflects cumulative progress:

| Treasures | Thaw State | Visual Change |
|-----------|-----------|---------------|
| 0 | Frozen | Full winter, heavy snow, icy everything |
| 75 | Slight Thaw | Some snow melts at base, hints of green |
| 150 | Spring Begins | Level 1 shows grass, flowers, flowing streams |
| 225 | Halfway | Level 1 fully green, Level 2 starting to thaw |
| 300 | Almost There | Levels 1–2 green, Level 3 starting to thaw |
| 375 | Final Push | Most of mountain is green, only summit still snowy |
| 450 | **Full Restoration** | Entire mountain in spring/summer, Weather Machine destroyed, true ending |

This provides a powerful visual motivator — the player literally transforms the world over weeks of play.

### 6.3 Achievement System
Unlockable badges for milestones (~25 total):
- "First Treasure" — find your first treasure
- "First Ascent" — complete all 3 levels and deposit treasures
- "Sharp Shooter" — solve 10 problems in a row correctly
- "Time Lord" — correctly set 50 clocks in the Time Igloo
- "Balanced" — solve 50 Gold Room puzzles
- "Crystal Counter" — count 50 crystal formations correctly
- "Coin Counter" — correctly make change 20 times in the shop
- "Speed Demon" — solve a problem in under 5 seconds
- "Snowball Expert" — uncover 50 treasures from snowball piles
- "Bully Buster" — trap 20 Snowbullies
- "Explorer Star" — reach Star Rank 2
- "Mountain Master" — reach Champion rank
- "Thaw Starter" — reach 75 treasures deposited
- "Spring is Coming" — reach 225 treasures deposited
- "Savior of the Mountain" — deposit all 450 treasures
- "Toy Collector" — earn 15 unique prizes
- "Speed Skater" — speed-skate for 60 cumulative seconds
- ...and more

### 6.4 Save System
- **IndexedDB** (via `idb` wrapper) as primary persistence
- Auto-save after every ascent completion, treasure deposit, and shop purchase
- **3 save slots** (multiple player profiles)
- Optional **cloud save** via parent email + child username (stretch goal)

---

## 7. Audio & Visual Design

### Visual Style
- **2D pixel art** with a modern indie-game aesthetic (think *Celeste* meets *Stardew Valley* for kids)
- Warm, saturated colors; each level has a distinct palette
- **Mountain thaw system**: environment art has frozen and thawed variants for each area
- Smooth character animations: idle, walk, speed-skate, climb, net-throw, parachute, celebrate
- UI is large, clear, and touch-friendly
- All text at minimum 18px with high-contrast backgrounds
- **Colorblind-safe design**: patterns and labels supplement color throughout

### Audio
- **Background music**: one looping track per level (consider public-domain classical arrangements as a nod to the original's use of Bach's Invention No. 8)
- **Sound effects**: coin collect, net throw, correct answer chime, wrong answer buzz, treasure found fanfare, snowbully whoosh, elf dust poof, scale balancing clink, clock ticking, crystal shimmer, parachute whoosh, Yeti nose honk
- **Voice narration (TTS or pre-recorded)**:
  - All problem text read aloud via speaker icon
  - Key UI instructions narrated on first encounter
  - Critical for younger/pre-fluent readers
- **Independent volume controls**: music, SFX, voice
- Mute button always visible

---

## 8. Technical Architecture

### Stack

```
Frontend:         React + TypeScript
Game Engine:      Phaser 3 (embedded in React shell)
State Management: Zustand
Styling:          Tailwind CSS (menus/UI chrome)
Persistence:      IndexedDB via idb
Audio:            Howler.js
Art Assets:       Open pixel art packs (replace/commission later)
Build Tool:       Vite
Deployment:       Vercel or Netlify (static site)
```

### Architecture

```
┌─────────────────────────────────────────────────┐
│                   React Shell                    │
│  ┌─────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ Main    │ │ Settings │ │ Parent Dashboard │  │
│  │ Menu    │ │ Screen   │ │ (stats & config) │  │
│  └─────────┘ └──────────┘ └──────────────────┘  │
│  ┌──────────────────────────────────────────┐    │
│  │  React Overlays (on top of Phaser)       │    │
│  │  Problem Overlay · Pause Menu            │    │
│  └──────────────────────────────────────────┘    │
│                     │                            │
│  ┌──────────────────▼───────────────────────┐    │
│  │           Phaser 3 Game Canvas            │    │
│  │  ┌────────────┐  ┌───────────────────┐   │    │
│  │  │ Level      │  │ TimeIgloo Scene   │   │    │
│  │  │ Scene      │  ├───────────────────┤   │    │
│  │  │ (explore)  │  │ GoldRoom Scene    │   │    │
│  │  ├────────────┤  ├───────────────────┤   │    │
│  │  │ Castle     │  │ CrystalCave Scene │   │    │
│  │  │ Maze Scene │  ├───────────────────┤   │    │
│  │  ├────────────┤  │ Shop Scene        │   │    │
│  │  │ Parachute  │  ├───────────────────┤   │    │
│  │  │ Scene      │  │ Bonus Room Scenes │   │    │
│  │  ├────────────┤  │                   │   │    │
│  │  │ Clubhouse  │  │                   │   │    │
│  │  │ Scene      │  │                   │   │    │
│  │  └────────────┘  └───────────────────┘   │    │
│  └──────────────────────────────────────────┘    │
│                     │                            │
│  ┌──────────────────▼───────────────────────┐    │
│  │    Game State (Zustand Store — 4 slices)  │    │
│  │  resourceSlice · progressionSlice         │    │
│  │  sessionSlice  · profileSlice             │    │
│  └──────────────────┬───────────────────────┘    │
│                     │                            │
│  ┌──────────────────▼───────────────────────┐    │
│  │  Persistence (IndexedDB + localStorage)   │    │
│  └──────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
```

### Key Modules (~12 consolidated)

| Module | Responsibility |
|--------|---------------|
| `ProblemEngine` | Generates math problems by type, skill, and Star Rank. Procedural generation via templates with randomized parameters. Maintains a session-scoped seen-problem set (last 20–50 problems) to avoid duplicates — retries up to 3× on collision, serves duplicate as graceful fallback. |
| `ResourceManager` | Single owner of all player inventory: coins, nets, climbing tools (per level, 0–4), snowballs, and snowball pile state (target numbers, placement, verification, treasure reveal). Exposes `validateCoinSet(coins, targetAmount)` for making-change math used by ShopManager and ProblemEngine. Implements the safety-net rule: if nets = 0 and coins < 4, spawn coins in the environment. |
| `ElfSpawner` | Spawns **friendly elves only** (Plain, Scroll, Golden Scroll) based on Star Rank rules. Manages patrol paths and scroll assignments. Does NOT handle Mischief Elves. |
| `EnemyManager` | Spawns and controls **all hostile entities**: Snowbullies (flying enemies), Mischief Elves (elf-dust projectiles, Rank 2+), and breakable plank bridges (Rank 4+). Owns spawn logic, patrol paths, projectile behavior, and collision consequences. |
| `RoomManager` | Owns all Challenge Room state: completion count per room type, current difficulty tier, reward distribution (first 4 correct → tool, additional → coins). Individual room scenes (TimeIglooScene, GoldRoomScene, CrystalCaveScene) are **stateless views** that read from and write to RoomManager. |
| `ShopManager` | Item catalog with rank-scaled prices. Delegates all coin validation to `ResourceManager.validateCoinSet()`. Manages the making-change UI interaction (drag coins, compute change) but not the underlying math. |
| `ProgressionManager` | Owns Star Rank calculation (derived from cumulative treasures deposited) and mountain thaw milestones. Emits `RankChanged` events via the Event Bus when rank changes. Emits `ThawMilestone` events at treasure thresholds (75, 150, 225, 300, 375, 450). |
| `PrizeManager` | Prize pool, random prize selection per completed ascent, interactive toy behaviors, complementary combo definitions. |
| `CastleManager` | Yeti Gatekeeper puzzle generation (number pattern/sequence), guaranteed-solvable ladder maze layout by rank (with `ensurePlatformAt()` validation), villain speed scaling. |
| `ProgressTracker` | Analytics module: per-skill accuracy, session history, achievement detection (~25 badges). This is the single source of truth for all metrics. ProgressionManager queries it for rank decisions. |
| `SaveManager` | Schema-versioned persistence with rotating backups. Each save includes a `version` field and lightweight checksum. Maintains 3 rotating auto-backups per slot. Primary: IndexedDB via `idb`. Fallback: `localStorage` with warning banner if IndexedDB unavailable (private browsing). Save/load/delete for 3 player slots. |
| `AudioManager` | Wraps Howler.js. BGM per level with crossfades, SFX library, TTS playback for problem narration. Graceful degradation: if audio context fails, game continues in text-only mode with 150% font size for problem text. |

### Event Bus

A lightweight publish/subscribe event bus decouples the rank system from its downstream dependencies.

**Events:**

| Event | Emitter | Subscribers |
|-------|---------|-------------|
| `RankChanged(newRank, oldRank)` | `ProgressionManager` | `ProblemEngine` (difficulty), `ElfSpawner` (elf types), `EnemyManager` (speed/count), `RoomManager` (room difficulty), `ResourceManager` (snowball pile count/range), `CastleManager` (maze complexity), `ShopManager` (prices) |
| `ThawMilestone(treasureCount)` | `ProgressionManager` | Scene renderer (visual thaw update) |
| `AchievementUnlocked(achievement)` | `ProgressTracker` | UI notification system |

This ensures ProgressionManager has zero direct dependencies on downstream modules. Each subscriber is independently testable.

### GameState Machine

An explicit finite state machine governs the interaction between React and Phaser.

**States:**

| State | Phaser | React Overlay | Enters From | Exits To |
|-------|--------|---------------|-------------|----------|
| `EXPLORING` | Running (physics, input, AI active) | None | PROBLEM_OVERLAY, CHALLENGE_ROOM, SHOP, PAUSED, CUTSCENE | Any state |
| `PROBLEM_OVERLAY` | **Frozen** (physics paused, input disabled) | Math problem UI (React component for accessibility) | EXPLORING (elf caught) | EXPLORING (answer submitted) |
| `CHALLENGE_ROOM` | Room scene running, LevelScene **paused** (not destroyed) | None | EXPLORING (enter room doorway) | EXPLORING (exit room) |
| `SHOP` | Shop scene running, LevelScene **paused** | None | EXPLORING (enter shop door) | EXPLORING (exit shop) |
| `PAUSED` | **Frozen** | Pause menu (React) | Any state | Previous state |
| `CUTSCENE` | Cutscene playing (no input) | None | Various (level transition, parachute, treasure deposit) | EXPLORING or menu |

**Transition rules:**
- Only valid transitions are allowed; invalid transitions are silently rejected.
- PAUSED can be entered from any state and returns to the previous state on unpause.
- Simultaneous events are resolved by state priority: if a Snowbully hits the player during PROBLEM_OVERLAY, the hit is **queued** and resolved when returning to EXPLORING.
- The Zustand `sessionSlice` owns the current GameState. Both React and Phaser read from it.

### Zustand Store Slicing

The Zustand store is divided into 4 slices. Components and systems subscribe only to their relevant slice via selectors to prevent unnecessary re-renders and frame drops.

| Slice | Contents | Primary Consumers |
|-------|----------|-------------------|
| `resourceSlice` | coins, nets, climbingTools (per level), snowballs, snowballPileState | ResourceManager, ShopManager, LevelScene HUD |
| `progressionSlice` | starRank, totalTreasuresDeposited, thawState, treasuresThisAscent | ProgressionManager, Clubhouse progress meter |
| `sessionSlice` | currentGameState, currentLevel, currentScene, isPaused, ascentInProgress, elfEncounters, enemyState, roomCompletions | GameStateMachine, all Phaser scenes, React overlays |
| `profileSlice` | playerName, avatarId, prizesClaimed, achievementsUnlocked, perSkillAccuracy, sessionHistory | ProgressTracker, ParentDashboard, PrizeRoom |

**Usage:** `useGameStore(state => state.resources.coins)` — changes to `progression` do not re-render `resource` subscribers.

### BaseScene Class

All Phaser scenes extend `BaseScene`, which enforces a consistent lifecycle contract.

**BaseScene provides:**
- `subscribeToStore(selector, callback)` — wraps Zustand subscription; auto-unsubscribes on shutdown
- `addManagedTimer(config)` — wraps Phaser timer; auto-destroys on shutdown
- `addManagedListener(emitter, event, callback)` — wraps event listener; auto-removes on shutdown
- `shutdown()` — called automatically by Phaser on scene stop. Unsubscribes all store subscriptions, removes all event listeners, destroys all managed timers. **Subclasses must call `super.shutdown()`.**

**Scene lifecycle rules:**
- Entering a Challenge Room or Shop **pauses** LevelScene (scene.scene.pause). LevelScene stays in memory with its entities intact.
- Exiting a room **resumes** LevelScene.
- Level transitions (Level 1 → 2 → 3) **destroy** the old LevelScene and create a new one. The old scene's `shutdown()` cleans up everything.
- The Clubhouse and Castle are separate scene instances, not LevelScene variants.

### Asset Loading

All game assets are loaded at boot time with a visual progress bar.

**Boot loading includes:**
- Player sprite, UI chrome, fonts, common SFX (~500 KB)
- All 3 level tilesets (frozen variants) + thawed variants (~1–2 MB total)
- All entity sprites (elves, Snowbullies, Yeti, Master of Mischief)
- All room-specific assets (clock faces, scale/weights, crystal sprites)
- Toy prize sprites and animations
- Background music tracks and SFX library

**Rationale:** A single upfront load with progress bar is simpler than tiered loading and eliminates all mid-game loading stutters. Estimated total asset size: 2–4 MB, which loads in 2–5 seconds on a typical connection.

---

## 8.1 Error Handling & Graceful Degradation

Every critical system defines explicit fallback behavior. The game must never silently freeze or present a broken state to the player.

### ProblemEngine Failure

If `ProblemEngine.generate()` fails after 3 retries (bad template, RNG edge case, invalid rank/skill combination):
- **Fallback**: Show a safe default counting problem ("How many stars are on the screen?" with 3–7 star sprites)
- **Logging**: Log the error with template ID, rank, and skill to console (dev debugging)
- **Recovery**: The game continues normally after the fallback problem

### AudioManager Failure

If the Web Audio context fails to initialize or TTS is unavailable:
- **Music/SFX failure**: Game continues silently. No user-facing error (sound is secondary).
- **Voice narration failure**: Problem text renders at **150% font size** with a visual indicator (speaker icon grayed out). A one-time toast: "Voice narration unavailable. Problems will be shown as text."
- The "voice narration" toggle in Settings is disabled with a tooltip explaining why.

### Asset Loading Failure

If any asset fails to load during the boot loading sequence:
- **Non-critical asset** (individual SFX, a single prize sprite): Log warning, continue loading. Missing asset replaced with placeholder.
- **Critical asset** (player sprite, tileset, font): Show error toast: "Some game files couldn't be loaded. Please check your connection and refresh." Include a "Retry" button.
- Assets that load successfully are cached; retry only re-fetches failed assets.

### SaveManager Failure

- **IndexedDB unavailable** (private/incognito browsing, quota exceeded): Fall back to `localStorage`. Show persistent warning banner: "Playing in temporary mode — progress won't be saved if you close this tab."
- **Save corruption on load** (checksum mismatch, invalid version): Attempt to load the most recent rotating backup. If all 3 backups are corrupted, show: "We couldn't load your save. You can start a new adventure or try again later." Offer "New Game" and "Retry" options.
- **Save corruption on write**: Retry once. If still failing, show toast: "Couldn't save your progress. Don't worry — we'll try again soon." Auto-retry on next save trigger.

### Input Validation

All player inputs are constrained at the UI level to prevent invalid states:
- **Time Igloo (clock)**: Hour selector 1–12, minute selector 0–59 in valid increments for the current difficulty tier. Invalid drag positions snap to nearest valid position.
- **Gold Room (scales)**: Only available weight blocks can be placed. Maximum 3 weights per pan enforced by the UI. Blocks snap back if invalid.
- **Crystal Cave**: Numeric input only, range 0–999. Non-numeric characters rejected.
- **Snowball piles**: Numeric input only, range 1–999. Negative and zero values rejected.
- **Making-Change Shop**: Only available coins/bills from the player's coin tray can be dragged. Overpayment is allowed (triggers change calculation). Underpayment shows "Not enough — add more coins."

---

## 8.2 Ascent Reset Contract

This section defines exactly which state resets when a new ascent begins and what happens during mid-ascent interruptions.

### On New Ascent (Start)

The following state **resets** to default values:

| Field | Reset Value | Notes |
|-------|-------------|-------|
| `nets` | 10 | Fresh net supply per ascent |
| `climbingTools` | `{ iceAxes: 0, springboardParts: 0, ladders: 0 }` | Must re-earn all tools |
| `currentLevel` | 1 (Foothill Forest) | Always start at the bottom |
| `snowballPiles` | Regenerated (new target numbers, new positions) | Different each ascent |
| `treasuresThisAscent` | `[]` (empty) | No treasures carried from previous ascent |
| `elfEncounters` | Cleared | Fresh elf spawns |
| `roomCompletions` | `{ timeIgloo: 0, goldRoom: 0, crystalCave: 0 }` | Must re-complete rooms for tools |
| `enemyState` | Respawned per level | Snowbullies and Mischief Elves reset |

### Carries Over Between Ascents (Persistent)

| Field | Notes |
|-------|-------|
| `coins` | Coins earned are kept — rewards saving across ascents |
| `starRank` | Rank only changes when treasure thresholds are crossed |
| `totalTreasuresDeposited` | Cumulative (0–450), updated at castle deposit |
| `prizesClaimed` | Permanent collection |
| `achievementsUnlocked` | Permanent |
| `perSkillAccuracy` | Cumulative analytics |
| `sessionHistory` | Cumulative |
| `thawState` | Derived from totalTreasuresDeposited |

### Mid-Ascent Quit (Save & Resume)

If the player quits mid-ascent (closes browser, navigates away, or explicitly exits):
- **Save exact state**: current level, tools collected so far, snowball piles discovered (with target numbers), coins, treasures found this ascent, room completion counts, player position on the level.
- **On resume**: Player returns to the exact same position in the exact same level. All progress within the current ascent is preserved.
- **Auto-save triggers** (expanded from §6.4): after every ascent completion, treasure deposit, shop purchase, **Challenge Room completion**, and **level transition**.

### Edge Case: 0 Treasures at Castle

If the player reaches the castle with 0 treasures found during the current ascent:
- The Yeti Gatekeeper puzzle still plays.
- The castle maze still plays.
- The treasure deposit animation plays with "0 treasures found this trip!" and an encouraging message ("Keep exploring next time!").
- The ascent **still counts as completed** for rank progression purposes (the player still practiced math skills).
- A prize is still awarded (the player completed the ascent).
- The parachute descent proceeds normally.

---

## 9. Parent Dashboard

Accessible via **"For Parents"** button on the main menu (optionally PIN-protected).

- **Progress overview**: treasures deposited, Star Rank, total ascents, time played, mountain thaw state
- **Skill breakdown**: accuracy % per math category (bar chart)
  - e.g., "Addition: 87%, Telling Time: 62%, Money: 74%, Place Value: 58%"
  - Highlights areas needing extra practice
- **Challenge Room performance**: completion rates and accuracy for Time Igloo, Gold Room, Crystal Cave
- **Session history**: dates, durations, treasures found per session
- **Difficulty controls**: manually set Star Rank, lock to a specific difficulty tier
- **Content toggles**: enable/disable specific problem types (e.g., skip fractions if not yet introduced at school)
- **Time limits**: daily play timer (30 min, 60 min, etc.) with gentle "time to take a break!" message

---

## 10. Accessibility & UX

- **Keyboard, mouse, and touch** all fully supported
- **Audio narration** for all problem text (speaker icon)
- **High-contrast mode** toggle
- **Adjustable text size** (small / medium / large)
- **No time pressure by default** on math problems (no countdown timers unless parent enables "challenge mode")
- **Generous retry policy**: wrong answers met with encouragement ("Almost! Try again."); hints after 2 wrong attempts; answer shown with explanation after 3
- **Colorblind-safe**: patterns and labels supplement all color-based information
- **Pause anytime**: spacebar or tap pause button
- **Impossible to lose**: if coins and nets both reach 0, coins spawn in the environment (faithful to original design)
- **Speed skating** provides a fun, fast traversal option and doubles as Snowbully dodge mechanic

---

## 11. Scope & Build Phases

### Phase 1 — Playable Core (MVP)
- [ ] Main menu, new game, save/load (3 slots)
- [ ] Level 1 (Foothill Forest) fully playable
- [ ] Side-scrolling exploration with walking, climbing, speed-skating
- [ ] Elf spawning: Plain Elves, Scroll Elves, Golden Scroll Elves
- [ ] Net economy with Net Cave replenishment
- [ ] Coin system with earning, spending, safety-net spawning
- [ ] Math problems: addition, subtraction, counting (Rank 1 difficulty)
- [ ] Snowball pile system (2 piles per level)
- [ ] Time Igloo (hours and half-hours)
- [ ] Making-Change Shop (basic items, coin-counting payment)
- [ ] Climbing tool collection (4 Ice Axes to advance)
- [ ] Basic sound effects and background music
- [ ] Auto-save to IndexedDB
- [ ] Mobile-responsive controls

### Phase 2 — Full Mountain Loop
- [ ] Levels 2 and 3 with distinct environments
- [ ] Gold Room (Balance Scales) with weight-dragging mechanic
- [ ] Crystal Cave with place-value counting
- [ ] All climbing tool types and level transitions
- [ ] Yeti Gatekeeper with pattern puzzles
- [ ] Castle Ladder Maze (basic layout)
- [ ] Treasure deposit sequence
- [ ] Parachute descent animation
- [ ] Clubhouse with Prize Room (basic display)
- [ ] Star Rank system (Ranks 1–3)
- [ ] Snowbullies (1 per level)
- [ ] Expanded math: telling time (full range), money, skip counting

### Phase 3 — Difficulty & Polish
- [ ] Star Ranks 4–7 (full Champion path)
- [ ] Mischief Elves with elf dust
- [ ] Breakable plank bridges
- [ ] Master of Mischief in castle maze
- [ ] Complex castle maze layouts
- [ ] Mystery bags in Gold Room
- [ ] Advanced math: multiplication, division, fractions, word problems
- [ ] Mountain thaw visual progression (6 stages)
- [ ] Interactive toy prizes with animations and complementary combos
- [ ] Audio narration for all problems
- [ ] Achievement system (~25 badges)
- [ ] Coin-to-search mechanic for background objects

### Phase 4 — Parent Features & Extras
- [ ] Parent dashboard with full analytics
- [ ] Difficulty & content controls
- [ ] Play timer
- [ ] High-contrast and accessibility modes
- [ ] Bonus Challenge Rooms (Coin Cascade, Sorting Workshop, Grid Chamber, Builder's Bench)
- [ ] Tutorial / onboarding flow for first-time players
- [ ] 450-treasure true ending cutscene

### Phase 5 — Stretch Goals
- [ ] Cloud save (simple auth)
- [ ] Procedural level layouts for variety across ascents
- [ ] "Daily Challenge" mode
- [ ] Printable progress reports for parents
- [ ] Additional toy prizes and combo interactions
- [ ] Seasonal visual themes

---

## 12. Content Volume Estimates

| Category | Templates | Effective Problems |
|----------|---:|---:|
| Counting & Number Recognition | 8 | ∞ |
| Addition | 6 | ∞ |
| Subtraction | 6 | ∞ |
| Skip Counting & Patterns | 5 | ∞ |
| Telling Time (+ Time Igloo) | 7 | ∞ |
| Money & Coins (+ Shop) | 6 | ∞ |
| Place Value (+ Crystal Cave) | 5 | ∞ |
| Balance/Weights (Gold Room) | 4 | ∞ |
| Multiplication | 5 | ∞ |
| Division | 4 | ∞ |
| Fractions | 5 | ∞ |
| Word Problems | 10 | ∞ |
| Yeti Patterns | 5 | ∞ |
| **Total** | **~76 templates** | **Unlimited** |

---

## 13. Toy Prize Catalog (Sample)

Each completed ascent awards one random toy prize. Target: **30+ unique prizes** before duplicates appear.

| Prize | Interactive Behavior |
|-------|---------------------|
| Flute | Click to play a melody |
| Toy Train | Click to chug around a mini track |
| Spinning Top | Click to spin with physics |
| Jack-in-the-Box | Click to wind up and pop |
| Music Box | Click to play a tune |
| Snow Globe | Click to shake and watch snow fall |
| Teddy Bear | Click to make it wave |
| Wind-up Robot | Click to walk across the shelf |
| Kaleidoscope | Click to see shifting patterns |
| Yo-yo | Click to go up and down |
| Rubber Duck | Click to make it quack and bounce |
| Toy Drum | Click to play a beat |
| Paper Airplane | Click to fly it across the room |
| Toy Sailboat | Click to rock on waves |
| Magnet Set | Click to see pieces attract/repel |

**Complementary combos** (examples):
- Flute + Music Box = harmonized duet
- Toy Train + Teddy Bear = bear rides the train
- Paper Airplane + Wind-up Robot = robot catches the airplane
- Toy Drum + Rubber Duck = duck dances to the beat

---

## 14. File & Folder Structure

```
treasure-peak/
├── public/
│   ├── assets/
│   │   ├── sprites/           # Character, elf, enemy spritesheets
│   │   ├── tilesets/          # Level environment tiles (frozen + thawed variants)
│   │   ├── ui/                # Buttons, frames, icons, coin images
│   │   ├── rooms/             # Time Igloo, Gold Room, Crystal Cave assets
│   │   ├── prizes/            # Toy prize sprites and animations
│   │   ├── audio/
│   │   │   ├── music/         # BGM loops per level + clubhouse
│   │   │   └── sfx/           # All sound effects
│   │   └── fonts/             # Kid-friendly fonts
│   └── index.html
├── src/
│   ├── main.tsx               # React entry
│   ├── App.tsx                # Router: menu, game, dashboard
│   ├── game/
│   │   ├── config.ts          # Phaser game config
│   │   ├── scenes/
│   │   │   ├── BaseScene.ts         # Lifecycle-enforcing base class (§8)
│   │   │   ├── BootScene.ts         # Asset preloading with progress bar
│   │   │   ├── LevelScene.ts        # Main exploration scene
│   │   │   ├── TimeIglooScene.ts    # Stateless view, reads RoomManager
│   │   │   ├── GoldRoomScene.ts     # Stateless view, reads RoomManager
│   │   │   ├── CrystalCaveScene.ts  # Stateless view, reads RoomManager
│   │   │   ├── ShopScene.ts         # Making-change shop
│   │   │   ├── CastleMazeScene.ts
│   │   │   ├── ParachuteScene.ts
│   │   │   ├── ClubhouseScene.ts
│   │   │   ├── PrizeRoomScene.ts
│   │   │   ├── YetiGateScene.ts
│   │   │   ├── TreasureRevealScene.ts
│   │   │   └── bonus/               # Coin Cascade, Sorting, Grid, Builder
│   │   ├── entities/
│   │   │   ├── Player.ts
│   │   │   ├── Elf.ts                # Friendly elf types only (Plain, Scroll, Golden Scroll)
│   │   │   ├── Snowbully.ts          # Managed by EnemyManager
│   │   │   ├── MischiefElf.ts        # Managed by EnemyManager (hostile elf)
│   │   │   ├── Yeti.ts
│   │   │   ├── MasterOfMischief.ts
│   │   │   └── SnowballPile.ts
│   │   └── systems/
│   │       ├── ProblemEngine.ts       # Problem generation + seen-set deduplication
│   │       ├── ResourceManager.ts     # Coins, nets, climbing tools, snowball piles, safety-net
│   │       ├── ElfSpawner.ts          # Friendly elves only
│   │       ├── EnemyManager.ts        # All hostiles: Snowbullies, Mischief Elves, bridges
│   │       ├── RoomManager.ts         # Challenge Room state (scenes are stateless views)
│   │       ├── ShopManager.ts         # Item catalog + prices (delegates coin math to ResourceManager)
│   │       ├── ProgressionManager.ts  # Star Rank + thaw milestones (emits events)
│   │       ├── PrizeManager.ts
│   │       ├── CastleManager.ts
│   │       ├── ProgressTracker.ts     # Analytics: per-skill accuracy, achievements
│   │       ├── SaveManager.ts         # Schema-versioned, rotating backups, checksum
│   │       ├── AudioManager.ts        # Howler.js wrapper with graceful degradation
│   │       ├── GameStateMachine.ts    # Finite state machine (§8 GameState Machine)
│   │       └── EventBus.ts            # Pub/sub for RankChanged, ThawMilestone, etc.
│   ├── store/
│   │   ├── gameStore.ts        # Zustand store (sliced: resource, progression, session, profile)
│   │   ├── resourceSlice.ts    # Coins, nets, tools, snowball piles
│   │   ├── progressionSlice.ts # Star rank, treasures, thaw state
│   │   ├── sessionSlice.ts     # Game state mode, current level/scene
│   │   └── profileSlice.ts     # Player info, prizes, achievements, analytics
│   ├── ui/
│   │   ├── MainMenu.tsx
│   │   ├── Settings.tsx
│   │   ├── ParentDashboard.tsx
│   │   ├── ProblemOverlay.tsx  # React component for math problem UI (accessibility)
│   │   └── components/
│   └── data/
│       ├── problems/           # Problem templates by skill (1 file per category)
│       │   ├── counting.ts
│       │   ├── addition.ts
│       │   ├── subtraction.ts
│       │   ├── skip-counting.ts
│       │   ├── telling-time.ts
│       │   ├── money.ts
│       │   ├── place-value.ts
│       │   ├── balance.ts
│       │   ├── multiplication.ts
│       │   ├── division.ts
│       │   ├── fractions.ts
│       │   ├── word-problems.ts
│       │   └── index.ts        # Central export with template contracts
│       ├── prizes.ts           # Prize catalog + combo definitions
│       ├── shop-items.ts
│       ├── achievements.ts
│       └── rank-config.ts      # Star rank thresholds + difficulty params
├── src/__tests__/
│   ├── unit/
│   │   ├── ProblemEngine.test.ts
│   │   ├── ProblemEngine.property.test.ts  # fast-check property-based tests
│   │   ├── ResourceManager.test.ts
│   │   ├── GameStateMachine.test.ts        # Full 36-transition table
│   │   ├── ProgressionManager.test.ts
│   │   ├── ElfSpawner.test.ts
│   │   ├── EnemyManager.test.ts
│   │   ├── RoomManager.test.ts
│   │   ├── ShopManager.test.ts
│   │   ├── CastleManager.test.ts
│   │   ├── AudioManager.test.ts
│   │   └── SaveManager.test.ts
│   ├── integration/
│   │   ├── SaveManager.roundtrip.test.ts
│   │   ├── SaveManager.migration.test.ts
│   │   ├── AscentReset.test.ts
│   │   └── RankChangeEvent.test.ts
│   ├── scene/
│   │   └── BaseScene.lifecycle.test.ts
│   └── e2e/
│       └── fullAscent.smoke.test.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 15. Testing Strategy

Well-tested code is non-negotiable. The testing strategy is organized into 4 layers, each targeting a different risk profile. **Vitest** is the test runner (natural pairing with Vite).

### Layer 1 — Unit Tests

Pure logic modules tested in isolation. No DOM, no Phaser, no IndexedDB.

| Module | Key Test Cases |
|--------|---------------|
| `ProblemEngine` | Each of ~72 templates generates valid problems at each applicable rank. Answers are within expected ranges. All problems are solvable. Deduplication set prevents repeats within window. Fallback problem triggers on generation failure. |
| `ResourceManager` | Coin earn/spend arithmetic. Net replenishment. Safety-net trigger conditions (nets=0, coins<4). `validateCoinSet()` correctly validates coin combinations and computes change. Climbing tool collection (0→4 triggers level transition). Negative balance prevention. |
| `GameStateMachine` | **Full 36-transition table** (6 states × 6 states). Valid transitions execute side effects (e.g., EXPLORING→PROBLEM_OVERLAY freezes Phaser). Invalid transitions are rejected. PAUSED can be entered from any state and returns to previous state. |
| `ProgressionManager` | Rank calculation from treasure count at each threshold. Thaw milestone detection. `RankChanged` event emission. Edge: rank doesn't decrease on treasure count increase. |
| `CastleManager` | Yeti pattern puzzles have exactly one correct answer. Maze layouts are guaranteed solvable: every correct-path ladder top lands on a platform, consecutive ladders are reachable on the same platform row, and a complete correct path exists from ground to exit. |
| `ShopManager` | Prices scale correctly with rank. Items purchasable only when player can afford them. |
| `ElfSpawner` | Spawns correct elf types per rank (no Mischief Elves). Patrol paths don't overlap. Scroll assignment distribution is balanced. |
| `EnemyManager` | Correct enemy count per rank (1 Snowbully at low rank, 2 at high). Mischief Elves only appear at Rank 2+. Bridge durability mechanics. No spawn position collisions with ElfSpawner. |
| `RoomManager` | Completion count increments correctly. Tool reward triggers at exactly 4 completions. Bonus coin reward for completions 5+. Difficulty tier matches current rank. |
| `AudioManager` | Graceful degradation when audio context unavailable. Volume controls affect correct channels. TTS failure triggers text-only fallback. |
| `SaveManager` | Checksum generation and validation. Rotating backup creation (3 per slot). Schema version detection. localStorage fallback activation. |

### Layer 2 — Integration Tests

Multi-module interactions tested against real (in-memory) Zustand store.

| Test Suite | Coverage |
|------------|----------|
| `SaveManager.roundtrip` | For each auto-save trigger: serialize full state → deserialize → deep-equal assertion. Tests: ascent completion, treasure deposit, shop purchase, Challenge Room completion, level transition. |
| `SaveManager.migration` | Create save at schema v1 → "upgrade" to v2 → load → verify migration produces valid v2 state. Repeat for each future schema version. |
| `SaveManager.corruption` | Truncated JSON → graceful error + backup fallback. Missing required fields → error + recovery. Wrong version → migration attempt. Checksum mismatch → reject + try backup. |
| `AscentReset` | Start new ascent → verify all reset fields match §8.2 contract. Verify carry-over fields are unchanged. |
| `RankChangeEvent` | Deposit enough treasures to trigger rank-up → verify `RankChanged` event fires → verify all 7 subscribers update correctly (difficulty, elf types, enemy speed, room complexity, pile count, maze complexity, prices). |

### Layer 3 — Phaser Scene Tests (Headless)

Phaser running in headless mode (no canvas rendering) to test scene lifecycle.

| Test Suite | Coverage |
|------------|----------|
| `BaseScene.lifecycle` | Scene create → verify subscriptions registered. Scene shutdown → verify all subscriptions removed, all timers cleared, all listeners removed. Scene pause/resume → verify state preserved. |
| Entity spawning | ElfSpawner creates correct elf types for current rank. EnemyManager spawns correct enemy count/types for current rank. No spawn position collisions. |

### Layer 4 — E2E Smoke Tests

Full game loop validation in a real browser environment (Playwright or Cypress).

| Test | Steps |
|------|-------|
| `fullAscent.smoke` | Start new game → catch an elf → solve a problem → enter Time Igloo → solve 4 clocks → collect 4 Ice Axes → transition to Level 2 → (repeat for Levels 2–3) → Yeti puzzle → castle maze → deposit treasures → parachute → verify Clubhouse state. |

### ProblemEngine Property-Based Tests (fast-check)

Each problem template defines a **contract**:

```typescript
interface TemplateContract {
  templateId: string;
  applicableRanks: [minRank: number, maxRank: number];
  answerRange: [min: number, max: number];
  operations: ('add' | 'subtract' | 'multiply' | 'divide' | 'compare' | 'count' | 'time' | 'money' | 'pattern')[];
  inputType: 'number' | 'clock' | 'coins' | 'multipleChoice' | 'dragAndDrop';
}
```

For each template, fast-check generates 1,000 random problems within the template's applicable rank range and asserts:
1. Generated problem is not null/undefined
2. Correct answer falls within `answerRange`
3. Problem difficulty matches the requested rank tier
4. Problem is solvable (there exists at least one valid answer)
5. For balance-scale problems: at least one valid weight combination exists
6. For clock problems: time values are valid (hours 1–12, minutes 0–59)
7. For money problems: coin amounts use valid denominations

---

## Summary

**Treasure Peak v2** is now a faithful spiritual successor to *Treasure MathStorm!*. The multi-ascent loop with Star Ranks, snowball pile treasure hunting, signature Challenge Rooms (Time Igloo, Gold Room, Crystal Cave), resource management (nets, coins, climbing tools), the Making-Change Shop, Snowbullies, the Yeti Gatekeeper, castle ladder maze, parachute descent, and interactive Clubhouse prizes are all present. The 450-treasure long-term goal with visible mountain thaw progression gives the game weeks or months of meaningful play. Modern additions — the Parent Dashboard, procedural problem generation, accessibility features, and persistent save system — ensure this isn't just nostalgia but a genuinely excellent learning tool for your daughter.
