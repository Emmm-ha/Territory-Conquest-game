import { FACTIONS, TROOP_CONFIG } from '../config/gameConfig.js';

// 兵力移动实体
export class TroopMovement {
  constructor(fromTerritory, toTerritory, troops, faction) {
    this.from = fromTerritory;
    this.to = toTerritory;
    this.troops = troops;
    this.faction = faction;
    this.progress = 0;
    this.arrived = false;
    // 计算移动距离和时间
    const dx = toTerritory.center.x - fromTerritory.center.x;
    const dy = toTerritory.center.y - fromTerritory.center.y;
    this.distance = Math.sqrt(dx * dx + dy * dy);
    this.duration = this.distance / TROOP_CONFIG.moveSpeed;
  }

  update(dt) {
    if (this.arrived) return;
    this.progress += dt / this.duration;
    if (this.progress >= 1) {
      this.progress = 1;
      this.arrived = true;
    }
  }

  getPosition() {
    const t = this.progress;
    return {
      x: this.from.center.x + (this.to.center.x - this.from.center.x) * t,
      y: this.from.center.y + (this.to.center.y - this.from.center.y) * t
    };
  }

  // 获取所有小圆点位置（沿路径分布）
  getDotPositions() {
    const positions = [];
    const dotCount = Math.max(1, Math.floor(this.troops / 8));
    const spacing = TROOP_CONFIG.dotSpacing;
    for (let i = 0; i < dotCount; i++) {
      const t = Math.max(0, Math.min(1, this.progress - i * spacing));
      if (t <= 0) break;
      positions.push({
        x: this.from.center.x + (this.to.center.x - this.from.center.x) * t,
        y: this.from.center.y + (this.to.center.y - this.from.center.y) * t,
        alpha: 1 - (i * 0.1)
      });
    }
    return positions;
  }
}
