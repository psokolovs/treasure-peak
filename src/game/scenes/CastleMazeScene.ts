import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { CastleManager, MazeLayout } from '../systems/CastleManager';

interface CastleMazeData {
  rank: number;
  treasures: string[];
}

export class CastleMazeScene extends BaseScene {
  private castleManager!: CastleManager;
  private sceneData!: CastleMazeData;
  private layout!: MazeLayout;
  private player!: Phaser.Physics.Arcade.Sprite;
  private villain!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private ladders!: Phaser.Physics.Arcade.StaticGroup;
  private exitZone!: Phaser.GameObjects.Zone;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private onLadder = false;
  private villainPatrolIndex = 0;
  private villainDirection = 1;
  private platformCollider!: Phaser.Physics.Arcade.Collider;
  private wKey!: Phaser.Input.Keyboard.Key;
  private aKey!: Phaser.Input.Keyboard.Key;
  private sKey!: Phaser.Input.Keyboard.Key;
  private dKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'CastleMazeScene' });
  }

  init(data: CastleMazeData): void {
    this.sceneData = data;
    this.castleManager = new CastleManager();
    this.castleManager.setRank(data.rank);
    this.layout = this.castleManager.generateMazeLayout();
  }

  create(): void {
    const { width: lw, height: lh } = this.layout;
    const { width: cw, height: ch } = this.cameras.main;

    // Scale to fit viewport
    const scaleX = cw / lw;
    const scaleY = ch / lh;
    const scale = Math.min(scaleX, scaleY, 1);

    const offsetX = (cw - lw * scale) / 2;
    const offsetY = (ch - lh * scale) / 2;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x2a1a3a, 1);
    bg.fillRect(0, 0, cw, ch);

    // Title
    this.add.text(cw / 2, 12, 'Castle Maze', {
      fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#FFD700',
    }).setOrigin(0.5).setDepth(100);

    // Physics
    this.physics.world.setBounds(offsetX, offsetY, lw * scale, lh * scale);
    this.platforms = this.physics.add.staticGroup();
    this.ladders = this.physics.add.staticGroup();

    // Draw platforms
    for (const plat of this.layout.platforms) {
      const px = offsetX + plat.x * scale;
      const py = offsetY + plat.y * scale;
      const pw = plat.width * scale;
      const ph = 10;

      const p = this.add.rectangle(px + pw / 2, py, pw, ph, 0x666688);
      this.physics.add.existing(p, true);
      this.platforms.add(p);
    }

    // Bottom floor
    const floor = this.add.rectangle(cw / 2, offsetY + lh * scale, cw, 12, 0x666688);
    this.physics.add.existing(floor, true);
    this.platforms.add(floor);

    // Draw ladders
    for (const ladder of this.layout.ladders) {
      const lx = offsetX + ladder.x * scale;
      const lyStart = offsetY + ladder.yStart * scale;
      const lyEnd = offsetY + ladder.yEnd * scale;
      const ladderH = lyStart - lyEnd;

      const color = ladder.isCorrectPath ? 0x8B6914 : 0x6B4914;
      const l = this.add.rectangle(lx, lyEnd + ladderH / 2, 16, ladderH, color);

      // Draw rungs
      const rungCount = Math.floor(ladderH / 15);
      for (let r = 0; r < rungCount; r++) {
        this.add.rectangle(lx, lyEnd + (r + 0.5) * (ladderH / rungCount), 20, 2, color - 0x111111);
      }

      // Ladder zone for climbing (wider than visual for easier overlap)
      const zone = this.add.zone(lx, lyEnd + ladderH / 2, 36, ladderH + 20);
      this.physics.add.existing(zone, true);
      this.ladders.add(zone);
    }

    // Player
    const startX = offsetX + this.layout.startPosition.x * scale;
    const startY = offsetY + this.layout.startPosition.y * scale - 24;
    this.player = this.physics.add.sprite(startX, startY, 'player');
    (this.player.body as Phaser.Physics.Arcade.Body).setSize(20, 32);
    this.player.setCollideWorldBounds(true);
    this.platformCollider = this.physics.add.collider(this.player, this.platforms);

    // Exit zone
    const exitX = offsetX + this.layout.exitPosition.x * scale;
    const exitY = offsetY + this.layout.exitPosition.y * scale;
    this.exitZone = this.add.zone(exitX, exitY, 60, 40);
    this.physics.add.existing(this.exitZone, true);

    this.add.text(exitX, exitY - 10, '★ EXIT ★', {
      fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#FFD700',
    }).setOrigin(0.5);

    // Villain
    if (this.layout.villainPatrol.length > 0) {
      const vp = this.layout.villainPatrol[0];
      const vx = offsetX + vp.x * scale;
      const vy = offsetY + vp.y * scale;
      this.villain = this.physics.add.sprite(vx, vy, 'villain').setScale(0.7);
      (this.villain.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.physics.add.overlap(this.player, this.villain, this.onVillainTouch, undefined, this);
    }

    // Exit overlap
    this.physics.add.overlap(this.player, this.exitZone, this.onReachExit, undefined, this);

    // Ladder overlap
    this.physics.add.overlap(this.player, this.ladders, () => {
      this.onLadder = true;
    });

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.aKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.sKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.dKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
  }

  update(): void {
    const speed = 120;
    const climbSpeed = 100;
    this.onLadder = false;

    // Check ladder overlap manually
    this.physics.overlap(this.player, this.ladders, () => {
      this.onLadder = true;
    });

    const left = this.cursors.left.isDown || this.aKey.isDown;
    const right = this.cursors.right.isDown || this.dKey.isDown;
    const up = this.cursors.up.isDown || this.wKey.isDown;
    const down = this.cursors.down.isDown || this.sKey.isDown;

    // Movement
    if (left) {
      this.player.setVelocityX(-speed);
    } else if (right) {
      this.player.setVelocityX(speed);
    } else {
      this.player.setVelocityX(0);
    }

    if (this.onLadder && (up || down)) {
      // Disable platform collision so player can pass through while climbing
      this.platformCollider.active = false;
      (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      if (up) {
        this.player.setVelocityY(-climbSpeed);
      } else {
        this.player.setVelocityY(climbSpeed);
      }
    } else if (this.onLadder) {
      // On ladder but not pressing up/down — hover in place
      // Keep platform collider disabled to avoid getting wedged into platforms
      this.platformCollider.active = false;
      (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.player.setVelocityY(0);
    } else {
      // Not on ladder — normal gravity + platform collision
      this.platformCollider.active = true;
      (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
    }

    // Villain patrol
    this.updateVillain();
  }

  private updateVillain(): void {
    if (!this.villain || this.layout.villainPatrol.length < 2) return;

    const speed = this.castleManager.getVillainSpeed() * 0.5;
    const { width: cw, height: ch } = this.cameras.main;
    const lw = this.layout.width;
    const lh = this.layout.height;
    const scale = Math.min(cw / lw, ch / lh, 1);
    const offsetX = (cw - lw * scale) / 2;
    const offsetY = (ch - lh * scale) / 2;

    const target = this.layout.villainPatrol[this.villainPatrolIndex];
    const tx = offsetX + target.x * scale;
    const ty = offsetY + target.y * scale;

    const dist = Phaser.Math.Distance.Between(this.villain.x, this.villain.y, tx, ty);
    if (dist < 10) {
      this.villainPatrolIndex = (this.villainPatrolIndex + 1) % this.layout.villainPatrol.length;
    } else {
      const angle = Phaser.Math.Angle.Between(this.villain.x, this.villain.y, tx, ty);
      this.villain.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
  }

  private onVillainTouch(): void {
    // Knock player back to start
    const { width: cw, height: ch } = this.cameras.main;
    const lw = this.layout.width;
    const lh = this.layout.height;
    const scale = Math.min(cw / lw, ch / lh, 1);
    const offsetX = (cw - lw * scale) / 2;
    const offsetY = (ch - lh * scale) / 2;

    const startX = offsetX + this.layout.startPosition.x * scale;
    const startY = offsetY + this.layout.startPosition.y * scale - 24;

    this.player.setPosition(startX, startY);
    this.player.setVelocity(0, 0);
    this.player.setTint(0xff8888);
    this.time.delayedCall(500, () => this.player.clearTint());

    const msg = this.add.text(cw / 2, ch / 2, 'Caught! Back to the bottom!', {
      fontFamily: 'Nunito', fontSize: '14px', color: '#ff8844',
      backgroundColor: '#000000aa', padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(100);
    this.tweens.add({ targets: msg, alpha: 0, delay: 1000, duration: 500, onComplete: () => msg.destroy() });
  }

  private onReachExit(): void {
    // Disable further interaction
    this.physics.pause();

    const { width, height } = this.cameras.main;
    this.add.text(width / 2, height / 2, 'You made it!', {
      fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#FFD700',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(100);

    this.time.delayedCall(1500, () => {
      this.scene.start('TreasureRevealScene', {
        treasures: this.sceneData.treasures,
        rank: this.sceneData.rank,
      });
    });
  }
}
