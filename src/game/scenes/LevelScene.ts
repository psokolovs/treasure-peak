import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { ElfSpawner, FriendlyElfType } from '../systems/ElfSpawner';
import { EnemyManager } from '../systems/EnemyManager';
import { ResourceManager, SnowballPileState } from '../systems/ResourceManager';
import { ProgressionManager } from '../systems/ProgressionManager';
import { RoomManager } from '../systems/RoomManager';
import { ShopManager } from '../systems/ShopManager';
import { ProblemEngine } from '../systems/ProblemEngine';
import { ALL_TEMPLATES } from '@/data/problems';
import { EventBus, GameEvents } from '../systems/EventBus';
import { SnowballPile } from '../entities/SnowballPile';
import { useGameStore } from '../../store/gameStore';
import { RANKS, nextRank } from '@/data/rank-config';

const LEVEL_WIDTH = 2400;
const LEVEL_HEIGHT = 600;
const GROUND_Y = 540;
const GRAVITY = 800;

interface LevelConfig {
  level: number;
  name: string;
  bgColor: number;
  groundColor: number;
  groundTexture: string;
  platformTexture: string;
  roomType: string;
  toolType: string;
  snowFrequency: number; // ms between snowflake spawns
}

const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, name: 'Foothill Forest', bgColor: 0x1a2a4a, groundColor: 0xeeeeff, groundTexture: 'ground-l1', platformTexture: 'platform-l1', roomType: 'timeIgloo', toolType: 'iceAxes', snowFrequency: 300 },
  { level: 2, name: 'Crystal Cliffs', bgColor: 0x2a1a4a, groundColor: 0xddddee, groundTexture: 'ground-l2', platformTexture: 'platform-l2', roomType: 'goldRoom', toolType: 'springboardParts', snowFrequency: 200 },
  { level: 3, name: 'Snow Summit', bgColor: 0x0a1a3a, groundColor: 0xffffff, groundTexture: 'ground-l3', platformTexture: 'platform-l3', roomType: 'crystalCave', toolType: 'ladders', snowFrequency: 100 },
];

export class LevelScene extends BaseScene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private enterKey!: Phaser.Input.Keyboard.Key;
  private escKey!: Phaser.Input.Keyboard.Key;

  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private elves!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private nets!: Phaser.Physics.Arcade.Group;
  private snowballPiles!: Phaser.GameObjects.Group;
  private coins!: Phaser.Physics.Arcade.Group;
  private doors!: Phaser.GameObjects.Group;

  private level = 1;
  private config!: LevelConfig;
  private isSpeedSkating = false;
  private facingRight = true;
  private canThrowNet = true;
  private netCooldown = 300;

  // HUD
  private coinText!: Phaser.GameObjects.Text;
  private netText!: Phaser.GameObjects.Text;
  private toolText!: Phaser.GameObjects.Text;
  private snowballText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;

  // Snowball interaction state
  private nearPile: SnowballPile | null = null;

  // Systems
  private resourceManager!: ResourceManager;
  private progressionManager!: ProgressionManager;
  private elfSpawner!: ElfSpawner;
  private enemyManager!: EnemyManager;
  private roomManager!: RoomManager;
  private shopManager!: ShopManager;
  private problemEngine!: ProblemEngine;
  private eventBus!: EventBus;

  // Pile data
  private pileStates: SnowballPileState[] = [];

  constructor() {
    super({ key: 'LevelScene' });
  }

  init(data: { level?: number }): void {
    this.level = data.level ?? 1;
    this.config = LEVEL_CONFIGS[this.level - 1] ?? LEVEL_CONFIGS[0];

    this.eventBus = EventBus.getInstance();
    this.resourceManager = new ResourceManager(this.eventBus);
    this.progressionManager = new ProgressionManager(this.eventBus);
    this.elfSpawner = new ElfSpawner();
    this.enemyManager = new EnemyManager();
    this.roomManager = new RoomManager();
    this.shopManager = new ShopManager();
    this.problemEngine = new ProblemEngine([...ALL_TEMPLATES]);

    // Hydrate from Zustand store
    const storeState = useGameStore.getState();
    this.progressionManager.deserialize({
      totalTreasuresDeposited: storeState.progression.totalTreasuresDeposited,
      treasuresThisAscent: storeState.progression.treasuresThisAscent,
      currentRank: storeState.progression.starRank,
    });
    this.resourceManager.deserialize({
      coins: storeState.resources.coins,
      nets: storeState.resources.nets,
      climbingTools: storeState.resources.climbingTools,
      snowballPiles: storeState.resources.snowballPiles,
    });

    const rank = this.progressionManager.getCurrentRank();
    this.elfSpawner.setRank(rank);
    this.enemyManager.setRank(rank);
    this.roomManager.setRank(rank);
    this.shopManager.setRank(rank);
    this.elfSpawner.setLevelDimensions(LEVEL_WIDTH, LEVEL_HEIGHT);
    this.enemyManager.setLevelDimensions(LEVEL_WIDTH, LEVEL_HEIGHT);
  }

  create(): void {
    // World bounds
    this.physics.world.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT);

    // Sky background
    this.createSkyBackground();

    // Mountains in background (parallax decorative)
    this.createBackgroundMountains();

    // Snowfall weather
    this.createSnowfall();

    // Ground
    this.platforms = this.physics.add.staticGroup();
    for (let x = 0; x < LEVEL_WIDTH; x += 64) {
      this.platforms.create(x + 32, GROUND_Y + 32, this.config.groundTexture).setScale(1).refreshBody();
    }

    // Add some floating platforms
    this.createPlatforms();

    // Player
    this.player = this.physics.add.sprite(100, GROUND_Y - 40, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0.1);
    this.physics.add.collider(this.player, this.platforms);

    // Camera
    this.cameras.main.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey('W'),
      down: this.input.keyboard!.addKey('S'),
      left: this.input.keyboard!.addKey('A'),
      right: this.input.keyboard!.addKey('D'),
    };
    this.spaceKey = this.input.keyboard!.addKey('SPACE');
    this.enterKey = this.input.keyboard!.addKey('ENTER');
    this.escKey = this.input.keyboard!.addKey('ESC');

    // Groups
    this.elves = this.physics.add.group();
    this.enemies = this.physics.add.group();
    this.nets = this.physics.add.group();
    this.coins = this.physics.add.group();
    this.snowballPiles = this.add.group();
    this.doors = this.add.group();

    // Spawn entities
    this.spawnElves();
    this.spawnEnemies();
    this.spawnDoors();
    this.spawnSnowballPiles();
    this.spawnScatteredCoins();

    // Collisions
    this.physics.add.collider(this.elves, this.platforms);
    this.physics.add.overlap(this.nets, this.elves, this.onNetHitElf, undefined, this);
    this.physics.add.overlap(this.nets, this.enemies, this.onNetHitEnemy, undefined, this);
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyHitPlayer, undefined, this);
    this.physics.add.overlap(this.player, this.coins, this.onCollectCoin, undefined, this);

    // HUD (fixed to camera)
    this.createHUD();

    // Level title
    const titleText = this.add.text(LEVEL_WIDTH / 2, 50, this.config.name, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
    this.tweens.add({ targets: titleText, alpha: 0, delay: 2000, duration: 1000, onComplete: () => titleText.destroy() });

    // Key listeners
    this.spaceKey.on('down', () => this.throwNet());
    this.enterKey.on('down', () => this.tryInteract());
    this.escKey.on('down', () => this.scene.launch('PauseScene'));

    // Connect Player E-key interact event to scene interaction handler
    this.events.on('player-interact', () => this.tryInteract());
  }

  update(time: number, delta: number): void {
    this.handleSnowballInteraction();
    this.handleMovement();
    this.updateElves(delta);
    this.updateEnemies(delta);
    this.updateNets();
    this.checkSafetyNet();
  }

  private handleMovement(): void {
    const speed = 200;
    const skateSpeed = 350;
    const jumpVelocity = -400;
    const isDown = this.cursors.down.isDown || this.wasd.down.isDown;
    const isLeft = this.cursors.left.isDown || this.wasd.left.isDown;
    const isRight = this.cursors.right.isDown || this.wasd.right.isDown;
    const isUp = this.cursors.up.isDown || this.wasd.up.isDown;
    const onGround = this.player.body!.blocked.down;

    // When standing still near a pile, Up/Down control snowballs instead of jump/skate
    const pileGated = this.nearPile !== null && !isLeft && !isRight;

    this.isSpeedSkating = !pileGated && isDown && (isLeft || isRight);

    if (isLeft) {
      this.player.setVelocityX(this.isSpeedSkating ? -skateSpeed : -speed);
      this.facingRight = false;
      this.player.setFlipX(true);
    } else if (isRight) {
      this.player.setVelocityX(this.isSpeedSkating ? skateSpeed : speed);
      this.facingRight = true;
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    // Only allow jump when not near a pile (or when moving)
    if (isUp && onGround && !pileGated) {
      this.player.setVelocityY(jumpVelocity);
    }

    // Shrink hitbox when speed skating (dodge snowbullies)
    if (this.isSpeedSkating) {
      (this.player.body as Phaser.Physics.Arcade.Body).setSize(32, 24);
      (this.player.body as Phaser.Physics.Arcade.Body).setOffset(0, 24);
    } else {
      (this.player.body as Phaser.Physics.Arcade.Body).setSize(32, 48);
      (this.player.body as Phaser.Physics.Arcade.Body).setOffset(0, 0);
    }
  }

  private throwNet(): void {
    if (!this.canThrowNet) return;
    if (this.resourceManager.getNets() <= 0) return;

    this.resourceManager.useNet();
    this.updateHUD();
    this.canThrowNet = false;

    const net = this.nets.create(
      this.player.x + (this.facingRight ? 20 : -20),
      this.player.y - 5,
      'net'
    ) as Phaser.Physics.Arcade.Sprite;
    net.setVelocityX(this.facingRight ? 400 : -400);
    (net.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

    // Auto-destroy net after distance
    this.time.delayedCall(600, () => {
      if (net.active) net.destroy();
    });

    this.time.delayedCall(this.netCooldown, () => {
      this.canThrowNet = true;
    });
  }

  private tryInteract(): void {
    // Check doors first
    for (const door of this.doors.getChildren() as Phaser.GameObjects.Sprite[]) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, door.x, door.y);
      if (dist < 50) {
        const doorType = (door as any).doorType as string;
        this.enterDoor(doorType);
        return;
      }
    }

    // Activate nearest snowball pile
    if (this.nearPile && !this.nearPile.getIsActivated()) {
      const result = this.resourceManager.activatePile(this.nearPile.getId());
      if (result === 'success') {
        this.nearPile.activate();
        this.progressionManager.addTreasureThisAscent(this.nearPile.getId());
        useGameStore.getState().addTreasureThisAscent(this.nearPile.getId());
        this.eventBus.emit(GameEvents.TREASURE_COLLECTED, this.nearPile.getId());
        this.showMessage('Treasure found!');
      } else if (result === 'wrong_low') {
        this.nearPile.shakeWrong('Too few!');
        this.resourceManager.spendCoins(1);
      } else if (result === 'wrong_high') {
        this.nearPile.shakeWrong('Too many!');
        this.resourceManager.spendCoins(1);
      } else if (result === 'already_activated') {
        this.showMessage('Already collected!');
      }
      this.updateHUD();
    }
  }

  private handleSnowballInteraction(): void {
    // Find nearest pile within interaction range
    let closest: SnowballPile | null = null;
    let closestDist = Infinity;

    for (const obj of this.snowballPiles.getChildren()) {
      const pile = obj as SnowballPile;
      if (pile.getIsActivated()) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, pile.x, pile.y);
      if (dist < 50 && dist < closestDist) {
        closest = pile;
        closestDist = dist;
      }
    }

    // Update nearPile reference and show/hide prompts
    if (closest !== this.nearPile) {
      if (this.nearPile) this.nearPile.showPrompt(false);
      this.nearPile = closest;
    }
    if (this.nearPile) {
      this.nearPile.showPrompt(true);
    }

    // Handle Up/Down snowball transfer (only when near a pile and standing still)
    if (!this.nearPile) return;
    const isLeft = this.cursors.left.isDown || this.wasd.left.isDown;
    const isRight = this.cursors.right.isDown || this.wasd.right.isDown;
    if (isLeft || isRight) return; // moving — don't transfer

    // Up = pick up from pile
    if (Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.wasd.up)) {
      if (this.resourceManager.pickUpSnowball(this.nearPile.getId())) {
        this.nearPile.removeSnowball();
        this.updateHUD();
      } else {
        this.showMessage('Pile is empty!');
      }
    }

    // Down = place into pile
    if (Phaser.Input.Keyboard.JustDown(this.cursors.down) || Phaser.Input.Keyboard.JustDown(this.wasd.down)) {
      if (this.resourceManager.placeSnowball(this.nearPile.getId())) {
        this.nearPile.addSnowball();
        this.updateHUD();
      } else {
        this.showMessage('No snowballs!');
      }
    }
  }

  private enterDoor(doorType: string): void {
    if (doorType === 'room') {
      const roomType = this.roomManager.getRoomForLevel(this.level);
      this.scene.pause();
      this.scene.launch(this.getRoomSceneKey(roomType), {
        roomType,
        rank: this.progressionManager.getCurrentRank(),
        tier: this.roomManager.getDifficultyTier(roomType),
        onComplete: (correct: boolean) => {
          if (correct) {
            const result = this.roomManager.recordCompletion(roomType);
            if (result.awardedTool) {
              const toolType = this.roomManager.getToolTypeForLevel(this.level) as any;
              this.resourceManager.addClimbingTool(toolType);
              this.showMessage(`Got a ${toolType}! (${this.resourceManager.getClimbingTools()[toolType as keyof typeof this.resourceManager.getClimbingTools]}/4)`);
            }
            if (result.bonusCoins > 0) {
              this.resourceManager.addCoins(result.bonusCoins);
            }
          }
          this.syncToStore();
          this.updateHUD();
          this.eventBus.emit(GameEvents.REQUEST_SAVE);
          this.scene.resume();
        },
      });
    } else if (doorType === 'shop') {
      this.scene.pause();
      this.scene.launch('ShopScene', {
        rank: this.progressionManager.getCurrentRank(),
        coins: this.resourceManager.getCoins(),
        level: this.level,
        onPurchase: (itemId: string, priceCents: number) => {
          const item = this.shopManager.getItem(itemId);
          if (!item) return;

          // Deduct coins (1 game coin = 1 cent)
          if (!this.resourceManager.spendCoins(priceCents)) return;

          // Award the purchased item
          switch (item.category) {
            case 'nets':
              this.resourceManager.addNets(item.quantity);
              break;
            case 'tool': {
              const toolType = this.roomManager.getToolTypeForLevel(this.level) as any;
              this.resourceManager.addClimbingTool(toolType);
              break;
            }
            case 'snowballs':
              this.resourceManager.setCarriedSnowballs(
                this.resourceManager.getCarriedSnowballs() + item.quantity,
              );
              break;
            case 'hint': {
              this.resourceManager.revealHint();
              const target = this.resourceManager.getLevelTargetNumber();
              for (const obj of this.snowballPiles.getChildren()) {
                (obj as SnowballPile).revealHint(target);
              }
              break;
            }
          }
          this.syncToStore();
          this.updateHUD();
        },
        onExit: () => {
          this.eventBus.emit(GameEvents.REQUEST_SAVE);
          this.scene.resume();
        },
      });
    } else if (doorType === 'netCave') {
      if (this.resourceManager.getCoins() >= 4) {
        this.resourceManager.spendCoins(4);
        this.resourceManager.addNets(5);
        this.showMessage('Got 5 nets!');
        this.updateHUD();
      } else {
        this.showMessage('Need 4 coins for nets!');
      }
    } else if (doorType === 'exit') {
      const toolType = this.roomManager.getToolTypeForLevel(this.level) as any;
      if (this.resourceManager.hasEnoughTools(toolType)) {
        this.transitionToNextLevel();
      } else {
        const tools = this.resourceManager.getClimbingTools();
        const current = tools[toolType as keyof typeof tools];
        this.showMessage(`Need 4 tools to advance! (${current}/4)`);
      }
    }
  }

  private getRoomSceneKey(roomType: string): string {
    const map: Record<string, string> = {
      timeIgloo: 'TimeIglooScene',
      goldRoom: 'GoldRoomScene',
      crystalCave: 'CrystalCaveScene',
    };
    return map[roomType] ?? 'TimeIglooScene';
  }

  private transitionToNextLevel(): void {
    // Ascending snowflake particles during transition
    const cx = this.cameras.main.scrollX;
    const cy = this.cameras.main.scrollY;
    for (let i = 0; i < 15; i++) {
      const flake = this.add.sprite(
        cx + Math.random() * 800,
        cy + 600 + Math.random() * 100,
        'snowflake',
      );
      flake.setDepth(500).setScrollFactor(0);
      flake.setScale(1 + Math.random() * 2);
      this.tweens.add({
        targets: flake,
        y: cy - 50,
        x: flake.x + (Math.random() - 0.5) * 100,
        alpha: 0,
        duration: 500 + Math.random() * 300,
        onComplete: () => flake.destroy(),
      });
    }

    // Sync state to Zustand before any transition
    this.syncToStore();

    // Also sync treasures collected this ascent to Zustand
    const store = useGameStore.getState();
    const currentTreasures = this.progressionManager.getTreasuresThisAscent();
    // Reset Zustand ascent treasures and re-add from ProgressionManager
    store.resetAscentTreasures();
    for (const tid of currentTreasures) {
      store.addTreasureThisAscent(tid);
    }

    if (this.level < 3) {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.restart({ level: this.level + 1 });
      });
    } else {
      // Go to Yeti Gate / Castle
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.start('YetiGateScene', {
          rank: this.progressionManager.getCurrentRank(),
          treasures: this.progressionManager.getTreasuresThisAscent(),
        });
      });
    }
  }

  // --- Spawners ---
  private spawnElves(): void {
    const spawns = this.elfSpawner.generateSpawns(this.level);
    for (const spawn of spawns) {
      const textureMap: Record<FriendlyElfType, string> = {
        plain: 'elf-plain',
        scroll: 'elf-scroll',
        goldenScroll: 'elf-golden',
      };
      const elf = this.elves.create(
        spawn.patrolPath[0].x,
        GROUND_Y - 30,
        textureMap[spawn.type]
      ) as Phaser.Physics.Arcade.Sprite;
      elf.setBounce(0);
      (elf as any).elfType = spawn.type;
      (elf as any).scrollSkill = spawn.scrollSkill;
      (elf as any).patrolPath = spawn.patrolPath;
      (elf as any).patrolIndex = 0;
      (elf as any).patrolDirection = 1;
    }
  }

  private spawnEnemies(): void {
    const enemyConfigs = this.enemyManager.generateEnemies(this.level);
    for (const config of enemyConfigs) {
      const texture = config.type === 'snowbully' ? 'snowbully' : 'elf-mischief';
      const enemy = this.enemies.create(
        config.position.x,
        config.position.y,
        texture
      ) as Phaser.Physics.Arcade.Sprite;
      (enemy.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      (enemy as any).enemyType = config.type;
      (enemy as any).patrolPath = config.patrolPath;
      (enemy as any).speed = config.speed;
      (enemy as any).patrolIndex = 0;
      (enemy as any).patrolDirection = 1;
    }
  }

  private spawnSnowballPiles(): void {
    const count = this.progressionManager.getSnowballPilesPerLevel();
    const rank = this.progressionManager.getCurrentRank();
    const doorXPositions = (this.doors.getChildren() as Phaser.GameObjects.Sprite[]).map(d => d.x);

    // One target number for all piles on this level
    const maxTarget = rank <= 2 ? 10 : rank <= 4 ? 20 : 30;
    const levelTarget = 3 + Math.floor(Math.random() * (maxTarget - 2));
    this.resourceManager.setLevelTargetNumber(levelTarget);

    // Generate initial snowball counts for each pile
    const initialCounts: number[] = [];
    for (let i = 0; i < count; i++) {
      initialCounts.push(Math.floor(Math.random() * (levelTarget + 6)));
    }

    // Ensure at least one pile's worth of total snowballs is available
    const totalSnowballs = initialCounts.reduce((s, c) => s + c, 0);
    if (totalSnowballs < levelTarget) {
      initialCounts[0] += levelTarget - totalSnowballs;
    }

    const piles: SnowballPileState[] = [];

    for (let i = 0; i < count; i++) {
      let x: number;
      let attempts = 0;
      do {
        x = 200 + Math.random() * (LEVEL_WIDTH - 400);
        attempts++;
      } while (
        attempts < 20 &&
        (doorXPositions.some(dx => Math.abs(x - dx) < 100) ||
         piles.some(p => Math.abs(x - p.position.x) < 120))
      );

      const initial = initialCounts[i];
      const pile: SnowballPileState = {
        id: `pile-${this.level}-${i}`,
        targetNumber: levelTarget,
        currentSnowballs: initial,
        initialSnowballs: initial,
        activated: false,
        hintRevealed: false,
        position: { x, y: GROUND_Y - 18 },
      };
      piles.push(pile);

      // Create SnowballPile entity (adds itself to scene)
      const entity = new SnowballPile({
        scene: this,
        x,
        y: GROUND_Y - 18,
        id: pile.id,
        targetNumber: levelTarget,
        currentSnowballs: initial,
      });
      this.snowballPiles.add(entity);
    }

    this.pileStates = piles;
    this.resourceManager.setSnowballPiles(piles);
  }

  private spawnDoors(): void {
    // Challenge room door
    const roomX = 400 + Math.random() * 400;
    const roomDoor = this.add.sprite(roomX, GROUND_Y - 28, 'door');
    (roomDoor as any).doorType = 'room';
    this.doors.add(roomDoor);
    this.add.text(roomX, GROUND_Y - 65, this.config.roomType.replace(/([A-Z])/g, ' $1').trim(), {
      fontSize: '10px', fontFamily: '"Press Start 2P"', color: '#fff',
    }).setOrigin(0.5);

    // Shop door
    const shopX = 800 + Math.random() * 400;
    const shopDoor = this.add.sprite(shopX, GROUND_Y - 28, 'door');
    (shopDoor as any).doorType = 'shop';
    this.doors.add(shopDoor);
    this.add.text(shopX, GROUND_Y - 65, 'SHOP', {
      fontSize: '10px', fontFamily: '"Press Start 2P"', color: '#FFD700',
    }).setOrigin(0.5);

    // Net cave
    const netX = 1400 + Math.random() * 300;
    const netDoor = this.add.sprite(netX, GROUND_Y - 28, 'door');
    (netDoor as any).doorType = 'netCave';
    this.doors.add(netDoor);
    this.add.text(netX, GROUND_Y - 65, 'NETS', {
      fontSize: '10px', fontFamily: '"Press Start 2P"', color: '#88ff88',
    }).setOrigin(0.5);

    // Level exit (right end)
    const exitDoor = this.add.sprite(LEVEL_WIDTH - 80, GROUND_Y - 28, 'door');
    (exitDoor as any).doorType = 'exit';
    this.doors.add(exitDoor);
    this.add.text(LEVEL_WIDTH - 80, GROUND_Y - 65, 'EXIT →', {
      fontSize: '10px', fontFamily: '"Press Start 2P"', color: '#ff8844',
    }).setOrigin(0.5);
  }

  private spawnScatteredCoins(): void {
    for (let i = 0; i < 8; i++) {
      const x = 150 + Math.random() * (LEVEL_WIDTH - 300);
      const y = GROUND_Y - 20 - Math.random() * 100;
      const coin = this.coins.create(x, y, 'coin') as Phaser.Physics.Arcade.Sprite;
      (coin.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
  }

  private createPlatforms(): void {
    const platPositions = [
      { x: 300, y: 420 }, { x: 500, y: 350 }, { x: 700, y: 400 },
      { x: 1000, y: 380 }, { x: 1300, y: 420 }, { x: 1500, y: 350 },
      { x: 1800, y: 400 }, { x: 2000, y: 380 }, { x: 2200, y: 350 },
    ];
    for (const pos of platPositions) {
      const plat = this.platforms.create(pos.x, pos.y, this.config.platformTexture) as Phaser.Physics.Arcade.Sprite;
      plat.setScale(2, 1).refreshBody();
    }
  }

  private createSkyBackground(): void {
    const bg = this.add.graphics();
    const level = this.level;

    if (level === 1) {
      // Dusky blue sky with warm orange horizon
      bg.fillGradientStyle(0x0A1A3A, 0x0A1A3A, 0x2A3355, 0x2A3355);
      bg.fillRect(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT * 0.6);
      bg.fillGradientStyle(0x2A3355, 0x2A3355, 0x553322, 0x553322);
      bg.fillRect(0, LEVEL_HEIGHT * 0.5, LEVEL_WIDTH, LEVEL_HEIGHT * 0.5);
    } else if (level === 2) {
      // Purple twilight
      bg.fillGradientStyle(0x1A0A2A, 0x1A0A2A, 0x3A2255, 0x3A2255);
      bg.fillRect(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT * 0.6);
      bg.fillGradientStyle(0x3A2255, 0x3A2255, 0x2A1A4A, 0x2A1A4A);
      bg.fillRect(0, LEVEL_HEIGHT * 0.5, LEVEL_WIDTH, LEVEL_HEIGHT * 0.5);
    } else {
      // Dark night sky
      bg.fillGradientStyle(0x050510, 0x050510, 0x0A1A3A, 0x0A1A3A);
      bg.fillRect(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT);
    }

    // Stars
    const starCount = level === 1 ? 25 : level === 2 ? 40 : 60;
    for (let i = 0; i < starCount; i++) {
      const sx = Math.random() * LEVEL_WIDTH;
      const sy = Math.random() * LEVEL_HEIGHT * 0.5;
      const size = level === 3 ? (Math.random() > 0.8 ? 2 : 1) : 1;
      bg.fillStyle(0xFFFFFF, 0.5 + Math.random() * 0.5);
      bg.fillRect(sx, sy, size, size);
    }

    bg.setDepth(-10);

    // Twinkling star sprites (separate from static background)
    for (let i = 0; i < 20; i++) {
      const star = this.add.circle(
        Math.random() * 800,
        Math.random() * 250,
        Math.random() > 0.7 ? 2 : 1,
        0xFFFFFF,
        0.3 + Math.random() * 0.5,
      );
      star.setScrollFactor(0.05);
      star.setDepth(-9);
      this.tweens.add({
        targets: star,
        alpha: 0.1 + Math.random() * 0.2,
        duration: 800 + Math.random() * 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Aurora for level 3
    if (level === 3) {
      this.createAurora();
    }

    // Faint aurora streaks for level 2
    if (level === 2) {
      const aurora = this.add.graphics();
      aurora.setScrollFactor(0.05);
      aurora.setDepth(-8);
      aurora.fillStyle(0x44AA88, 0.04);
      aurora.fillEllipse(300, 80, 500, 40);
      aurora.fillStyle(0x44DDCC, 0.03);
      aurora.fillEllipse(500, 60, 400, 30);
    }
  }

  private createAurora(): void {
    const aurora = this.add.graphics();
    aurora.setScrollFactor(0.05);
    aurora.setDepth(-8);

    let phase = 0;
    const colors = [0x44FF88, 0x44DDCC, 0x8844FF, 0x44AAFF, 0x88FF44];

    this.time.addEvent({
      delay: 150,
      loop: true,
      callback: () => {
        aurora.clear();
        phase += 0.015;
        for (let band = 0; band < 5; band++) {
          const bandPhase = phase + band * 0.3;
          aurora.fillStyle(colors[band], 0.035);
          for (let x = 0; x < 800; x += 6) {
            const y = 50 + band * 22 + Math.sin(x * 0.006 + bandPhase) * 25;
            aurora.fillRect(x, y, 8, 10);
          }
        }
      },
    });
  }

  private createBackgroundMountains(): void {
    // Layer 0: Distant pale peaks (scrollFactor 0.1)
    const bg0 = this.add.graphics();
    bg0.setScrollFactor(0.1);
    bg0.setDepth(-5);
    bg0.fillStyle(0x445566, 0.4);
    bg0.fillTriangle(-100, LEVEL_HEIGHT, 200, 120, 500, LEVEL_HEIGHT);
    bg0.fillTriangle(200, LEVEL_HEIGHT, 500, 80, 800, LEVEL_HEIGHT);
    bg0.fillTriangle(500, LEVEL_HEIGHT, 800, 100, 1100, LEVEL_HEIGHT);
    bg0.fillTriangle(700, LEVEL_HEIGHT, 1000, 60, 1300, LEVEL_HEIGHT);
    // Snow caps
    bg0.fillStyle(0xFFFFFF, 0.5);
    bg0.fillTriangle(150, 140, 200, 120, 250, 140);
    bg0.fillTriangle(450, 100, 500, 80, 550, 100);
    bg0.fillTriangle(750, 120, 800, 100, 850, 120);
    bg0.fillTriangle(950, 80, 1000, 60, 1050, 80);

    // Layer 1: Mid-distance blue-purple (scrollFactor 0.2)
    const bg1 = this.add.graphics();
    bg1.setScrollFactor(0.2);
    bg1.setDepth(-4);
    bg1.fillStyle(0x334466, 0.5);
    bg1.fillTriangle(0, LEVEL_HEIGHT, 350, 150, 700, LEVEL_HEIGHT);
    bg1.fillTriangle(400, LEVEL_HEIGHT, 750, 130, 1100, LEVEL_HEIGHT);
    bg1.fillTriangle(800, LEVEL_HEIGHT, 1100, 160, 1400, LEVEL_HEIGHT);
    // Snow caps
    bg1.fillStyle(0xFFFFFF, 0.4);
    bg1.fillTriangle(300, 170, 350, 150, 400, 170);
    bg1.fillTriangle(700, 150, 750, 130, 800, 150);
    bg1.fillTriangle(1050, 180, 1100, 160, 1150, 180);
    // Tree line silhouettes
    bg1.fillStyle(0x1A3A1A, 0.4);
    for (let x = 50; x < 1300; x += 60 + Math.random() * 30) {
      const th = 20 + Math.random() * 15;
      bg1.fillTriangle(x, LEVEL_HEIGHT, x + 10, LEVEL_HEIGHT - th, x + 20, LEVEL_HEIGHT);
    }

    // Layer 2: Nearer dark peaks (scrollFactor 0.3)
    const bg2 = this.add.graphics();
    bg2.setScrollFactor(0.3);
    bg2.setDepth(-3);
    bg2.fillStyle(0x223355, 0.6);
    bg2.fillTriangle(-50, LEVEL_HEIGHT, 400, 180, 850, LEVEL_HEIGHT);
    bg2.fillTriangle(400, LEVEL_HEIGHT, 800, 160, 1200, LEVEL_HEIGHT);
    // Snow caps
    bg2.fillStyle(0xDDEEFF, 0.5);
    bg2.fillTriangle(350, 200, 400, 180, 450, 200);
    bg2.fillTriangle(750, 180, 800, 160, 850, 180);

    // Layer 3: Foreground elements (scrollFactor 0.5)
    const bg3 = this.add.graphics();
    bg3.setScrollFactor(0.5);
    bg3.setDepth(-2);
    // Pine tree silhouettes
    bg3.fillStyle(0x1A3A1A, 0.7);
    const treePositions = [80, 200, 380, 520, 700, 880, 1050, 1200];
    for (const tx of treePositions) {
      const th = 30 + Math.random() * 20;
      const tw = 16 + Math.random() * 8;
      // Trunk
      bg3.fillStyle(0x3B2216, 0.6);
      bg3.fillRect(tx + tw / 2 - 2, LEVEL_HEIGHT - 8, 4, 8);
      // Canopy (3 layers of triangles)
      bg3.fillStyle(0x1A3A1A, 0.7);
      bg3.fillTriangle(tx, LEVEL_HEIGHT - 8, tx + tw / 2, LEVEL_HEIGHT - 8 - th, tx + tw, LEVEL_HEIGHT - 8);
      bg3.fillTriangle(tx + 2, LEVEL_HEIGHT - 8 - th * 0.3, tx + tw / 2, LEVEL_HEIGHT - 8 - th * 1.1, tx + tw - 2, LEVEL_HEIGHT - 8 - th * 0.3);
    }
    // Snow drifts
    bg3.fillStyle(0xEEEEFF, 0.3);
    bg3.fillEllipse(150, LEVEL_HEIGHT - 2, 80, 10);
    bg3.fillEllipse(450, LEVEL_HEIGHT - 2, 60, 8);
    bg3.fillEllipse(750, LEVEL_HEIGHT - 2, 90, 10);
    bg3.fillEllipse(1000, LEVEL_HEIGHT - 2, 70, 8);
  }

  private createSnowfall(): void {
    const particles = this.add.particles(0, -10, 'snowflake', {
      x: { min: 0, max: LEVEL_WIDTH },
      y: -10,
      lifespan: 6000,
      speedY: { min: 20, max: 50 },
      speedX: { min: -15, max: 15 },
      scale: { min: 0.5, max: 1.5 },
      alpha: { start: 0.7, end: 0 },
      quantity: 1,
      frequency: this.config.snowFrequency,
    });
    particles.setScrollFactor(0.8);
    particles.setDepth(50);
  }

  // --- Collision handlers ---
  private onNetHitElf(netObj: any, elfObj: any): void {
    const net = netObj as Phaser.Physics.Arcade.Sprite;
    const elf = elfObj as Phaser.Physics.Arcade.Sprite;
    net.destroy();

    const elfType = (elf as any).elfType as FriendlyElfType;
    const elfX = elf.x;
    const elfY = elf.y;
    if (elfType === 'plain') {
      this.resourceManager.addCoins(2);
      this.showFloatingText(elfX, elfY - 20, '+2', '#FFD700');
    } else if (elfType === 'scroll' || elfType === 'goldenScroll') {
      // Trigger math problem
      const skill = (elf as any).scrollSkill;
      const problem = this.problemEngine.generate(this.progressionManager.getCurrentRank(), skill);

      this.eventBus.emit('ShowProblem', {
        problem,
        isGoldenScroll: elfType === 'goldenScroll',
        onAnswer: (correct: boolean) => {
          // Track skill accuracy in Zustand store
          if (skill) {
            useGameStore.getState().updateSkillAccuracy(skill as any, correct);
          }

          if (correct) {
            this.resourceManager.addCoins(3);
            this.showFloatingText(elfX, elfY - 20, '+3', '#FFD700');
            if (elfType === 'goldenScroll') {
              // Reveal the level target number for all piles
              const target = this.resourceManager.getLevelTargetNumber();
              this.resourceManager.revealHint();
              this.showMessage(`Each pile needs ${target} snowballs!`);
              for (const obj of this.snowballPiles.getChildren()) {
                (obj as SnowballPile).revealHint(target);
              }
            }
          }
          this.syncToStore();
          this.updateHUD();
        },
      });
    }

    elf.destroy();
    this.updateHUD();
  }

  private onNetHitEnemy(netObj: any, enemyObj: any): void {
    const net = netObj as Phaser.Physics.Arcade.Sprite;
    const enemy = enemyObj as Phaser.Physics.Arcade.Sprite;
    net.destroy();

    const type = (enemy as any).enemyType;
    if (type === 'snowbully') {
      this.showFloatingText(enemy.x, enemy.y - 20, 'Trapped!', '#ff4444');
    } else {
      this.resourceManager.addCoins(2);
      this.showFloatingText(enemy.x, enemy.y - 20, '+2', '#FFD700');
    }

    enemy.destroy();
    this.updateHUD();
  }

  private onEnemyHitPlayer(playerObj: any, enemyObj: any): void {
    const enemy = enemyObj as Phaser.Physics.Arcade.Sprite;
    const type = (enemy as any).enemyType;

    if (type === 'snowbully') {
      this.resourceManager.spendCoins(Math.min(this.resourceManager.getCoins(), 5));
      this.showFloatingText(this.player.x, this.player.y - 30, '-5', '#ff4444');
      this.player.setVelocityY(-200);
      // Camera shake
      this.cameras.main.shake(50, 0.005);
      // Rapid damage flash (4 cycles)
      this.damageFlash(4);
      // Impact stars
      this.spawnImpactStars(this.player.x, this.player.y);
    } else if (type === 'mischiefElf') {
      this.resourceManager.spendCoins(Math.min(this.resourceManager.getCoins(), 1));
      this.showFloatingText(this.player.x, this.player.y - 30, '-1', '#ff8844');
      this.damageFlash(2);
    }
    this.updateHUD();
  }

  private damageFlash(cycles: number): void {
    let count = 0;
    const flash = () => {
      if (count >= cycles * 2) {
        this.player.clearTint();
        return;
      }
      if (count % 2 === 0) {
        this.player.setTint(0xff4444);
      } else {
        this.player.clearTint();
      }
      count++;
      this.time.delayedCall(100, flash);
    };
    flash();
  }

  private spawnImpactStars(x: number, y: number): void {
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.random() * 0.5;
      const star = this.add.sprite(x, y, 'impact-star');
      star.setDepth(60);
      this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * 25,
        y: y + Math.sin(angle) * 25,
        alpha: 0,
        angle: 180 + Math.random() * 180,
        duration: 400,
        onComplete: () => star.destroy(),
      });
    }
  }

  private onCollectCoin(playerObj: any, coinObj: any): void {
    const coin = coinObj as Phaser.Physics.Arcade.Sprite;

    // Disable physics body immediately to prevent overlap firing every frame
    if (coin.body) coin.body.enable = false;

    const cx = coin.x;
    const cy = coin.y;

    // Coin scale-up and fade
    this.tweens.add({
      targets: coin,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => coin.destroy(),
    });

    // Gold sparkle burst
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      const sparkle = this.add.sprite(cx, cy, 'gold-sparkle');
      sparkle.setDepth(60);
      this.tweens.add({
        targets: sparkle,
        x: cx + Math.cos(angle) * 20,
        y: cy + Math.sin(angle) * 20,
        alpha: 0,
        duration: 400,
        onComplete: () => sparkle.destroy(),
      });
    }

    this.resourceManager.addCoins(1);
    this.showFloatingText(cx, cy - 20, '+1', '#FFD700');
    this.updateHUD();
  }

  // --- Entity Updates ---
  private updateElves(delta: number): void {
    for (const elf of this.elves.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      if (!elf.active) continue;
      const path = (elf as any).patrolPath as Array<{ x: number; y: number }>;
      if (!path || path.length < 2) continue;

      const dir = (elf as any).patrolDirection as number;
      const targetIdx = dir > 0 ? 1 : 0;
      const target = path[targetIdx];
      const speed = 40;

      if (Math.abs(elf.x - target.x) < 5) {
        (elf as any).patrolDirection = -dir;
      } else {
        elf.setVelocityX(elf.x < target.x ? speed : -speed);
        elf.setFlipX(elf.x > target.x);
      }
    }
  }

  private updateEnemies(delta: number): void {
    for (const enemy of this.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      if (!enemy.active) continue;
      const path = (enemy as any).patrolPath as Array<{ x: number; y: number }>;
      const speed = (enemy as any).speed as number;
      if (!path || path.length < 2) continue;

      const dir = (enemy as any).patrolDirection as number;
      const targetIdx = dir > 0 ? 1 : 0;
      const target = path[targetIdx];

      if (Math.abs(enemy.x - target.x) < 10) {
        (enemy as any).patrolDirection = -dir;
      } else {
        enemy.setVelocityX(enemy.x < target.x ? speed : -speed);
        enemy.setFlipX(enemy.x > target.x);
      }
    }
  }

  private updateNets(): void {
    for (const net of this.nets.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      if (!net.active) continue;
      if (net.x < 0 || net.x > LEVEL_WIDTH) net.destroy();
    }
  }

  private checkSafetyNet(): void {
    if (this.resourceManager.needsSafetyNet()) {
      // Spawn a coin near the player
      const x = this.player.x + (Math.random() - 0.5) * 200;
      const y = GROUND_Y - 30;
      const coin = this.coins.create(x, y, 'coin') as Phaser.Physics.Arcade.Sprite;
      (coin.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
  }

  // --- HUD ---
  private createHUD(): void {
    const hudY = 16;
    const style = { fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#ffffff', stroke: '#000000', strokeThickness: 2 };

    this.coinText = this.add.text(16, hudY, `Coins: ${this.resourceManager.getCoins()}`, style).setScrollFactor(0).setDepth(200);
    this.netText = this.add.text(16, hudY + 20, `Nets: ${this.resourceManager.getNets()}`, style).setScrollFactor(0).setDepth(200);

    const tools = this.resourceManager.getClimbingTools();
    const toolKey = this.roomManager.getToolTypeForLevel(this.level);
    const toolCount = tools[toolKey as keyof typeof tools] ?? 0;
    this.toolText = this.add.text(16, hudY + 40, `Tools: ${toolCount}/4`, style).setScrollFactor(0).setDepth(200);
    this.snowballText = this.add.text(16, hudY + 60, `Snowballs: ${this.resourceManager.getCarriedSnowballs()}`, style).setScrollFactor(0).setDepth(200);

    this.levelText = this.add.text(this.cameras.main.width - 16, hudY, `Level ${this.level}`, { ...style, color: '#FFD700' })
      .setOrigin(1, 0).setScrollFactor(0).setDepth(200);

    // Rank display (top-right, below level)
    const rank = this.progressionManager.getCurrentRank();
    const rankCfg = RANKS.find(r => r.rank === rank) ?? RANKS[0];
    const stars = '\u2605'.repeat(rank) + '\u2606'.repeat(7 - rank);
    const smallStyle = { fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#FFD700', stroke: '#000000', strokeThickness: 2 };
    this.add.text(this.cameras.main.width - 16, hudY + 20, `${stars} ${rankCfg.name}`, smallStyle)
      .setOrigin(1, 0).setScrollFactor(0).setDepth(200);

    // Progress to next rank
    const storeState = useGameStore.getState();
    const totalTreasures = storeState.progression.totalTreasuresDeposited;
    const next = nextRank(rank);
    const progressText = next
      ? `Next rank: ${totalTreasures}/${next.treasureThreshold}`
      : 'Max rank!';
    this.add.text(this.cameras.main.width - 16, hudY + 34, progressText, { ...smallStyle, color: '#aaaaaa', fontSize: '7px' })
      .setOrigin(1, 0).setScrollFactor(0).setDepth(200);
  }

  private updateHUD(): void {
    this.coinText.setText(`Coins: ${this.resourceManager.getCoins()}`);
    this.netText.setText(`Nets: ${this.resourceManager.getNets()}`);
    const tools = this.resourceManager.getClimbingTools();
    const toolKey = this.roomManager.getToolTypeForLevel(this.level);
    const toolCount = tools[toolKey as keyof typeof tools] ?? 0;
    this.toolText.setText(`Tools: ${toolCount}/4`);
    this.snowballText.setText(`Snowballs: ${this.resourceManager.getCarriedSnowballs()}`);
  }

  // --- UI Helpers ---
  private showFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add.text(x, y, text, {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color, stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(300);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 800, onComplete: () => t.destroy() });
  }

  private showMessage(text: string): void {
    const cx = this.cameras.main.scrollX + this.cameras.main.width / 2;
    const cy = this.cameras.main.scrollY + this.cameras.main.height - 60;
    const msg = this.add.text(cx, cy, text, {
      fontFamily: 'Nunito, sans-serif', fontSize: '16px', color: '#ffffff',
      backgroundColor: '#333333aa', padding: { x: 12, y: 8 },
    }).setOrigin(0.5).setDepth(300);
    this.tweens.add({ targets: msg, alpha: 0, delay: 2000, duration: 500, onComplete: () => msg.destroy() });
  }

  /**
   * Sync Phaser game system state back to the Zustand store.
   * Called before scene transitions and on shutdown so the React UI
   * (Clubhouse, etc.) sees up-to-date data.
   */
  private syncToStore(): void {
    const store = useGameStore.getState();
    store.syncResources({
      coins: this.resourceManager.getCoins(),
      nets: this.resourceManager.getNets(),
      climbingTools: this.resourceManager.getClimbingTools(),
      snowballs: this.resourceManager.getCarriedSnowballs(),
    });
  }

  shutdown(): void {
    this.syncToStore();
    super.shutdown();
  }
}
