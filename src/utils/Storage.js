// LocalStorage 封装
export class Storage {
  constructor(key = 'territory_conquest') {
    this.key = key;
  }

  load() {
    try {
      const data = localStorage.getItem(this.key);
      return data ? JSON.parse(data) : this.defaults();
    } catch {
      return this.defaults();
    }
  }

  save(data) {
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
    } catch (e) {
      console.warn('Storage save failed:', e);
    }
  }

  defaults() {
    return {
      wins: 0,
      losses: 0,
      gamesPlayed: 0,
      lastFaction: 'red',
      lastDifficulty: 'normal',
      soundEnabled: true
    };
  }

  addWin() {
    const data = this.load();
    data.wins++;
    data.gamesPlayed++;
    this.save(data);
  }

  addLoss() {
    const data = this.load();
    data.losses++;
    data.gamesPlayed++;
    this.save(data);
  }

  getWinRate() {
    const data = this.load();
    if (data.gamesPlayed === 0) return 0;
    return Math.round((data.wins / data.gamesPlayed) * 100);
  }
}
