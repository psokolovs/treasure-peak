import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { ProgressionManager } from '../systems/ProgressionManager';
import { PrizeManager } from '../systems/PrizeManager';
import { EventBus, GameEvents } from '../systems/EventBus';
import { KeyboardFocusManager } from '../systems/KeyboardFocusManager';
import { useGameStore } from '../../store/gameStore';
import { RANKS } from '@/data/rank-config';

interface TreasureRevealData {
  treasures: string[];
  rank: number;
}

export class TreasureRevealScene extends BaseScene {
  private sceneData!: TreasureRevealData;

  constructor() {
    super({ key: 'TreasureRevealScene' });
  }

  init(data: TreasureRevealData): void {
    this.sceneData = data;
  }

  create(): void {
    const { width, height } = this.cameras.main;
    const count = this.sceneData.treasures.length;

    // Persist treasures to the Zustand store and deposit them.
    // Treasures were already added via addTreasureThisAscent() during gameplay;
    // ensure they're present, then deposit (updates rank + thaw state).
    const store = useGameStore.getState();
    const existingTreasures = store.progression.treasuresThisAscent;
    for (const tid of this.sceneData.treasures) {
      if (!existingTreasures.includes(tid)) {
        store.addTreasureThisAscent(tid);
      }
    }
    const oldRank = store.progression.starRank;
    store.depositTreasures();
    const newRank = useGameStore.getState().progression.starRank;
    const didRankUp = newRank > oldRank;

    // Award a random toy prize for completing this ascent
    const prizeManager = new PrizeManager();
    const claimedIds = store.profile.prizesClaimed.map(p => p.id);
    prizeManager.deserialize(claimedIds);
    const prize = prizeManager.claimRandomPrize();
    if (prize) {
      store.addPrize({ id: prize.id, name: prize.name, earnedAt: Date.now() });
    }

    // Record this ascent as completed
    store.addSessionRecord({
      id: `ascent-${Date.now()}`,
      startedAt: Date.now(),
      endedAt: Date.now(),
      treasuresFound: count,
      problemsSolved: 0,
      coinsEarned: 0,
      ascentCompleted: true,
    });

    // Persist after treasure deposit — the most important save point
    EventBus.getInstance().emit(GameEvents.REQUEST_SAVE);

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x1a0a2a, 1);
    bg.fillRect(0, 0, width, height);

    // Gold shimmer
    for (let i = 0; i < 30; i++) {
      const star = this.add.circle(
        Math.random() * width,
        Math.random() * height,
        Math.random() * 3 + 1,
        0xFFD700,
        Math.random() * 0.5 + 0.3
      );
      this.tweens.add({
        targets: star,
        alpha: 0,
        yoyo: true,
        repeat: -1,
        duration: 500 + Math.random() * 1000,
        delay: Math.random() * 1000,
      });
    }

    // Treasure chest animation
    const chestY = height * 0.35;
    const chest = this.add.rectangle(width / 2, chestY, 80, 50, 0x8B4513);
    const chestLid = this.add.rectangle(width / 2, chestY - 25, 86, 20, 0xA0522D);
    const chestLock = this.add.circle(width / 2, chestY - 15, 6, 0xFFD700);

    // Title
    this.add.text(width / 2, 40, 'Treasure Room', {
      fontFamily: '"Press Start 2P"', fontSize: '18px', color: '#FFD700',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5);

    // Animate chest opening
    this.tweens.add({
      targets: chestLid,
      y: chestY - 45,
      angle: -30,
      duration: 800,
      delay: 500,
      ease: 'Back.easeOut',
    });

    // Show treasure count
    const treasureText = count > 0
      ? `${count} treasure${count !== 1 ? 's' : ''} deposited!`
      : '0 treasures found this trip!';

    const countText = this.add.text(width / 2, chestY + 60, treasureText, {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: count > 0 ? '#FFD700' : '#ff8844',
      stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: countText,
      alpha: 1,
      delay: 1300,
      duration: 500,
    });

    // Show prize earned
    if (prize) {
      const prizeText = this.add.text(width / 2, chestY + 90, `Prize earned: ${prize.name}!`, {
        fontFamily: 'Nunito', fontSize: '14px', color: '#88ffaa',
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: prizeText, alpha: 1, delay: 1800, duration: 500 });
    }

    if (count === 0) {
      const encourage = this.add.text(width / 2, chestY + (prize ? 115 : 90), 'Keep exploring next time!', {
        fontFamily: 'Nunito', fontSize: '14px', color: '#88bbff',
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: encourage, alpha: 1, delay: 1800, duration: 500 });
    }

    // Rank-up celebration
    if (didRankUp) {
      const rankCfg = RANKS.find(r => r.rank === newRank) ?? RANKS[0];
      const rankStars = '\u2605'.repeat(newRank) + '\u2606'.repeat(7 - newRank);
      const rankUpDelay = 2300;

      const rankUpText = this.add.text(width / 2, chestY + 130, 'Rank Up!', {
        fontFamily: '"Press Start 2P"', fontSize: '20px', color: '#FFD700',
        stroke: '#000', strokeThickness: 4,
      }).setOrigin(0.5).setAlpha(0).setScale(0.5);

      this.tweens.add({
        targets: rankUpText,
        alpha: 1,
        scale: 1,
        delay: rankUpDelay,
        duration: 600,
        ease: 'Back.easeOut',
      });

      const rankNameText = this.add.text(width / 2, chestY + 160, `${rankStars} ${rankCfg.name}`, {
        fontFamily: '"Press Start 2P"', fontSize: '11px', color: '#ffee88',
        stroke: '#000', strokeThickness: 2,
      }).setOrigin(0.5).setAlpha(0);

      this.tweens.add({
        targets: rankNameText,
        alpha: 1,
        delay: rankUpDelay + 400,
        duration: 500,
      });
    }

    // Treasure sprites flying into chest
    for (let i = 0; i < Math.min(count, 12); i++) {
      const t = this.add.sprite(
        width * 0.2 + Math.random() * width * 0.6,
        height + 30,
        'treasure'
      );
      this.tweens.add({
        targets: t,
        x: width / 2 + (Math.random() - 0.5) * 40,
        y: chestY - 10,
        alpha: 0,
        duration: 600,
        delay: 1500 + i * 200,
        ease: 'Power2',
        onComplete: () => t.destroy(),
      });
    }

    // Continue button
    const continueAction = () => {
      this.scene.start('ParachuteScene', {
        rank: this.sceneData.rank,
      });
    };

    const continueBtn = this.add.text(width / 2, height - 50, 'Continue \u2192', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#000',
      backgroundColor: '#FFD700', padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setAlpha(0);

    const keyHint = this.add.text(width / 2, height - 28, '[Enter]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#aaaaaa',
    }).setOrigin(0.5).setAlpha(0);

    const btnDelay = count > 0 ? 1500 + count * 200 + 500 : 2500;

    this.tweens.add({
      targets: [continueBtn, keyHint],
      alpha: 1,
      delay: btnDelay,
      duration: 300,
      onComplete: () => {
        // Enable keyboard navigation after button appears
        this.focusManager = new KeyboardFocusManager({
          scene: this,
          items: [{ id: 'continue', gameObject: continueBtn, onActivate: continueAction }],
        });
      },
    });

    continueBtn.on('pointerdown', continueAction);
  }
}
