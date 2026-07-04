import Phaser from 'phaser';
import { FACTIONS, MAP_CONFIG, TERRITORY_CONFIG, TROOP_CONFIG, GAME_CONFIG } from '../config/gameConfig.js';
import { MapGenerator } from '../map/MapGenerator.js';
import { AdjacencyManager } from '../map/AdjacencyManager.js';
import { Territory } from '../entities/Territory.js';
import { TroopMovement } from '../entities/TroopMovement.js';
import { GrowthSystem } from '../systems/GrowthSystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { AIController } from '../ai/AIController.js';
import { HUD } from '../ui/HUD.js';
import { Tooltip } from '../ui/Tooltip.js';
import { AudioManager } from '../audio/AudioManager.js';
import { Storage } from '../utils/Storage.js';

// 主游戏场景
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.playerFaction = data.playerFaction || 'red';
    this.difficulty = data.difficulty || 'normal';
  }

  create() {
    this.storage = new Storage();
    this.audio = new AudioManager();
    this.audio.init();

    // 游戏状态
    this.gameTime = 0;
    this.paused = false;
    this.speedMultiplier = 1;
    this.gameOver = false;
    this.selectedTerritory = null;

    // 生成地图
    const generator = new MapGenerator(MAP_CONFIG);
    const { seeds, cells, adjacency } = generator.generate();

    // 创建领地实体
    this.territories = cells.map((polygon, i) => {
      const initialPoints = TERRITORY_CONFIG.initialPoints.min +
        Math.random() * (TERRITORY_CONFIG.initialPoints.max - TERRITORY_CONFIG.initialPoints.min);
      return new Territory(i, {
        polygon,
        center: seeds[i],
        points: Math.floor(initialPoints),
        maxPoints: TERRITORY_CONFIG.maxPoints,
        growRate: TERRITORY_CONFIG.growRate
      });
    });

    this.adjacency = new AdjacencyManager(adjacency);

    // 分配初始领地
    this.assignInitialTerritories();

    // 兵力移动列表
    this.movements = [];

    // 游戏系统
    this.growthSystem = new GrowthSystem(this.territories, this.difficulty);
    this.combatSystem = new CombatSystem();

    // AI控制器
    this.aiControllers = {};
    ['red', 'blue', 'green'].filter(f => f !== this.playerFaction).forEach(faction => {
      this.aiControllers[faction] = new AIController(
        faction, this.territories, this.adjacency, this.difficulty,
        (from, to, f) => this.sendTroopsFromTo(from, to, f)
      );
    });

    // 渲染层
    this.territoryGraphics = this.add.graphics().setDepth(10);
    this.troopGraphics = this.add.graphics().setDepth(20);
    this.territoryTexts = [];

    // 创建领地文字
    this.territories.forEach(t => {
      const text = this.add.text(t.center.x, t.center.y, '', {
        fontSize: '16px',
        fontFamily: 'Arial',
        color: '#ffffff',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(30);
      this.territoryTexts.push(text);
    });

    // 高亮连线（选中后显示可攻击路径）
    this.lineGraphics = this.add.graphics().setDepth(5);

    // UI
    this.hud = new HUD(this);
    this.hud.setFaction(this.playerFaction);
    this.tooltip = new Tooltip(this);

    // 输入
    this.input.on('pointerdown', (pointer) => this.handleClick(pointer));
    this.input.on('pointermove', (pointer) => this.handleHover(pointer));

    // 快捷键
    this.input.keyboard.on('keydown-SPACE', () => this.togglePause());
    this.input.keyboard.on('keydown-ONE', () => this.setSpeed(1));
    this.input.keyboard.on('keydown-TWO', () => this.setSpeed(2));
    this.input.keyboard.on('keydown-THREE', () => this.setSpeed(3));

    // 初始绘制
    this.drawAll();
  }

  update(time, delta) {
    if (this.gameOver) return;
    if (this.paused) {
      this.hud.update(this.gameTime, this.territories, this.speedMultiplier, this.paused);
      return;
    }

    const dt = (delta / 1000) * this.speedMultiplier;
    this.gameTime += dt;

    // 兵力增长
    this.growthSystem.update(dt);

    // 更新领地状态
    this.territories.forEach(t => t.update(dt));

    // AI思考
    Object.values(this.aiControllers).forEach(ai => ai.update(time, dt));

    // 更新兵力移动
    this.updateMovements(dt);

    // 检查胜利
    this.checkVictory();

    // 绘制
    this.drawAll();
    this.hud.update(this.gameTime, this.territories, this.speedMultiplier, this.paused);
  }

  // 分配初始领地
  assignInitialTerritories() {
    const factions = ['red', 'blue', 'green'];
    const counts = {};
    factions.forEach(f => counts[f] = 0);

    // 随机分配
    const shuffled = [...this.territories].sort(() => Math.random() - 0.5);
    shuffled.forEach((t, i) => {
      if (i < 3) {
        t.owner = 'red';
        counts.red++;
      } else if (i < 5) {
        t.owner = 'blue';
        counts.blue++;
      } else if (i < 9) {
        t.owner = 'green';
        counts.green++;
      }
      // 其余为中立
    });
  }

  // 发送兵力
  sendTroopsFromTo(from, to, faction) {
    if (!from || !to || from.id === to.id) return;
    if (from.points < 2) return;

    const troops = from.sendTroops();
    if (troops <= 0) return;

    const movement = new TroopMovement(from, to, troops, faction || from.owner);
    this.movements.push(movement);
    this.audio.playSendTroops();
  }

  // 更新兵力移动
  updateMovements(dt) {
    for (let i = this.movements.length - 1; i >= 0; i--) {
      const m = this.movements[i];
      m.update(dt);

      if (m.arrived) {
        // 到达目标，结算战斗
        const result = this.combatSystem.resolveAttack(m.from, m.to, m.troops);
        if (result.conquered) {
          this.audio.playCapture();
        }
        this.movements.splice(i, 1);
      }
    }
  }

  // 绘制所有
  drawAll() {
    this.drawTerritories();
    this.drawMovements();
    this.drawLines();
    this.updateTexts();
  }

  // 绘制领地
  drawTerritories() {
    const g = this.territoryGraphics;
    g.clear();

    this.territories.forEach(t => {
      const faction = FACTIONS[t.owner];
      const poly = t.polygon;

      // 填充
      let alpha = 0.7;
      let color = faction.color;
      if (t.captureFlash > 0) {
        alpha = 0.5 + t.captureFlash * 0.5;
      }
      if (t.selected) {
        alpha = 0.9;
      }
      if (t.hovered && !t.selected) {
        alpha = 0.85;
      }

      // 填充多边形
      g.fillStyle(color, alpha);
      g.beginPath();
      g.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i++) {
        g.lineTo(poly[i].x, poly[i].y);
      }
      g.closePath();
      g.fillPath();

      // 边框
      const borderColor = t.selected ? 0xffd700 : (t.hovered ? 0xffffff : faction.darkColor);
      const borderWidth = t.selected ? 3 : 1.5;
      g.lineStyle(borderWidth, borderColor, 1);
      g.beginPath();
      g.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i++) {
        g.lineTo(poly[i].x, poly[i].y);
      }
      g.closePath();
      g.strokePath();

      // 选中时发光
      if (t.selected) {
        g.lineStyle(6, 0xffd700, 0.3);
        g.beginPath();
        g.moveTo(poly[0].x, poly[0].y);
        for (let i = 1; i < poly.length; i++) {
          g.lineTo(poly[i].x, poly[i].y);
        }
        g.closePath();
        g.strokePath();
      }
    });
  }

  // 绘制兵力移动
  drawMovements() {
    const g = this.troopGraphics;
    g.clear();

    this.movements.forEach(m => {
      const faction = FACTIONS[m.faction];
      const dots = m.getDotPositions();
      dots.forEach(dot => {
        g.fillStyle(faction.color, dot.alpha);
        g.fillCircle(dot.x, dot.y, TROOP_CONFIG.dotRadius);
      });
    });
  }

  // 绘制选中领地的攻击连线
  drawLines() {
    const g = this.lineGraphics;
    g.clear();

    if (!this.selectedTerritory) return;

    const neighbors = this.adjacency.getNeighbors(this.selectedTerritory.id);
    neighbors.forEach(nid => {
      const target = this.territories[nid];
      const from = this.selectedTerritory.center;
      const to = target.center;

      const canAttack = target.owner !== this.playerFaction;
      g.lineStyle(canAttack ? 2 : 1, canAttack ? 0xffd700 : 0x555555, canAttack ? 0.6 : 0.3);
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.lineTo(to.x, to.y);
      g.strokePath();
    });
  }

  // 更新文字
  updateTexts() {
    this.territories.forEach((t, i) => {
      const text = this.territoryTexts[i];
      text.setText(Math.floor(t.points).toString());
      text.setPosition(t.center.x, t.center.y);
      text.setColor(t.owner === 'neutral' ? '#95a5a6' : '#ffffff');
    });
  }

  // 点击处理
  handleClick(pointer) {
    if (this.paused || this.gameOver) return;

    const clicked = this.getTerritoryAt(pointer.x, pointer.y);

    if (!clicked) {
      this.deselectAll();
      return;
    }

    if (this.selectedTerritory) {
      // 已有选中领地
      if (clicked.id === this.selectedTerritory.id) {
        // 点击自己，取消选择
        this.deselectAll();
        return;
      }

      // 检查是否相邻
      if (!this.adjacency.areAdjacent(this.selectedTerritory.id, clicked.id)) {
        // 不相邻，切换选择
        this.deselectAll();
        this.selectTerritory(clicked);
        return;
      }

      // 检查是否可以攻击（敌方或空地）
      if (clicked.owner === this.playerFaction) {
        // 点击自己的领地，切换选择
        this.deselectAll();
        this.selectTerritory(clicked);
        return;
      }

      // 派兵攻击
      this.sendTroopsFromTo(this.selectedTerritory, clicked, this.playerFaction);
      this.deselectAll();
    } else {
      // 选中领地
      if (clicked.owner === this.playerFaction) {
        this.selectTerritory(clicked);
        this.audio.playClick();
      }
    }
  }

  selectTerritory(t) {
    this.deselectAll();
    t.selected = true;
    this.selectedTerritory = t;
  }

  deselectAll() {
    this.territories.forEach(t => t.selected = false);
    this.selectedTerritory = null;
  }

  // 悬停处理
  handleHover(pointer) {
    if (this.gameOver) return;

    const hovered = this.getTerritoryAt(pointer.x, pointer.y);

    this.territories.forEach(t => t.hovered = false);

    if (hovered) {
      hovered.hovered = true;
      this.tooltip.show(hovered, pointer.x, pointer.y);
    } else {
      this.tooltip.hide();
    }
  }

  // 点击检测（射线法）
  getTerritoryAt(x, y) {
    for (let i = this.territories.length - 1; i >= 0; i--) {
      if (this.pointInPolygon(x, y, this.territories[i].polygon)) {
        return this.territories[i];
      }
    }
    return null;
  }

  pointInPolygon(x, y, polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].x, yi = polygon[i].y;
      const xj = polygon[j].x, yj = polygon[j].y;
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  // 检查胜利条件
  checkVictory() {
    const owners = new Set(this.territories.map(t => t.owner));
    owners.delete('neutral');

    if (owners.size === 1) {
      const winner = [...owners][0];
      this.gameOver = true;
      if (winner === this.playerFaction) {
        this.storage.addWin();
        this.audio.playVictory();
      } else {
        this.storage.addLoss();
        this.audio.playDefeat();
      }
      this.time.delayedCall(1500, () => {
        this.scene.start('GameOverScene', {
          winner,
          playerFaction: this.playerFaction,
          gameTime: this.gameTime,
          difficulty: this.difficulty
        });
      });
    }
  }

  // 游戏控制
  togglePause() {
    this.paused = !this.paused;
  }

  toggleSpeed() {
    if (this.speedMultiplier === 1) this.speedMultiplier = 2;
    else if (this.speedMultiplier === 2) this.speedMultiplier = 3;
    else this.speedMultiplier = 1;
  }

  setSpeed(s) {
    this.speedMultiplier = s;
  }

  restartGame() {
    this.scene.restart({
      playerFaction: this.playerFaction,
      difficulty: this.difficulty
    });
  }
}
