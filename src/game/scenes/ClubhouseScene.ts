import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { ProgressionManager } from '../systems/ProgressionManager';
import { EventBus, GameEvents } from '../systems/EventBus';
import { KeyboardFocusManager } from '../systems/KeyboardFocusManager';
import { useGameStore } from '../../store/gameStore';
import { nextRank, treasuresToNextRank } from '@/data/rank-config';

export class ClubhouseScene extends BaseScene {
  constructor() {
    super({ key: 'ClubhouseScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background — warm wooden interior
    const bg = this.add.graphics();
    bg.fillStyle(0x3a2a1a, 1);
    bg.fillRect(0, 0, width, height);

    // Floor
    bg.fillStyle(0x5a4a3a, 1);
    bg.fillRect(0, height * 0.7, width, height * 0.3);

    // Walls
    bg.fillStyle(0x4a3a2a, 1);
    bg.fillRect(0, 0, width, height * 0.7);

    // Window with mountain view
    bg.fillStyle(0x6688aa, 1);
    bg.fillRect(width * 0.6, 60, 150, 100);
    bg.lineStyle(4, 0x8B6914);
    bg.strokeRect(width * 0.6, 60, 150, 100);
    // Cross pane
    bg.lineBetween(width * 0.6 + 75, 60, width * 0.6 + 75, 160);
    bg.lineBetween(width * 0.6, 110, width * 0.6 + 150, 110);

    // Title
    this.add.text(width / 2, 25, 'Clubhouse', {
      fontFamily: '"Press Start 2P"', fontSize: '20px', color: '#FFD700',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5);

    // Save game — clubhouse is a stable save point
    EventBus.getInstance().emit(GameEvents.REQUEST_SAVE);

    // Read stats from Zustand store
    const storeState = useGameStore.getState();
    const { starRank, totalTreasuresDeposited } = storeState.progression;
    const { perSkillAccuracy, sessionHistory } = storeState.profile;

    // Compute aggregate stats
    const rankNames: Record<number, string> = {
      1: 'Beginner', 2: 'Explorer', 3: 'Adventurer', 4: 'Mountaineer',
      5: 'Trailblazer', 6: 'Summit Seeker', 7: 'Champion',
    };
    const rankStars = '\u2605'.repeat(starRank) + '\u2606'.repeat(7 - starRank);
    const totalProblems = Object.values(perSkillAccuracy).reduce((s, a) => s + a.total, 0);
    const totalCorrect = Object.values(perSkillAccuracy).reduce((s, a) => s + a.correct, 0);
    const accuracyPct = totalProblems > 0 ? Math.round((totalCorrect / totalProblems) * 100) : 0;
    const completedAscents = sessionHistory.filter(s => s.ascentCompleted).length;

    // Progress Meter
    const meterX = 50;
    const meterY = 80;
    const meterW = 200;
    const meterH = 25;
    const treasures = totalTreasuresDeposited;
    const progress = Math.min(treasures / 450, 1);

    bg.fillStyle(0x222222, 1);
    bg.fillRoundedRect(meterX, meterY, meterW, meterH, 6);
    bg.fillStyle(0x44aa44, 1);
    bg.fillRoundedRect(meterX + 2, meterY + 2, (meterW - 4) * progress, meterH - 4, 4);

    this.add.text(meterX + meterW / 2, meterY + meterH / 2, `${treasures} / 450 Treasures`, {
      fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#ffffff',
    }).setOrigin(0.5);

    // Star Rank Display
    this.add.text(meterX, meterY + 40, `Rank: ${rankStars} ${rankNames[starRank] ?? 'Beginner'}`, {
      fontFamily: '"Press Start 2P"', fontSize: '10px', color: '#FFD700',
    });

    // Next rank info
    const next = nextRank(starRank);
    const remaining = treasuresToNextRank(starRank, totalTreasuresDeposited);
    const nextRankText = next
      ? `Next: ${next.name} at ${next.treasureThreshold} treasures (need ${remaining} more)`
      : 'Maximum rank reached!';
    this.add.text(meterX, meterY + 55, nextRankText, {
      fontFamily: 'Nunito', fontSize: '10px', color: '#aaaaaa',
    });

    // Stats Board
    this.add.text(meterX, meterY + 75, `Problems Solved: ${totalProblems}`, {
      fontFamily: 'Nunito', fontSize: '13px', color: '#cccccc',
    });
    this.add.text(meterX, meterY + 95, `Accuracy: ${totalProblems > 0 ? `${accuracyPct}%` : '--'}`, {
      fontFamily: 'Nunito', fontSize: '13px', color: '#cccccc',
    });
    this.add.text(meterX, meterY + 115, `Ascents: ${completedAscents}`, {
      fontFamily: 'Nunito', fontSize: '13px', color: '#cccccc',
    });

    // Prize Room door
    const prizeAction = () => this.scene.start('PrizeRoomScene');
    const prizeBtn = this.createButton(width * 0.15, height * 0.55, 'Prize Room', 0x8B4513, prizeAction);

    // Exit to Mountain door — reset resources & session for the new ascent
    const climbAction = () => {
      const s = useGameStore.getState();
      s.resetAscent();             // nets=10, tools=0, snowballs=0, piles=[] (coins carry over)
      s.resetSessionForAscent();   // level=1, encounters, enemies, room completions
      this.scene.start('LevelScene', { level: 1 });
    };
    const exitBtn = this.createButton(width * 0.5, height * 0.55, 'Climb Mountain!', 0x4466aa, climbAction);

    // Main Menu button
    const menuAction = () => {
      this.scene.start('BootScene');
      EventBus.getInstance().emit('ReturnToMenu');
    };
    const menuBtn = this.createButton(width * 0.85, height * 0.55, 'Main Menu', 0x555555, menuAction);

    // Decorative items
    // Fireplace
    bg.fillStyle(0x888888, 1);
    bg.fillRect(width * 0.35, height * 0.55, 80, 80);
    bg.fillStyle(0xff4400, 0.8);
    bg.fillTriangle(width * 0.35 + 15, height * 0.55 + 70, width * 0.35 + 40, height * 0.55 + 30, width * 0.35 + 65, height * 0.55 + 70);

    // Rug
    bg.fillStyle(0x883333, 0.6);
    bg.fillEllipse(width / 2, height * 0.82, 200, 50);

    // Keyboard navigation
    this.focusManager = new KeyboardFocusManager({
      scene: this,
      layout: 'horizontal',
      items: [
        { id: 'prizes', gameObject: prizeBtn, onActivate: prizeAction },
        { id: 'climb', gameObject: exitBtn, onActivate: climbAction },
        { id: 'menu', gameObject: menuBtn, onActivate: menuAction },
      ],
      initialIndex: 1,
    });

    // Keyboard hint
    this.add.text(width / 2, height * 0.92, '←→ Navigate   Enter Select', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#888888',
    }).setOrigin(0.5);
  }

  private createButton(x: number, y: number, label: string, color: number, onClick: () => void): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 120, 80, color, 0.9).setInteractive({ useHandCursor: true });
    const text = this.add.text(0, 0, label, {
      fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#ffffff',
      align: 'center', wordWrap: { width: 100 },
    }).setOrigin(0.5);

    container.add([bg, text]);

    bg.on('pointerover', () => bg.setFillStyle(color, 1));
    bg.on('pointerout', () => bg.setFillStyle(color, 0.9));
    bg.on('pointerdown', onClick);

    return container;
  }
}
