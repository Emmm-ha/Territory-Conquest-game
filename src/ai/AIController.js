import { AI_CONFIG } from '../config/gameConfig.js';

// AI控制器
export class AIController {
  constructor(faction, territories, adjacencyManager, difficulty, sendTroopsCallback) {
    this.faction = faction;
    this.territories = territories;
    this.adjacency = adjacencyManager;
    this.difficulty = difficulty;
    this.sendTroops = sendTroopsCallback;
    this.config = AI_CONFIG.difficulty[difficulty];
    this.nextThinkTime = this.randomThinkInterval();
    this.elapsed = 0;
  }

  randomThinkInterval() {
    const { min, max } = AI_CONFIG.thinkingInterval;
    return min + Math.random() * (max - min);
  }

  update(time, dt) {
    this.elapsed += dt * 1000;
    if (this.elapsed < this.nextThinkTime) return;
    this.elapsed = 0;
    this.nextThinkTime = this.randomThinkInterval();
    this.think();
  }

  think() {
    const myTerritories = this.territories.filter(t => t.owner === this.faction);
    if (myTerritories.length === 0) return;

    // 按兵力排序，选择最强的领地
    myTerritories.sort((a, b) => b.points - a.points);

    for (const source of myTerritories) {
      if (source.points < this.config.minAttackTroops) continue;

      const neighbors = this.adjacency.getNeighbors(source.id);
      const targets = neighbors
        .map(id => this.territories[id])
        .filter(t => t.owner !== this.faction)
        .sort((a, b) => {
          // 优先攻击空地
          if (a.owner === 'neutral' && b.owner !== 'neutral') return -1;
          if (b.owner === 'neutral' && a.owner !== 'neutral') return 1;
          // 次优先攻击弱敌
          return a.points - b.points;
        });

      if (targets.length === 0) continue;

      const target = targets[0];

      // 判断是否进攻
      if (target.owner === 'neutral') {
        // 进攻空地
        if (Math.random() < this.config.attackFrequency) {
          this.sendTroops(source, target, this.faction);
          return;
        }
      } else {
        // 进攻敌人：需要兵力优势
        const requiredTroops = target.points + 10;
        if (source.points > requiredTroops * this.config.aggressionFactor) {
          if (Math.random() < this.config.attackFrequency * 0.7) {
            this.sendTroops(source, target, this.faction);
            return;
          }
        }
      }

      // 如果自己领地兵力不足，考虑增援
      const weakAlly = neighbors
        .map(id => this.territories[id])
        .filter(t => t.owner === this.faction && t.points < 30)
        .sort((a, b) => a.points - b.points)[0];

      if (weakAlly && source.points > 40) {
        if (Math.random() < 0.3) {
          this.sendTroops(source, weakAlly, this.faction);
          return;
        }
      }
    }
  }
}
