import Phaser from 'phaser';
import { BaseScene } from './BaseScene';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TimeIglooInitData {
  roomType: string;
  rank: number;
  tier: number;
  onComplete: (correct: boolean) => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const W = 800;
const H = 600;
const CLOCK_RADIUS = 120;
const CLOCK_CX = 540;
const CLOCK_CY = 280;
const HOUR_HAND_LEN = 60;
const MINUTE_HAND_LEN = 95;
const HOUR_HAND_WIDTH = 6;
const MINUTE_HAND_WIDTH = 3;

const BG_COLOR = 0x1a3a5c;
const IGLOO_COLOR = 0xd0e8f8;
const CLOCK_FACE_COLOR = 0xffffff;
const CLOCK_BORDER_COLOR = 0x333333;
const HOUR_HAND_COLOR = 0x222222;
const MINUTE_HAND_COLOR = 0x4444cc;
const DIGITAL_BG_COLOR = 0x112233;
const WIZARD_COLOR = 0x7744aa;
const WIZARD_HAT_COLOR = 0x5522aa;

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

export class TimeIglooScene extends BaseScene {
  private initData!: TimeIglooInitData;

  // Target time
  private targetHour = 0;
  private targetMinute = 0;

  // Player-set time via analog clock
  private playerHour = 12;
  private playerMinute = 0;

  // Graphics & objects
  private clockGraphics!: Phaser.GameObjects.Graphics;
  private hourHand!: Phaser.GameObjects.Graphics;
  private minuteHand!: Phaser.GameObjects.Graphics;
  private hourZone!: Phaser.GameObjects.Zone;
  private minuteZone!: Phaser.GameObjects.Zone;
  private digitalText!: Phaser.GameObjects.Text;
  private wizardBody!: Phaser.GameObjects.Graphics;
  private wizardReaction!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;

  private isDraggingHour = false;
  private isDraggingMinute = false;
  private completed = false;

  // Keyboard clock controls
  private selectedHand: 'hour' | 'minute' = 'hour';
  private handIndicator!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'TimeIglooScene' });
  }

  // ------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------

  init(data: TimeIglooInitData): void {
    this.initData = data;
    this.completed = false;
    this.playerHour = 12;
    this.playerMinute = 0;
    this.generateTargetTime();
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // -- Background --
    this.drawBackground(width, height);

    // -- Wizard NPC (left side) --
    this.drawWizard();

    // -- Instruction --
    this.instructionText = this.add.text(width / 2, 30, 'Set the clock to match the time!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);

    // -- Digital clock (left panel) --
    this.drawDigitalClock();

    // -- Analog clock (right side) --
    this.drawAnalogClock();
    this.drawHands();

    // -- Drag handling via scene pointer events --
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);

    // -- Keyboard controls for clock hands --
    this.input.keyboard!.on('keydown', this.onClockKeyDown, this);

    // Hand selection indicator
    this.handIndicator = this.add.text(CLOCK_CX, CLOCK_CY + CLOCK_RADIUS + 45,
      'Adjusting: Hour  (Tab to switch)', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#88ccff',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);

    // -- Check button --
    this.createButton(width / 2 + 60, H - 55, 'Check', '#44bb44', () => this.checkAnswer(), '[Enter]');

    // -- Back button --
    this.createButton(80, H - 55, 'Back', '#aa4444', () => this.exitScene(false), '[Esc]');

    // -- Feedback text (hidden initially) --
    this.feedbackText = this.add.text(width / 2, H - 110, '', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    // -- Wizard reaction text --
    this.wizardReaction = this.add.text(130, 180, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '28px',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(20).setAlpha(0);
  }

  // ------------------------------------------------------------------
  // Target time generation
  // ------------------------------------------------------------------

  private generateTargetTime(): void {
    const tier = this.initData.tier;
    this.targetHour = Phaser.Math.Between(1, 12);

    if (tier <= 1) {
      // Hours only (e.g. 3:00)
      this.targetMinute = 0;
    } else if (tier === 2) {
      // Half hours (e.g. 7:30)
      this.targetMinute = Phaser.Math.RND.pick([0, 30]);
    } else if (tier === 3) {
      // Quarter hours (e.g. 2:15)
      this.targetMinute = Phaser.Math.RND.pick([0, 15, 30, 45]);
    } else if (tier === 4) {
      // Five-minute increments (e.g. 9:35)
      this.targetMinute = Phaser.Math.Between(0, 11) * 5;
    } else {
      // Any minute (e.g. 11:47)
      this.targetMinute = Phaser.Math.Between(0, 59);
    }
  }

  // ------------------------------------------------------------------
  // Drawing helpers
  // ------------------------------------------------------------------

  private drawBackground(w: number, h: number): void {
    const bg = this.add.graphics();
    bg.fillStyle(BG_COLOR, 1);
    bg.fillRect(0, 0, w, h);

    // Igloo dome
    bg.fillStyle(IGLOO_COLOR, 0.6);
    bg.fillEllipse(w / 2, h + 40, w * 1.1, h * 0.9);

    // Snow ground
    bg.fillStyle(0xeeeeff, 0.4);
    bg.fillRect(0, h - 80, w, 80);

    // Snowflakes decoration
    const snowGfx = this.add.graphics();
    snowGfx.fillStyle(0xffffff, 0.3);
    for (let i = 0; i < 30; i++) {
      snowGfx.fillCircle(
        Phaser.Math.Between(0, w),
        Phaser.Math.Between(0, h - 80),
        Phaser.Math.Between(1, 3),
      );
    }
  }

  private drawWizard(): void {
    this.wizardBody = this.add.graphics();
    const wx = 130;
    const wy = 350;

    // Robe
    this.wizardBody.fillStyle(WIZARD_COLOR, 1);
    this.wizardBody.fillRoundedRect(wx - 25, wy - 30, 50, 80, 8);

    // Hat
    this.wizardBody.fillStyle(WIZARD_HAT_COLOR, 1);
    this.wizardBody.fillTriangle(wx - 20, wy - 30, wx + 20, wy - 30, wx, wy - 80);

    // Face
    this.wizardBody.fillStyle(0xffddbb, 1);
    this.wizardBody.fillCircle(wx, wy - 40, 16);

    // Eyes
    this.wizardBody.fillStyle(0x222222, 1);
    this.wizardBody.fillCircle(wx - 5, wy - 43, 2);
    this.wizardBody.fillCircle(wx + 5, wy - 43, 2);

    // Beard
    this.wizardBody.fillStyle(0xcccccc, 1);
    this.wizardBody.fillTriangle(wx - 10, wy - 32, wx + 10, wy - 32, wx, wy - 10);

    // Star on hat
    this.add.text(wx, wy - 60, '*', {
      fontSize: '14px',
      color: '#FFD700',
    }).setOrigin(0.5);

    // Label
    this.add.text(wx, wy + 65, 'Wizard Chrono', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#ccbbff',
    }).setOrigin(0.5);
  }

  private drawDigitalClock(): void {
    // Digital display background
    const dgx = 130;
    const dgy = 210;
    const gfx = this.add.graphics();
    gfx.fillStyle(DIGITAL_BG_COLOR, 0.9);
    gfx.fillRoundedRect(dgx - 75, dgy - 30, 150, 55, 8);
    gfx.lineStyle(2, 0x44aaff, 0.7);
    gfx.strokeRoundedRect(dgx - 75, dgy - 30, 150, 55, 8);

    const timeStr = this.formatTime(this.targetHour, this.targetMinute);
    this.digitalText = this.add.text(dgx, dgy, timeStr, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '22px',
      color: '#44ffaa',
    }).setOrigin(0.5).setDepth(5);

    this.add.text(dgx, dgy - 40, 'TARGET TIME', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#88ccff',
    }).setOrigin(0.5);
  }

  private drawAnalogClock(): void {
    this.clockGraphics = this.add.graphics();
    const g = this.clockGraphics;

    // Clock border
    g.lineStyle(4, CLOCK_BORDER_COLOR, 1);
    g.fillStyle(CLOCK_FACE_COLOR, 1);
    g.fillCircle(CLOCK_CX, CLOCK_CY, CLOCK_RADIUS);
    g.strokeCircle(CLOCK_CX, CLOCK_CY, CLOCK_RADIUS);

    // Hour numbers
    for (let i = 1; i <= 12; i++) {
      const angle = Phaser.Math.DegToRad((i * 30) - 90);
      const nx = CLOCK_CX + Math.cos(angle) * (CLOCK_RADIUS - 20);
      const ny = CLOCK_CY + Math.sin(angle) * (CLOCK_RADIUS - 20);
      this.add.text(nx, ny, String(i), {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#333333',
      }).setOrigin(0.5);
    }

    // Tick marks
    for (let i = 0; i < 60; i++) {
      const angle = Phaser.Math.DegToRad((i * 6) - 90);
      const isHour = i % 5 === 0;
      const innerR = CLOCK_RADIUS - (isHour ? 12 : 7);
      const outerR = CLOCK_RADIUS - 3;
      g.lineStyle(isHour ? 2 : 1, 0x666666, 1);
      g.beginPath();
      g.moveTo(
        CLOCK_CX + Math.cos(angle) * innerR,
        CLOCK_CY + Math.sin(angle) * innerR,
      );
      g.lineTo(
        CLOCK_CX + Math.cos(angle) * outerR,
        CLOCK_CY + Math.sin(angle) * outerR,
      );
      g.strokePath();
    }

    // Center dot
    g.fillStyle(0x333333, 1);
    g.fillCircle(CLOCK_CX, CLOCK_CY, 5);

    // Label
    this.add.text(CLOCK_CX, CLOCK_CY + CLOCK_RADIUS + 25, 'Drag hands or use Arrow keys', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5);
  }

  private drawHands(): void {
    this.hourHand = this.add.graphics().setDepth(6);
    this.minuteHand = this.add.graphics().setDepth(7);

    // Create invisible zones for drag detection near the tips
    this.hourZone = this.add.zone(0, 0, 30, 30).setDepth(8).setInteractive({ useHandCursor: true });
    this.minuteZone = this.add.zone(0, 0, 26, 26).setDepth(9).setInteractive({ useHandCursor: true });

    this.redrawHands();
  }

  private redrawHands(): void {
    // --- Hour hand ---
    const hourAngle = this.getHourAngle(this.playerHour, this.playerMinute);
    const hx = CLOCK_CX + Math.cos(hourAngle) * HOUR_HAND_LEN;
    const hy = CLOCK_CY + Math.sin(hourAngle) * HOUR_HAND_LEN;

    this.hourHand.clear();
    this.hourHand.lineStyle(HOUR_HAND_WIDTH, HOUR_HAND_COLOR, 1);
    this.hourHand.beginPath();
    this.hourHand.moveTo(CLOCK_CX, CLOCK_CY);
    this.hourHand.lineTo(hx, hy);
    this.hourHand.strokePath();
    // Tip circle
    this.hourHand.fillStyle(HOUR_HAND_COLOR, 1);
    this.hourHand.fillCircle(hx, hy, 5);

    this.hourZone.setPosition(hx, hy);

    // --- Minute hand ---
    const minAngle = this.getMinuteAngle(this.playerMinute);
    const mx = CLOCK_CX + Math.cos(minAngle) * MINUTE_HAND_LEN;
    const my = CLOCK_CY + Math.sin(minAngle) * MINUTE_HAND_LEN;

    this.minuteHand.clear();
    this.minuteHand.lineStyle(MINUTE_HAND_WIDTH, MINUTE_HAND_COLOR, 1);
    this.minuteHand.beginPath();
    this.minuteHand.moveTo(CLOCK_CX, CLOCK_CY);
    this.minuteHand.lineTo(mx, my);
    this.minuteHand.strokePath();
    // Tip circle
    this.minuteHand.fillStyle(MINUTE_HAND_COLOR, 1);
    this.minuteHand.fillCircle(mx, my, 4);

    this.minuteZone.setPosition(mx, my);

    // Center dot on top
    this.clockGraphics.fillStyle(0x333333, 1);
    this.clockGraphics.fillCircle(CLOCK_CX, CLOCK_CY, 5);
  }

  // ------------------------------------------------------------------
  // Angle calculations
  // ------------------------------------------------------------------

  private getHourAngle(h: number, m: number): number {
    const hour12 = h % 12;
    const degrees = (hour12 * 30) + (m * 0.5) - 90;
    return Phaser.Math.DegToRad(degrees);
  }

  private getMinuteAngle(m: number): number {
    const degrees = (m * 6) - 90;
    return Phaser.Math.DegToRad(degrees);
  }

  // ------------------------------------------------------------------
  // Keyboard clock controls
  // ------------------------------------------------------------------

  private onClockKeyDown(event: KeyboardEvent): void {
    if (this.completed) return;

    switch (event.key) {
      case 'Tab':
        event.preventDefault();
        this.selectedHand = this.selectedHand === 'hour' ? 'minute' : 'hour';
        this.updateHandIndicator();
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.adjustSelectedHand(1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.adjustSelectedHand(-1);
        break;
      case 'Enter':
        event.preventDefault();
        this.checkAnswer();
        break;
      case 'Escape':
        event.preventDefault();
        this.exitScene(false);
        break;
    }
  }

  private adjustSelectedHand(direction: number): void {
    if (this.selectedHand === 'hour') {
      this.playerHour += direction;
      if (this.playerHour > 12) this.playerHour = 1;
      if (this.playerHour < 1) this.playerHour = 12;
    } else {
      const tier = this.initData.tier;
      const step = tier <= 1 ? 0 : tier === 2 ? 30 : tier === 3 ? 15 : tier === 4 ? 5 : 1;
      if (step === 0) return; // tier 1: minutes locked to 0
      this.playerMinute += direction * step;
      if (this.playerMinute >= 60) this.playerMinute -= 60;
      if (this.playerMinute < 0) this.playerMinute += 60;
    }
    this.redrawHands();
  }

  private updateHandIndicator(): void {
    const label = this.selectedHand === 'hour' ? 'Hour' : 'Minute';
    this.handIndicator.setText(`Adjusting: ${label}  (Tab to switch)`);
  }

  // ------------------------------------------------------------------
  // Pointer / drag handling
  // ------------------------------------------------------------------

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.completed) return;

    const dx = pointer.x - CLOCK_CX;
    const dy = pointer.y - CLOCK_CY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Only respond if clicking inside the clock area
    if (dist > CLOCK_RADIUS + 10) return;

    // Check proximity to hour hand tip
    const hourAngle = this.getHourAngle(this.playerHour, this.playerMinute);
    const hx = CLOCK_CX + Math.cos(hourAngle) * HOUR_HAND_LEN;
    const hy = CLOCK_CY + Math.sin(hourAngle) * HOUR_HAND_LEN;
    const hDist = Phaser.Math.Distance.Between(pointer.x, pointer.y, hx, hy);

    // Check proximity to minute hand tip
    const minAngle = this.getMinuteAngle(this.playerMinute);
    const mx = CLOCK_CX + Math.cos(minAngle) * MINUTE_HAND_LEN;
    const my = CLOCK_CY + Math.sin(minAngle) * MINUTE_HAND_LEN;
    const mDist = Phaser.Math.Distance.Between(pointer.x, pointer.y, mx, my);

    // Prefer whichever hand tip is closer if both are near
    if (mDist < 30 && mDist <= hDist) {
      this.isDraggingMinute = true;
    } else if (hDist < 30) {
      this.isDraggingHour = true;
    } else if (mDist < 50) {
      this.isDraggingMinute = true;
    } else if (dist < CLOCK_RADIUS) {
      // If clicking roughly in the outer ring, default to minute hand
      this.isDraggingMinute = true;
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.completed) return;
    if (!this.isDraggingHour && !this.isDraggingMinute) return;

    const angle = Phaser.Math.Angle.Between(CLOCK_CX, CLOCK_CY, pointer.x, pointer.y);
    const degrees = Phaser.Math.RadToDeg(angle) + 90; // offset so 12 o'clock = 0
    const normDeg = ((degrees % 360) + 360) % 360;

    if (this.isDraggingHour) {
      // Snap to nearest hour
      const tier = this.initData.tier;
      const hourVal = Math.round(normDeg / 30) % 12;
      this.playerHour = hourVal === 0 ? 12 : hourVal;
    } else if (this.isDraggingMinute) {
      const tier = this.initData.tier;
      let minuteVal: number;

      if (tier <= 1) {
        // Snap to :00 only
        minuteVal = 0;
      } else if (tier === 2) {
        // Snap to nearest 30
        minuteVal = Math.round(normDeg / 180) * 30;
        if (minuteVal >= 60) minuteVal = 0;
      } else if (tier === 3) {
        // Snap to nearest 15
        minuteVal = Math.round(normDeg / 90) * 15;
        if (minuteVal >= 60) minuteVal = 0;
      } else if (tier === 4) {
        // Snap to nearest 5
        minuteVal = Math.round(normDeg / 30) * 5;
        if (minuteVal >= 60) minuteVal = 0;
      } else {
        // Any minute
        minuteVal = Math.round(normDeg / 6) % 60;
      }

      this.playerMinute = minuteVal;
    }

    this.redrawHands();
  }

  private onPointerUp(): void {
    this.isDraggingHour = false;
    this.isDraggingMinute = false;
  }

  // ------------------------------------------------------------------
  // Answer checking
  // ------------------------------------------------------------------

  private checkAnswer(): void {
    if (this.completed) return;

    const hourCorrect = (this.playerHour % 12) === (this.targetHour % 12);
    const minuteCorrect = this.playerMinute === this.targetMinute;
    const correct = hourCorrect && minuteCorrect;

    if (correct) {
      this.completed = true;
      this.showFeedback('Correct! +1 tool', '#44ff44');
      this.showWizardReaction(true);
      this.playCorrectAnimation();
      this.addManagedTimer({
        delay: 1800,
        callback: () => this.exitScene(true),
      });
    } else {
      this.showFeedback('Try again! Look carefully at both hands.', '#ff6644');
      this.showWizardReaction(false);
    }
  }

  // ------------------------------------------------------------------
  // Feedback & animations
  // ------------------------------------------------------------------

  private showFeedback(msg: string, color: string): void {
    this.feedbackText.setText(msg).setColor(color).setAlpha(1);
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 0,
      delay: 2200,
      duration: 500,
    });
  }

  private showWizardReaction(correct: boolean): void {
    this.wizardReaction.setText(correct ? '\u{1F44D}' : '\u{1F914}').setAlpha(1);
    if (!correct) {
      // Head shake
      this.tweens.add({
        targets: this.wizardReaction,
        x: this.wizardReaction.x - 8,
        duration: 60,
        yoyo: true,
        repeat: 5,
        onComplete: () => {
          this.tweens.add({ targets: this.wizardReaction, alpha: 0, delay: 800, duration: 400 });
        },
      });
    } else {
      this.tweens.add({
        targets: this.wizardReaction,
        y: this.wizardReaction.y - 20,
        duration: 300,
        yoyo: true,
        onComplete: () => {
          this.tweens.add({ targets: this.wizardReaction, alpha: 0, delay: 1000, duration: 400 });
        },
      });
    }
  }

  private playCorrectAnimation(): void {
    // Sparkle particles around the clock
    for (let i = 0; i < 20; i++) {
      const angle = Phaser.Math.DegToRad(Phaser.Math.Between(0, 360));
      const dist = Phaser.Math.Between(20, CLOCK_RADIUS + 30);
      const sx = CLOCK_CX + Math.cos(angle) * dist;
      const sy = CLOCK_CY + Math.sin(angle) * dist;

      const sparkle = this.add.text(sx, sy, '*', {
        fontSize: `${Phaser.Math.Between(14, 24)}px`,
        color: Phaser.Math.RND.pick(['#FFD700', '#ffffff', '#44ffaa', '#ffaa44']),
      }).setOrigin(0.5).setDepth(30);

      this.tweens.add({
        targets: sparkle,
        y: sy - Phaser.Math.Between(20, 60),
        alpha: 0,
        scale: 0.3,
        duration: Phaser.Math.Between(600, 1200),
        delay: Phaser.Math.Between(0, 400),
        onComplete: () => sparkle.destroy(),
      });
    }

    // Flash the clock face
    const flash = this.add.graphics().setDepth(5);
    flash.fillStyle(0xffd700, 0.3);
    flash.fillCircle(CLOCK_CX, CLOCK_CY, CLOCK_RADIUS);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 800,
      onComplete: () => flash.destroy(),
    });
  }

  // ------------------------------------------------------------------
  // UI helpers
  // ------------------------------------------------------------------

  private createButton(x: number, y: number, label: string, bgColor: string, callback: () => void, keyHint?: string): void {
    const bg = this.add.graphics().setDepth(10);
    const w = 110;
    const h = 36;
    bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 1);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    bg.lineStyle(2, 0xffffff, 0.5);
    bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);

    const text = this.add.text(x, y, label, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(11);

    const zone = this.add.zone(x, y, w, h).setDepth(12).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    zone.on('pointerover', () => text.setColor('#FFD700'));
    zone.on('pointerout', () => text.setColor('#ffffff'));

    if (keyHint) {
      this.add.text(x, y + h / 2 + 8, keyHint, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#aaaaaa',
      }).setOrigin(0.5).setDepth(10);
    }
  }

  private formatTime(h: number, m: number): string {
    const hStr = String(h);
    const mStr = String(m).padStart(2, '0');
    return `${hStr}:${mStr}`;
  }

  // ------------------------------------------------------------------
  // Exit
  // ------------------------------------------------------------------

  private exitScene(correct: boolean): void {
    this.initData.onComplete(correct);
    this.scene.stop();
  }

  shutdown(): void {
    this.input.off('pointerdown', this.onPointerDown, this);
    this.input.off('pointermove', this.onPointerMove, this);
    this.input.off('pointerup', this.onPointerUp, this);
    this.input.keyboard?.off('keydown', this.onClockKeyDown, this);
    super.shutdown();
  }
}
