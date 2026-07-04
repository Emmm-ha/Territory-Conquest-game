import Phaser from 'phaser';

// 启动/加载场景
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    // 加载完成后直接进入菜单
    this.scene.start('MenuScene');
  }
}
