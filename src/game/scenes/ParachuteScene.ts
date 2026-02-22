import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { KeyboardFocusManager } from '../systems/KeyboardFocusManager';

interface ParachuteData {
  rank: number;
}

export class ParachuteScene extends BaseScene {
  private player!: Phaser.GameObjects.Sprite;
  private parachute!: Phaser.GameObjects.Sprite;
  private prizeBox!: Phaser.GameObjects.Sprite;

  constructor() {
    super({ key: 'ParachuteScene' });
  }

  init(data: ParachuteData): void {}

  create(): void {
    const { width, height } = this.cameras.main;

    // Sky background gradient
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x4488cc, 0x4488cc, 0x88bbee, 0x88bbee);
    bg.fillRect(0, 0, width, height);

    // Clouds
    for (let i = 0; i < 8; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height * 0.7;
      const cloud = this.add.ellipse(cx, cy, 60 + Math.random() * 40, 25 + Math.random() * 15, 0xffffff, 0.7);
      this.tweens.add({
        targets: cloud,
        x: cx + 30,
        yoyo: true,
        repeat: -1,
        duration: 3000 + Math.random() * 2000,
        ease: 'Sine.easeInOut',
      });
    }

    // Mountain silhouettes
    bg.fillStyle(0x556677, 0.5);
    bg.fillTriangle(0, height, 200, height * 0.4, 400, height);
    bg.fillTriangle(300, height, 500, height * 0.3, 700, height);
    bg.fillTriangle(500, height, 700, height * 0.5, width, height);

    // Green ground at bottom
    bg.fillStyle(0x44aa44, 1);
    bg.fillRect(0, height - 60, width, 60);

    // Clubhouse at bottom
    const clubhouseX = width / 2;
    const clubhouseY = height - 80;
    this.add.rectangle(clubhouseX, clubhouseY, 80, 50, 0x8B4513);
    this.add.triangle(clubhouseX, clubhouseY - 40, 0, 20, 50, -15, -50, -15, 0xcc3333);
    this.add.text(clubhouseX, clubhouseY, 'Clubhouse', {
      fontFamily: '"Press Start 2P"', fontSize: '6px', color: '#FFD700',
    }).setOrigin(0.5);

    // Player + parachute descending
    this.player = this.add.sprite(width / 2, -50, 'player');
    this.parachute = this.add.sprite(width / 2, -80, 'parachute').setScale(1.5);

    // Prize box floating alongside
    this.prizeBox = this.add.sprite(width / 2 + 40, -40, 'prize-box');

    // Gentle swaying during descent
    this.tweens.add({
      targets: [this.player, this.parachute, this.prizeBox],
      x: '+=15',
      yoyo: true,
      repeat: -1,
      duration: 1500,
      ease: 'Sine.easeInOut',
    });

    // Descent animation
    const descentDuration = 4000;
    const landY = height - 110;

    this.tweens.add({
      targets: this.player,
      y: landY,
      duration: descentDuration,
      ease: 'Sine.easeOut',
    });

    this.tweens.add({
      targets: this.parachute,
      y: landY - 35,
      duration: descentDuration,
      ease: 'Sine.easeOut',
    });

    this.tweens.add({
      targets: this.prizeBox,
      y: landY + 5,
      duration: descentDuration,
      ease: 'Sine.easeOut',
      onComplete: () => this.onLanding(),
    });

    // Title
    this.add.text(width / 2, 20, 'Parachute Descent!', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#FFD700',
      stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5);
  }

  private onLanding(): void {
    const { width, height } = this.cameras.main;

    // Parachute folds away
    this.tweens.add({
      targets: this.parachute,
      scaleX: 0,
      scaleY: 0,
      alpha: 0,
      duration: 500,
    });

    // Prize box floats into clubhouse
    this.tweens.add({
      targets: this.prizeBox,
      x: width / 2,
      y: height - 80,
      alpha: 0,
      duration: 800,
      delay: 500,
      ease: 'Power2',
    });

    // Message
    const msg = this.add.text(width / 2, height / 2, 'Safe landing!', {
      fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#ffffff',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: msg,
      alpha: 1,
      delay: 800,
      duration: 300,
    });

    // Continue to Clubhouse
    const continueAction = () => this.scene.start('ClubhouseScene');

    const continueBtn = this.add.text(width / 2, height / 2 + 40, 'Enter Clubhouse \u2192', {
      fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#000',
      backgroundColor: '#FFD700', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setAlpha(0);

    const keyHint = this.add.text(width / 2, height / 2 + 62, '[Enter]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#aaaaaa',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: [continueBtn, keyHint],
      alpha: 1,
      delay: 1500,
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
