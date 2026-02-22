import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { PrizeManager, Prize } from '../systems/PrizeManager';
import { KeyboardFocusManager, FocusableItem } from '../systems/KeyboardFocusManager';
import { useGameStore } from '../../store/gameStore';

export class PrizeRoomScene extends BaseScene {
  private prizeManager!: PrizeManager;
  private messageText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'PrizeRoomScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;
    this.prizeManager = new PrizeManager();
    // Hydrate from Zustand store
    const storePrizes = useGameStore.getState().profile.prizesClaimed;
    if (storePrizes.length > 0) {
      this.prizeManager.deserialize(storePrizes.map(p => p.id));
    }

    // Background — wooden shelf room
    const bg = this.add.graphics();
    bg.fillStyle(0x2a1a0a, 1);
    bg.fillRect(0, 0, width, height);

    // Shelves
    const shelfColors = [0x5a4a3a, 0x6a5a4a, 0x5a4a3a];
    for (let row = 0; row < 3; row++) {
      const shelfY = 120 + row * 140;
      bg.fillStyle(shelfColors[row], 1);
      bg.fillRect(30, shelfY, width - 60, 8);
      // Shelf supports
      bg.fillStyle(0x4a3a2a, 1);
      bg.fillRect(30, shelfY, 8, 130);
      bg.fillRect(width - 38, shelfY, 8, 130);
    }

    // Title
    this.add.text(width / 2, 25, 'Prize Room', {
      fontFamily: '"Press Start 2P"', fontSize: '18px', color: '#FFD700',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5);

    // Subtitle
    const claimed = this.prizeManager.getClaimedPrizes();
    this.add.text(width / 2, 55, `${claimed.length} / 30 Prizes Collected`, {
      fontFamily: 'Nunito', fontSize: '14px', color: '#cccccc',
    }).setOrigin(0.5);

    // Display prizes on shelves and collect focusable items
    const maxPerRow = 5;
    const focusItems: FocusableItem[] = [];

    claimed.forEach((prize, i) => {
      const row = Math.floor(i / maxPerRow);
      const col = i % maxPerRow;
      const x = 80 + col * ((width - 100) / maxPerRow);
      const y = 90 + row * 140;

      const icon = this.createPrizeDisplay(x, y, prize);
      focusItems.push({
        id: `prize-${prize.id}`,
        gameObject: icon,
        onActivate: () => this.showPrizeInteraction(prize, icon, x, y),
        row,
        column: col,
      });
    });

    // Empty slots
    const emptyCount = Math.max(0, 15 - claimed.length);
    for (let i = 0; i < emptyCount; i++) {
      const slot = claimed.length + i;
      const row = Math.floor(slot / maxPerRow);
      const col = slot % maxPerRow;
      if (row >= 3) break;
      const x = 80 + col * ((width - 100) / maxPerRow);
      const y = 90 + row * 140;

      this.add.rectangle(x, y, 40, 40, 0x333333, 0.3).setStrokeStyle(1, 0x555555);
      this.add.text(x, y, '?', {
        fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#555555',
      }).setOrigin(0.5);
    }

    // Active combos
    const combos = this.prizeManager.getActiveCombos();
    if (combos.length > 0) {
      this.add.text(width / 2, height - 90, 'Combos Discovered:', {
        fontFamily: '"Press Start 2P"', fontSize: '10px', color: '#FFD700',
      }).setOrigin(0.5);

      combos.forEach((combo, i) => {
        this.add.text(width / 2, height - 70 + i * 18, combo.description, {
          fontFamily: 'Nunito', fontSize: '12px', color: '#88ff88',
        }).setOrigin(0.5);
      });
    }

    // Message text
    this.messageText = this.add.text(width / 2, height - 45, '', {
      fontFamily: 'Nunito', fontSize: '13px', color: '#ffffff',
      backgroundColor: '#333333aa', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setAlpha(0);

    // Back button
    const backAction = () => this.scene.start('ClubhouseScene');
    const backBtn = this.add.text(width / 2, height - 20, '\u2190 Back to Clubhouse', {
      fontFamily: '"Press Start 2P"', fontSize: '10px', color: '#ffffff',
      backgroundColor: '#444444', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    backBtn.on('pointerdown', backAction);

    // Add back button as final focusable item
    const maxRow = focusItems.length > 0 ? Math.max(...focusItems.map((f) => f.row ?? 0)) + 1 : 0;
    focusItems.push({
      id: 'back',
      gameObject: backBtn,
      onActivate: backAction,
      row: maxRow,
      column: 0,
    });

    // Keyboard navigation
    this.focusManager = new KeyboardFocusManager({
      scene: this,
      layout: focusItems.length > 2 ? 'grid' : 'vertical',
      items: focusItems,
      onEscape: backAction,
    });

    // Keyboard hint
    this.add.text(width / 2, height - 2, '↑↓←→ Navigate   Enter Interact   Esc Back', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '6px',
      color: '#888888',
    }).setOrigin(0.5);
  }

  private createPrizeDisplay(x: number, y: number, prize: Prize): Phaser.GameObjects.Image {
    // Gold border backing
    const border = this.add.rectangle(x, y, 40, 40)
      .setStrokeStyle(2, 0xFFD700)
      .setFillStyle(0x000000, 0);

    // Prize pixel-art texture
    const icon = this.add.image(x, y, `prize-${prize.id}`)
      .setInteractive({ useHandCursor: true });
    icon.setData('border', border);

    const nameText = this.add.text(x, y + 28, prize.name, {
      fontFamily: 'Nunito', fontSize: '9px', color: '#ffffff',
    }).setOrigin(0.5);

    // Interactive click
    icon.on('pointerdown', () => {
      this.showPrizeInteraction(prize, icon, x, y);
    });

    icon.on('pointerover', () => {
      border.setStrokeStyle(3, 0xffffff);
      nameText.setColor('#FFD700');
      this.tweens.add({
        targets: icon,
        scaleX: 1.15, scaleY: 1.15,
        duration: 150,
        ease: 'Back.easeOut',
      });
    });

    icon.on('pointerout', () => {
      border.setStrokeStyle(2, 0xFFD700);
      nameText.setColor('#ffffff');
      this.tweens.add({
        targets: icon,
        scaleX: 1, scaleY: 1,
        duration: 150,
      });
    });

    return icon;
  }

  private showPrizeInteraction(prize: Prize, icon: Phaser.GameObjects.Image, x: number, y: number): void {
    this.messageText.setText(prize.interactiveDescription).setAlpha(1);
    this.tweens.add({
      targets: this.messageText,
      alpha: 0,
      delay: 2000,
      duration: 500,
    });

    // Prize-specific interaction animations
    switch (prize.id) {
      case 'spinningTop':
        this.tweens.add({
          targets: icon,
          angle: 720,
          duration: 1200,
          ease: 'Cubic.easeOut',
          onComplete: () => { icon.angle = 0; },
        });
        break;

      case 'toyTrain':
        this.tweens.add({
          targets: icon,
          x: x + 30,
          duration: 400,
          yoyo: true,
          ease: 'Sine.easeInOut',
        });
        break;

      case 'jackInTheBox':
        this.tweens.add({
          targets: icon,
          y: y - 20,
          scaleX: 1.3,
          scaleY: 1.3,
          duration: 200,
          yoyo: true,
          ease: 'Back.easeOut',
        });
        break;

      case 'yoyo':
        this.tweens.add({
          targets: icon,
          y: y + 25,
          duration: 400,
          yoyo: true,
          repeat: 1,
          ease: 'Sine.easeInOut',
        });
        break;

      case 'paperAirplane':
        this.tweens.add({
          targets: icon,
          x: x + 50,
          y: y - 15,
          angle: -15,
          duration: 600,
          yoyo: true,
          ease: 'Quad.easeOut',
          onComplete: () => { icon.angle = 0; },
        });
        break;

      case 'rubberDuck':
        this.tweens.add({
          targets: icon,
          angle: { from: -10, to: 10 },
          duration: 150,
          yoyo: true,
          repeat: 3,
          onComplete: () => { icon.angle = 0; },
        });
        break;

      case 'snowGlobe':
        this.tweens.add({
          targets: icon,
          x: { from: x - 3, to: x + 3 },
          duration: 80,
          yoyo: true,
          repeat: 4,
          onComplete: () => { icon.x = x; },
        });
        for (let i = 0; i < 5; i++) {
          const flake = this.add.image(
            x + (Math.random() - 0.5) * 20,
            y - 10,
            'snowflake',
          );
          this.tweens.add({
            targets: flake,
            y: y + 20,
            alpha: 0,
            duration: 800,
            delay: i * 100,
            onComplete: () => flake.destroy(),
          });
        }
        break;

      case 'teddyBear':
        this.tweens.add({
          targets: icon,
          scaleX: 1.2,
          scaleY: 0.9,
          duration: 200,
          yoyo: true,
          ease: 'Sine.easeInOut',
        });
        break;

      case 'windUpRobot':
        this.tweens.add({
          targets: icon,
          x: x + 8,
          duration: 200,
          yoyo: true,
          repeat: 2,
          ease: 'Stepped',
        });
        break;

      case 'toyDrum':
        this.tweens.add({
          targets: icon,
          scaleX: 1.1,
          scaleY: 1.1,
          duration: 100,
          yoyo: true,
          repeat: 3,
        });
        break;

      case 'toySailboat':
        this.tweens.add({
          targets: icon,
          angle: { from: -8, to: 8 },
          duration: 400,
          yoyo: true,
          repeat: 2,
          ease: 'Sine.easeInOut',
          onComplete: () => { icon.angle = 0; },
        });
        break;

      case 'flute':
      case 'musicBox':
        for (let i = 0; i < 4; i++) {
          const note = this.add.image(
            x + (Math.random() - 0.5) * 16,
            y,
            'gold-sparkle',
          );
          this.tweens.add({
            targets: note,
            y: y - 30 - i * 8,
            x: x + (Math.random() - 0.5) * 30,
            alpha: 0,
            duration: 800,
            delay: i * 150,
            onComplete: () => note.destroy(),
          });
        }
        break;

      case 'kaleidoscope':
        this.tweens.add({
          targets: icon,
          angle: 360,
          duration: 1500,
          ease: 'Linear',
          onComplete: () => { icon.angle = 0; },
        });
        break;

      case 'magnetSet':
        this.tweens.add({
          targets: icon,
          scaleX: 1.15,
          scaleY: 1.15,
          duration: 200,
          yoyo: true,
          repeat: 1,
          ease: 'Elastic.easeOut',
        });
        break;

      default: {
        const sparkle = this.add.circle(x, y, 20, 0xFFD700, 0.8);
        this.tweens.add({
          targets: sparkle,
          scaleX: 2, scaleY: 2, alpha: 0,
          duration: 600,
          onComplete: () => sparkle.destroy(),
        });
      }
    }
  }
}
