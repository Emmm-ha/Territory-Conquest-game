# Territory Conquest

类似领土扩张的实时策略小游戏 (HTML5)

## 快速开始

```bash
npm install
npm run dev
```

浏览器自动打开 http://localhost:3000

## 游戏玩法

1. 选择阵营和难度
2. 点击自己的领地，再点击目标领地派兵
3. 派出当前兵力的50%
4. 只能攻击相邻领地
5. 占领所有领地即胜利

## 技术栈

- Phaser 3
- Vite
- ES6 Modules

## 目录结构

```
src/
  config/      - 游戏配置
  entities/    - 实体类
  ai/          - AI控制器
  map/         - 地图生成
  ui/          - UI组件
  audio/       - 音频管理
  scene/       - 游戏场景
  utils/       - 工具函数
  systems/     - 游戏系统
```
