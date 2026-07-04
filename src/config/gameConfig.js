// 阵营配置
export const FACTIONS = {
  red: {
    name: 'Red',
    color: 0xE74C3C,
    colorHex: '#E74C3C',
    lightColor: 0xF1948A,
    darkColor: 0xC0392B,
    textColor: '#FFFFFF'
  },
  blue: {
    name: 'Blue',
    color: 0x3498DB,
    colorHex: '#3498DB',
    lightColor: 0x85C1E9,
    darkColor: 0x2471A3,
    textColor: '#FFFFFF'
  },
  green: {
    name: 'Green',
    color: 0x2ECC71,
    colorHex: '#2ECC71',
    lightColor: 0x82E0AA,
    darkColor: 0x229954,
    textColor: '#FFFFFF'
  },
  neutral: {
    name: 'Neutral',
    color: 0x95A5A6,
    colorHex: '#95A5A6',
    lightColor: 0xBDC3C7,
    darkColor: 0x7F8C8D,
    textColor: '#FFFFFF'
  }
};

// 地图配置
export const MAP_CONFIG = {
  width: 1200,
  height: 750,
  territoryCount: 16,
  padding: 80,
  minSeedDistance: 120,
  lloydIterations: 3
};

// 领地配置
export const TERRITORY_CONFIG = {
  initialPoints: { min: 15, max: 30 },
  defaultPoints: 20,
  maxPoints: 100,
  growRate: 1
};

// 兵力移动配置
export const TROOP_CONFIG = {
  sendRatio: 0.5,
  moveSpeed: 200,
  dotRadius: 4,
  dotSpacing: 0.08
};

// AI配置
export const AI_CONFIG = {
  thinkingInterval: { min: 800, max: 2000 },
  difficulty: {
    easy: {
      attackFrequency: 0.3,
      growthMultiplier: 0.8,
      minAttackTroops: 30,
      aggressionFactor: 0.3
    },
    normal: {
      attackFrequency: 0.6,
      growthMultiplier: 1.0,
      minAttackTroops: 20,
      aggressionFactor: 0.5
    },
    hard: {
      attackFrequency: 0.9,
      growthMultiplier: 1.3,
      minAttackTroops: 15,
      aggressionFactor: 0.8
    }
  }
};

// 游戏配置
export const GAME_CONFIG = {
  width: MAP_CONFIG.width,
  height: MAP_CONFIG.height + 70,
  backgroundColor: '#16213e',
  title: 'Territory Conquest'
};
