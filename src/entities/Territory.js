import { FACTIONS } from '../config/gameConfig.js';

// 领地实体
export class Territory {
  constructor(id, config) {
    this.id = id;
    this.owner = 'neutral';
    this.points = config.points || 20;
    this.maxPoints = config.maxPoints || 100;
    this.growRate = config.growRate || 1;
    this.polygon = config.polygon;
    this.center = config.center;
    this.selected = false;
    this.hovered = false;
    this.captureFlash = 0;
  }

  get faction() {
    return FACTIONS[this.owner];
  }

  get isNeutral() {
    return this.owner === 'neutral';
  }

  canAttack(target) {
    return this.owner !== 'neutral' &&
           this.owner !== target.owner &&
           this.points > 1;
  }

  sendTroops() {
    const count = Math.floor(this.points * 0.5);
    this.points -= count;
    return count;
  }

  receiveTroops(count, attackerOwner) {
    if (this.owner === 'neutral' || this.owner === attackerOwner) {
      // 直接占领或增援
      this.owner = attackerOwner;
      this.points = Math.min(this.points + count, this.maxPoints);
    } else {
      // 战斗
      this.points -= count;
      if (this.points <= 0) {
        this.owner = attackerOwner;
        this.points = Math.abs(this.points);
        this.captureFlash = 1;
      }
    }
  }

  grow(dt, multiplier = 1) {
    if (this.owner === 'neutral') return;
    if (this.points < this.maxPoints) {
      this.points = Math.min(
        this.maxPoints,
        this.points + this.growRate * dt * multiplier
      );
    }
  }

  update(dt) {
    if (this.captureFlash > 0) {
      this.captureFlash = Math.max(0, this.captureFlash - dt * 2);
    }
  }
}
