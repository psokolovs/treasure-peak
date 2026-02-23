import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { ShopManager } from '../systems/ShopManager';

interface ShopSceneData {
  rank: number;
  coins: number;
  level: number;
  onPurchase: (itemId: string, priceCents: number) => void;
  onExit: () => void;
}

interface ShopItemRef {
  itemId: string;
  priceCents: number;
  bgGraphics: Phaser.GameObjects.Graphics;
}

export class ShopScene extends BaseScene {
  private shopManager!: ShopManager;
  private sceneData!: ShopSceneData;
  private coinDisplay!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private selectedItem: string | null = null;

  // Making-change UI state
  private coinTray!: Phaser.GameObjects.Container;
  private paymentArea!: Phaser.GameObjects.Container;
  private paidAmount = 0;
  private targetPrice = 0;
  private paidCoins: Array<{ type: string; value: number; sprite: Phaser.GameObjects.Sprite }> = [];

  // Keyboard navigation
  private mode: 'browsing' | 'paying' = 'browsing';
  private shopItems: ShopItemRef[] = [];
  private selectedItemIndex = 0;
  private selectedDenomIndex = 0;
  private itemFocusRing!: Phaser.GameObjects.Graphics;
  private denomFocusRing!: Phaser.GameObjects.Graphics;
  private keyboardHint!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'ShopScene' });
  }

  init(data: ShopSceneData): void {
    this.sceneData = data;
    this.shopManager = new ShopManager();
    this.shopManager.setRank(data.rank);
    this.selectedItem = null;
    this.paidAmount = 0;
    this.paidCoins = [];
    this.mode = 'browsing';
    this.selectedItemIndex = 0;
    this.selectedDenomIndex = 0;
    this.shopItems = [];
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x2a1a0a, 1);
    bg.fillRect(0, 0, width, height);
    bg.fillStyle(0x3a2a1a, 1);
    bg.fillRect(20, 20, width - 40, height - 40);

    // Title
    this.add.text(width / 2, 40, 'Making-Change Shop', {
      fontFamily: '"Press Start 2P"', fontSize: '18px', color: '#FFD700',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5);

    // Coin display
    this.coinDisplay = this.add.text(width - 30, 40, `Coins: ${this.sceneData.coins}`, {
      fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#FFD700',
    }).setOrigin(1, 0.5);

    // Shop items
    const items = this.shopManager.getItems();
    const startY = 90;
    items.forEach((item, i) => {
      const y = startY + i * 65;
      const itemBg = this.add.graphics();
      itemBg.fillStyle(0x4a3a2a, 1);
      itemBg.fillRoundedRect(40, y, width - 80, 55, 8);

      this.add.text(55, y + 10, item.name, {
        fontFamily: 'Nunito', fontSize: '16px', color: '#ffffff', fontStyle: 'bold',
      });
      this.add.text(55, y + 30, item.description, {
        fontFamily: 'Nunito', fontSize: '11px', color: '#cccccc',
      });
      this.add.text(width - 55, y + 20, this.shopManager.formatPrice(item.priceCents), {
        fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#FFD700',
      }).setOrigin(1, 0.5);

      // Buy button
      const buyBtn = this.add.text(width - 130, y + 20, 'BUY', {
        fontFamily: '"Press Start 2P"', fontSize: '10px', color: '#000',
        backgroundColor: '#FFD700', padding: { x: 8, y: 4 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      buyBtn.on('pointerdown', () => {
        this.openMakingChange(item.id, item.priceCents);
        this.mode = 'paying';
      });
      buyBtn.on('pointerover', () => buyBtn.setStyle({ backgroundColor: '#ffee66' }));
      buyBtn.on('pointerout', () => buyBtn.setStyle({ backgroundColor: '#FFD700' }));

      this.shopItems.push({ itemId: item.id, priceCents: item.priceCents, bgGraphics: itemBg });
    });

    // Making-change area (hidden initially)
    this.createMakingChangeUI();

    // Message text
    this.messageText = this.add.text(width / 2, height - 70, '', {
      fontFamily: 'Nunito', fontSize: '14px', color: '#ffffff',
      backgroundColor: '#333333aa', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setAlpha(0);

    // Back button
    const backBtn = this.add.text(width / 2, height - 30, '\u2190 Back to Mountain', {
      fontFamily: '"Press Start 2P"', fontSize: '11px', color: '#ffffff',
      backgroundColor: '#444444', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    backBtn.on('pointerdown', () => {
      this.scene.stop();
      this.sceneData.onExit();
    });

    this.add.text(width / 2, height - 10, '[Esc]', {
      fontFamily: '"Press Start 2P"', fontSize: '7px', color: '#aaaaaa',
    }).setOrigin(0.5);

    // Browsing hint
    this.add.text(width - 55, height - 70, '↑↓ Browse  Enter Buy', {
      fontFamily: '"Press Start 2P"', fontSize: '6px', color: '#888888',
    }).setOrigin(1, 0.5);

    // Keyboard navigation setup
    this.itemFocusRing = this.add.graphics().setDepth(20);
    this.denomFocusRing = this.add.graphics().setDepth(20);
    this.input.keyboard!.on('keydown', this.onShopKeyDown, this);

    // Update initial browse focus
    this.updateItemFocus();
  }

  private createMakingChangeUI(): void {
    const { width, height } = this.cameras.main;
    this.coinTray = this.add.container(0, 0).setVisible(false);
    this.paymentArea = this.add.container(0, 0).setVisible(false);

    // Payment area background
    const payBg = this.add.graphics();
    payBg.fillStyle(0x1a1a1a, 0.9);
    payBg.fillRoundedRect(30, 340, width - 60, 180, 10);
    this.coinTray.add(payBg);

    // Coin tray label
    const trayLabel = this.add.text(width / 2, 355, 'Click coins or use Arrow keys + Enter', {
      fontFamily: 'Nunito', fontSize: '13px', color: '#ffffff',
    }).setOrigin(0.5);
    this.coinTray.add(trayLabel);

    // Available coins
    const denominations = ShopManager.getAvailableDenominations();
    const startX = 60;
    denominations.forEach((denom, i) => {
      const x = startX + i * 80;
      const y = 390;

      const coinSprite = this.add.sprite(x, y, 'coin').setScale(1.5).setInteractive({ useHandCursor: true, draggable: true });
      coinSprite.setData('denomination', denom);

      const label = this.add.text(x, y + 20, `${denom.valueCents}\u00A2`, {
        fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#FFD700',
      }).setOrigin(0.5);

      const nameLabel = this.add.text(x, y + 34, denom.name, {
        fontFamily: 'Nunito', fontSize: '10px', color: '#aaa',
      }).setOrigin(0.5);

      this.coinTray.add([coinSprite, label, nameLabel]);

      // Drag behavior: clicking adds coin to payment
      coinSprite.on('pointerdown', () => this.addCoinToPayment(denom));
    });

    // Payment counter
    const paidLabel = this.add.text(width / 2, 450, 'Paid: 0\u00A2', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#44ff44',
    }).setOrigin(0.5);
    paidLabel.setData('isPaidLabel', true);
    this.coinTray.add(paidLabel);

    // Confirm and Clear buttons
    const confirmBtn = this.add.text(width / 2 - 60, 485, 'PAY', {
      fontFamily: '"Press Start 2P"', fontSize: '11px', color: '#000',
      backgroundColor: '#44ff44', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    confirmBtn.on('pointerdown', () => this.confirmPayment());
    this.coinTray.add(confirmBtn);

    const payHint = this.add.text(width / 2 - 60, 505, '[P]', {
      fontFamily: '"Press Start 2P"', fontSize: '7px', color: '#aaaaaa',
    }).setOrigin(0.5);
    this.coinTray.add(payHint);

    const clearBtn = this.add.text(width / 2 + 60, 485, 'CLEAR', {
      fontFamily: '"Press Start 2P"', fontSize: '11px', color: '#fff',
      backgroundColor: '#cc4444', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    clearBtn.on('pointerdown', () => this.clearPayment());
    this.coinTray.add(clearBtn);

    const clearHint = this.add.text(width / 2 + 60, 505, '[Bksp]', {
      fontFamily: '"Press Start 2P"', fontSize: '7px', color: '#aaaaaa',
    }).setOrigin(0.5);
    this.coinTray.add(clearHint);

    // Keyboard hint
    this.keyboardHint = this.add.text(width / 2, 510, 'P=Pay  Backspace=Clear  Esc=Cancel', {
      fontFamily: '"Press Start 2P"', fontSize: '6px', color: '#888888',
    }).setOrigin(0.5);
    this.coinTray.add(this.keyboardHint);
  }

  // ------------------------------------------------------------------
  // Keyboard navigation
  // ------------------------------------------------------------------

  private onShopKeyDown(event: KeyboardEvent): void {
    if (this.mode === 'browsing') {
      this.handleBrowsingKey(event);
    } else if (this.mode === 'paying') {
      this.handlePayingKey(event);
    }
  }

  private handleBrowsingKey(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        this.selectedItemIndex = Math.max(0, this.selectedItemIndex - 1);
        this.updateItemFocus();
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.selectedItemIndex = Math.min(this.shopItems.length - 1, this.selectedItemIndex + 1);
        this.updateItemFocus();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.shopItems.length > 0) {
          const item = this.shopItems[this.selectedItemIndex];
          this.openMakingChange(item.itemId, item.priceCents);
          this.mode = 'paying';
          this.selectedDenomIndex = 0;
          this.updateDenomFocus();
          this.itemFocusRing.clear();
        }
        break;
      case 'Escape':
        event.preventDefault();
        this.scene.stop();
        this.sceneData.onExit();
        break;
    }
  }

  private handlePayingKey(event: KeyboardEvent): void {
    const denoms = ShopManager.getAvailableDenominations();
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.selectedDenomIndex = Math.max(0, this.selectedDenomIndex - 1);
        this.updateDenomFocus();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.selectedDenomIndex = Math.min(denoms.length - 1, this.selectedDenomIndex + 1);
        this.updateDenomFocus();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (denoms.length > 0) {
          this.addCoinToPayment(denoms[this.selectedDenomIndex]);
        }
        break;
      case 'Backspace':
      case 'Delete':
        event.preventDefault();
        this.clearPayment();
        break;
      case 'p':
      case 'P':
        event.preventDefault();
        this.confirmPayment();
        break;
      case 'Escape':
        event.preventDefault();
        this.coinTray.setVisible(false);
        this.mode = 'browsing';
        this.selectedItem = null;
        this.denomFocusRing.clear();
        this.updateItemFocus();
        break;
    }
  }

  private updateItemFocus(): void {
    this.itemFocusRing.clear();
    if (this.shopItems.length === 0) return;
    const item = this.shopItems[this.selectedItemIndex];
    const { width } = this.cameras.main;
    const startY = 90;
    const y = startY + this.selectedItemIndex * 65;
    this.itemFocusRing.lineStyle(3, 0xffd700, 1);
    this.itemFocusRing.strokeRoundedRect(38, y - 2, width - 76, 59, 8);
  }

  private updateDenomFocus(): void {
    this.denomFocusRing.clear();
    const denoms = ShopManager.getAvailableDenominations();
    if (denoms.length === 0) return;
    const startX = 60;
    const x = startX + this.selectedDenomIndex * 80;
    const y = 390;
    this.denomFocusRing.lineStyle(3, 0xffd700, 1);
    this.denomFocusRing.strokeRoundedRect(x - 22, y - 22, 44, 44, 6);
  }

  // ------------------------------------------------------------------
  // Shop logic
  // ------------------------------------------------------------------

  private openMakingChange(itemId: string, priceCents: number): void {
    if (this.sceneData.coins < priceCents) {
      this.showMsg(`Not enough coins! Need ${priceCents}, have ${this.sceneData.coins}`);
      return;
    }
    this.selectedItem = itemId;
    this.targetPrice = priceCents;
    this.paidAmount = 0;
    this.paidCoins = [];
    this.coinTray.setVisible(true);
    this.updatePaidDisplay();
    this.showMsg(`Price: ${this.shopManager.formatPrice(priceCents)} \u2014 add coins!`);
  }

  private addCoinToPayment(denom: { name: string; valueCents: number; key: string }): void {
    this.paidAmount += denom.valueCents;
    this.updatePaidDisplay();
  }

  private clearPayment(): void {
    this.paidAmount = 0;
    this.paidCoins = [];
    this.updatePaidDisplay();
  }

  private confirmPayment(): void {
    if (!this.selectedItem) return;

    if (this.paidAmount < this.targetPrice) {
      this.showMsg('Not enough \u2014 add more coins!');
      return;
    }

    // Check player can actually afford this with their game coins
    if (this.sceneData.coins < this.targetPrice) {
      this.showMsg(`You only have ${this.sceneData.coins} coins!`);
      return;
    }

    const changeDue = this.paidAmount - this.targetPrice;
    if (changeDue > 0) {
      this.showMsg(`Correct! Change: ${this.shopManager.formatPrice(changeDue)}`);
    } else {
      this.showMsg('Exact change! Great job!');
    }

    // Process purchase — pass price so LevelScene deducts the right amount
    this.sceneData.onPurchase(this.selectedItem, this.targetPrice);

    // Update local coin count and display
    this.sceneData.coins -= this.targetPrice;
    this.coinDisplay.setText(`Coins: ${this.sceneData.coins}`);

    this.selectedItem = null;
    this.coinTray.setVisible(false);
    this.clearPayment();
    this.mode = 'browsing';
    this.denomFocusRing.clear();
    this.updateItemFocus();
  }

  private updatePaidDisplay(): void {
    for (const child of this.coinTray.getAll()) {
      if ((child as any).getData?.('isPaidLabel')) {
        (child as Phaser.GameObjects.Text).setText(`Paid: ${this.shopManager.formatPrice(this.paidAmount)}`);
      }
    }
  }

  private showMsg(text: string): void {
    this.messageText.setText(text).setAlpha(1);
    this.tweens.add({
      targets: this.messageText,
      alpha: 0,
      delay: 2500,
      duration: 500,
    });
  }

  shutdown(): void {
    this.input.keyboard?.off('keydown', this.onShopKeyDown, this);
    super.shutdown();
  }
}
