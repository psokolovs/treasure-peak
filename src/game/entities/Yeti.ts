import Phaser from 'phaser';

// ---- Types ------------------------------------------------------------------

export interface YetiConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
}

// ---- Constants --------------------------------------------------------------

const YETI_WIDTH = 56;
const YETI_HEIGHT = 72;

// ---- Yeti Entity ------------------------------------------------------------

export class Yeti extends Phaser.GameObjects.Sprite {
  // Visual sprites (composite parts)
  private bodySprite: Phaser.GameObjects.Sprite;
  private bellySprite: Phaser.GameObjects.Sprite;
  private leftEye: Phaser.GameObjects.Sprite;
  private rightEye: Phaser.GameObjects.Sprite;
  private nose: Phaser.GameObjects.Sprite;
  private leftArm: Phaser.GameObjects.Sprite;
  private rightArm: Phaser.GameObjects.Sprite;

  // Breathing tween reference for cleanup
  private breathingTween?: Phaser.Tweens.Tween;
  private shiftTween?: Phaser.Tweens.Tween;

  // State
  private hasSteppedAside = false;

  constructor(config: YetiConfig) {
    super(config.scene, config.x, config.y, '__DEFAULT');
    this.setVisible(false);

    config.scene.add.existing(this);

    // --- Build Yeti from textured sprites ---

    // Main body
    this.bodySprite = config.scene.add.sprite(config.x, config.y, 'yeti-body');
    this.bodySprite.setDepth(6);

    // Lighter belly
    this.bellySprite = config.scene.add.sprite(config.x, config.y + 8, 'yeti-belly');
    this.bellySprite.setDepth(7);

    // Eyes
    this.leftEye = config.scene.add.sprite(
      config.x - 10,
      config.y - YETI_HEIGHT / 4,
      'yeti-eye',
    );
    this.leftEye.setDepth(7);

    this.rightEye = config.scene.add.sprite(
      config.x + 10,
      config.y - YETI_HEIGHT / 4,
      'yeti-eye',
    );
    this.rightEye.setDepth(7);

    // Nose (the honk target!)
    this.nose = config.scene.add.sprite(
      config.x,
      config.y - YETI_HEIGHT / 4 + 12,
      'yeti-nose',
    );
    this.nose.setDepth(8);

    // Arms
    this.leftArm = config.scene.add.sprite(
      config.x - YETI_WIDTH / 2 - 8,
      config.y + 4,
      'yeti-arm',
    );
    this.leftArm.setDepth(5);

    this.rightArm = config.scene.add.sprite(
      config.x + YETI_WIDTH / 2 + 8,
      config.y + 4,
      'yeti-arm',
    );
    this.rightArm.setFlipX(true);
    this.rightArm.setDepth(5);

    // Start idle animation
    this.startIdleAnimation();
  }

  // ---------- Phaser lifecycle -----------------------------------------------

  destroy(fromScene?: boolean): void {
    this.breathingTween?.destroy();
    this.shiftTween?.destroy();
    this.bodySprite?.destroy();
    this.bellySprite?.destroy();
    this.leftEye?.destroy();
    this.rightEye?.destroy();
    this.nose?.destroy();
    this.leftArm?.destroy();
    this.rightArm?.destroy();
    super.destroy(fromScene);
  }

  // ---------- Public API -----------------------------------------------------

  /**
   * Play the nose honk animation. Called when the player gives the correct
   * answer to the Yeti's math problem.
   */
  honkNose(): void {
    // Nose squash-and-stretch
    this.scene.tweens.add({
      targets: this.nose,
      scaleX: 1.5,
      scaleY: 0.6,
      duration: 100,
      yoyo: true,
      repeat: 2,
      ease: 'Bounce.easeOut',
    });

    // Yeti body jiggles
    this.scene.tweens.add({
      targets: [this.bodySprite, this.bellySprite],
      scaleX: { from: 1, to: 1.05 },
      scaleY: { from: 1, to: 0.97 },
      duration: 120,
      yoyo: true,
      repeat: 2,
    });

    // Eyes blink in delight
    this.scene.tweens.add({
      targets: [this.leftEye, this.rightEye],
      scaleY: 0.1,
      duration: 100,
      yoyo: true,
      repeat: 1,
      delay: 150,
    });
  }

  /**
   * Play the step-aside animation to reveal the castle door behind the Yeti.
   * Returns a promise-like callback for chaining.
   */
  stepAside(onComplete?: () => void): void {
    if (this.hasSteppedAside) {
      onComplete?.();
      return;
    }

    this.hasSteppedAside = true;

    // Stop idle animation
    this.breathingTween?.destroy();
    this.shiftTween?.destroy();

    const allParts = [
      this.bodySprite,
      this.bellySprite,
      this.leftEye,
      this.rightEye,
      this.nose,
      this.leftArm,
      this.rightArm,
    ];

    // Step to the right with a little bounce
    const offsetX = YETI_WIDTH + 40;

    // Wave arms first
    this.scene.tweens.add({
      targets: this.leftArm,
      angle: -30,
      duration: 300,
      yoyo: true,
    });
    this.scene.tweens.add({
      targets: this.rightArm,
      angle: 30,
      duration: 300,
      yoyo: true,
    });

    // Move all parts to the side
    allParts.forEach((part, index) => {
      this.scene.tweens.add({
        targets: part,
        x: part.x + offsetX,
        duration: 600,
        delay: 400, // after arm wave
        ease: 'Back.easeInOut',
        onComplete: index === 0 ? () => {
          // Start a gentle idle in new position
          this.startIdleAnimation();
          onComplete?.();
        } : undefined,
      });
    });

    // Also move the Sprite itself (for any collision checks)
    this.scene.tweens.add({
      targets: this,
      x: this.x + offsetX,
      duration: 600,
      delay: 400,
      ease: 'Back.easeInOut',
    });
  }

  /**
   * Whether the Yeti has already stepped aside.
   */
  isSteppedAside(): boolean {
    return this.hasSteppedAside;
  }

  // ---------- Private: idle animation ----------------------------------------

  private startIdleAnimation(): void {
    // Breathing: subtle scale pulse on body
    this.breathingTween = this.scene.tweens.add({
      targets: [this.bodySprite, this.bellySprite],
      scaleY: { from: 1, to: 1.02 },
      scaleX: { from: 1, to: 0.99 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Weight shifting: subtle horizontal sway
    this.shiftTween = this.scene.tweens.add({
      targets: [
        this.bodySprite,
        this.bellySprite,
        this.leftEye,
        this.rightEye,
        this.nose,
      ],
      x: '+=2',
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Arms subtle sway (opposite direction)
    this.scene.tweens.add({
      targets: [this.leftArm, this.rightArm],
      angle: { from: -2, to: 2 },
      duration: 2500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Occasional eye blink
    this.scene.time.addEvent({
      delay: 3000 + Math.random() * 2000,
      loop: true,
      callback: () => {
        this.scene.tweens.add({
          targets: [this.leftEye, this.rightEye],
          scaleY: 0.1,
          duration: 80,
          yoyo: true,
        });
      },
    });
  }
}
