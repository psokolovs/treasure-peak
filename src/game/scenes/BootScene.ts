import { BaseScene } from './BaseScene';
import { createAll as createAllTextures } from '../graphics/TextureFactory';
import { useGameStore } from '../../store/gameStore';
import { type StarRank, type ThawState, THAW_THRESHOLDS } from '../../store/progressionSlice';
import { RANKS } from '@/data/rank-config';
import { PRIZES } from '../../data/prizes';
import { ACHIEVEMENTS } from '../../data/achievements';

export class BootScene extends BaseScene {
  private progressBar!: Phaser.GameObjects.Graphics;
  private progressBox!: Phaser.GameObjects.Graphics;
  private loadingText!: Phaser.GameObjects.Text;
  private percentText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.cameras.main;
    const centerX = width / 2;
    const centerY = height / 2;

    // Progress bar background
    this.progressBox = this.add.graphics();
    this.progressBox.fillStyle(0x222222, 0.8);
    this.progressBox.fillRoundedRect(centerX - 160, centerY - 15, 320, 50, 10);

    // Progress bar fill
    this.progressBar = this.add.graphics();

    // Title text
    this.add.text(centerX, centerY - 80, 'Treasure Peak', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '28px',
      color: '#FFD700',
      stroke: '#4a2800',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Loading text
    this.loadingText = this.add.text(centerX, centerY - 35, 'Loading...', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Percent text
    this.percentText = this.add.text(centerX, centerY + 10, '0%', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Progress events
    this.load.on('progress', (value: number) => {
      this.progressBar.clear();
      this.progressBar.fillStyle(0xFFD700, 1);
      this.progressBar.fillRoundedRect(centerX - 150, centerY - 5, 300 * value, 30, 8);
      this.percentText.setText(`${Math.round(value * 100)}%`);
    });

    this.load.on('complete', () => {
      this.progressBar.destroy();
      this.progressBox.destroy();
      this.loadingText.destroy();
      this.percentText.destroy();
    });

    // Generate all textures and animations via TextureFactory
    createAllTextures(this);
  }

  create(): void {
    const target = this.getDebugSceneTarget();
    if (target) {
      console.log(`[DEBUG] Jumping to ${target.scene}`, target.data);
      this.scene.start(target.scene, target.data);
    } else {
      this.scene.start('LevelScene', { level: 1 });
    }
  }

  /**
   * DEV ONLY — parse `?scene=SceneName&rank=N&level=N` from the URL
   * to skip directly to any scene for testing.
   *
   * Also seeds the Zustand store with realistic game state for the rank,
   * including coins, prizes, achievements, skill accuracy, and session history.
   *
   * Examples:
   *   ?scene=CastleMazeScene
   *   ?scene=CastleMazeScene&rank=5
   *   ?scene=LevelScene&level=2
   *   ?scene=TimeIglooScene&rank=3
   *   ?scene=ShopScene&rank=2
   *   ?scene=ClubhouseScene
   */
  private getDebugSceneTarget(): { scene: string; data: Record<string, any> } | null {
    const params = new URLSearchParams(window.location.search);
    const scene = params.get('scene');
    if (!scene) return null;

    const rank = Math.max(1, Math.min(7, parseInt(params.get('rank') ?? '1', 10))) as StarRank;
    const level = parseInt(params.get('level') ?? '1', 10);

    // Seed the store with realistic state for this rank
    this.seedDebugState(rank);

    // No-op callbacks for scenes that expect them
    const noopComplete = (_correct: boolean) => {};
    const noopPurchase = (_itemId: string) => {};
    const noopExit = () => this.scene.start('LevelScene', { level: 1 });

    const defaultData: Record<string, Record<string, any>> = {
      LevelScene:          { level },
      TimeIglooScene:      { roomType: 'timeIgloo', rank, tier: 1, onComplete: noopComplete },
      GoldRoomScene:       { roomType: 'goldRoom', rank, tier: 1, onComplete: noopComplete },
      CrystalCaveScene:    { roomType: 'crystalCave', rank, tier: 1, onComplete: noopComplete },
      ShopScene:           { rank, coins: 50, level, onPurchase: noopPurchase, onExit: noopExit },
      YetiGateScene:       { rank, treasures: ['gem', 'crown', 'ring'] },
      CastleMazeScene:     { rank, treasures: ['gem', 'crown', 'ring'] },
      TreasureRevealScene: { rank, treasures: ['gem', 'crown', 'ring'] },
      ParachuteScene:      { rank },
      ClubhouseScene:      {},
      PrizeRoomScene:      {},
      PauseScene:          {},
    };

    return { scene, data: defaultData[scene] ?? {} };
  }

  /**
   * Populate the Zustand store with game state appropriate for the given rank.
   * Simulates a player who has naturally progressed to this rank.
   */
  private seedDebugState(rank: StarRank): void {
    const store = useGameStore.getState();
    const now = Date.now();

    // --- Progression ---
    // Place treasures slightly above the threshold for this rank
    const rankCfg = RANKS.find(r => r.rank === rank) ?? RANKS[0];
    const treasures = rankCfg.treasureThreshold + Math.floor(Math.random() * 15) + 5;
    const thawState = THAW_THRESHOLDS.filter(t => treasures >= t).pop() ?? 0;

    useGameStore.setState({
      progression: {
        starRank: rank,
        totalTreasuresDeposited: treasures,
        thawState: thawState as ThawState,
        treasuresThisAscent: ['debug-t1', 'debug-t2', 'debug-t3'],
      },
    });

    // --- Resources ---
    // More coins at higher ranks, some tools accumulated
    const coins = 20 + rank * 30 + Math.floor(Math.random() * 50);
    const toolCount = Math.min(rank - 1, 4);
    useGameStore.setState({
      resources: {
        coins,
        nets: 10,
        climbingTools: {
          iceAxes: Math.min(toolCount, 4),
          springboardParts: Math.min(Math.max(toolCount - 1, 0), 4),
          ladders: Math.min(Math.max(toolCount - 2, 0), 4),
        },
        snowballs: rank * 2,
        snowballPiles: [],
      },
    });

    // --- Profile: prizes ---
    // Award a proportional number of prizes (roughly 2 per rank)
    const prizeCount = Math.min(Math.max((rank - 1) * 2, 0), PRIZES.length);
    const earnedPrizes = PRIZES.slice(0, prizeCount).map((p, i) => ({
      id: p.id,
      name: p.name,
      earnedAt: now - (prizeCount - i) * 86400000, // staggered over past days
    }));

    // --- Profile: achievements ---
    // Unlock achievements whose thresholds are met by this rank's state
    const rankAchievementMap: Record<string, number> = {
      explorer_star: 2,
      adventurer_star: 3,
      mountain_master: 7,
    };
    const treasureAchievementMap: Record<string, number> = {
      first_treasure: 1,
      thaw_starter: 75,
      spring_is_coming: 225,
      savior: 450,
    };

    const unlockedAchievements = ACHIEVEMENTS.filter(a => {
      // Rank-based
      if (a.id in rankAchievementMap) return rank >= rankAchievementMap[a.id];
      // Treasure-based
      if (a.id in treasureAchievementMap) return treasures >= treasureAchievementMap[a.id];
      // Prize-based
      if (a.id === 'toy_collector') return prizeCount >= 15;
      // Ascent-based (simulate some ascents)
      if (a.id === 'first_ascent') return rank >= 1;
      if (a.id === 'seasoned_climber') return rank >= 4;
      return false;
    }).map(a => ({
      id: a.id,
      name: a.name,
      unlockedAt: now - Math.floor(Math.random() * 86400000),
    }));

    // --- Profile: skill accuracy ---
    // Simulate some problem-solving history scaling with rank
    const problemsPerSkill = Math.floor(rank * 5 + Math.random() * 10);
    const accuracy = 0.7 + rank * 0.03; // 73% at rank 1, ~91% at rank 7
    const skills = [
      'counting', 'addition', 'subtraction', 'skipCounting',
      'tellingTime', 'money', 'placeValue', 'balance',
      'multiplication', 'division', 'fractions', 'wordProblems',
    ] as const;
    const perSkillAccuracy = Object.fromEntries(
      skills.map(skill => {
        const total = Math.max(1, problemsPerSkill + Math.floor((Math.random() - 0.5) * 6));
        const correct = Math.round(total * accuracy);
        return [skill, { correct, total }];
      }),
    ) as Record<typeof skills[number], { correct: number; total: number }>;

    // --- Profile: session history ---
    // Simulate past ascents
    const ascentCount = Math.max(1, (rank - 1) * 3 + Math.floor(Math.random() * 3));
    const sessionHistory = Array.from({ length: ascentCount }, (_, i) => ({
      id: `debug-session-${i}`,
      startedAt: now - (ascentCount - i) * 3600000,
      endedAt: now - (ascentCount - i) * 3600000 + 900000,
      treasuresFound: 5 + Math.floor(Math.random() * 10),
      problemsSolved: 8 + Math.floor(Math.random() * 12),
      coinsEarned: 15 + Math.floor(Math.random() * 30),
      ascentCompleted: true,
    }));

    useGameStore.setState({
      profile: {
        playerName: 'Debug Player',
        avatarId: 'avatar1',
        prizesClaimed: earnedPrizes,
        achievementsUnlocked: unlockedAchievements,
        perSkillAccuracy,
        sessionHistory,
      },
    });

    // --- Session ---
    useGameStore.setState({
      session: {
        ...store.session,
        ascentInProgress: true,
        roomCompletions: {
          timeIgloo: Math.floor(rank * 1.5),
          goldRoom: Math.floor(rank * 1.2),
          crystalCave: Math.floor(rank * 0.8),
        },
      },
    });

    console.log(`[DEBUG] Seeded store for rank ${rank}:`, {
      treasures,
      coins,
      prizes: prizeCount,
      achievements: unlockedAchievements.length,
      ascents: ascentCount,
    });
  }
}
