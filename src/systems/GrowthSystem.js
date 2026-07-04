import { AI_CONFIG } from '../config/gameConfig.js';

// 兵力增长系统
export class GrowthSystem {
  constructor(territories, difficulty) {
    this.territories = territories;
    this.difficulty = difficulty;
    this.multiplier = AI_CONFIG.difficulty[difficulty]?.growthMultiplier || 1;
  }

  update(dt) {
    for (const territory of this.territories) {
      territory.grow(dt, this.multiplier);
    }
  }
}
