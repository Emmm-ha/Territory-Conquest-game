// 战斗系统
export class CombatSystem {
  constructor() {}

  resolveAttack(attacker, defender, troops) {
    if (defender.owner === 'neutral') {
      // 直接占领空地
      defender.owner = attacker.owner;
      defender.points = troops;
      defender.captureFlash = 1;
      return { conquered: true, remaining: troops };
    }

    if (defender.owner === attacker.owner) {
      // 增援己方领地
      defender.points = Math.min(defender.points + troops, defender.maxPoints);
      return { conquered: false, remaining: defender.points };
    }

    // 战斗
    const result = defender.points - troops;
    if (result < 0) {
      // 攻击方胜利
      defender.owner = attacker.owner;
      defender.points = Math.abs(result);
      defender.captureFlash = 1;
      return { conquered: true, remaining: defender.points };
    } else {
      // 防守方守住
      defender.points = result;
      return { conquered: false, remaining: result };
    }
  }
}
