// Voronoi 地图生成器
export class MapGenerator {
  constructor(config) {
    this.width = config.width;
    this.height = config.height;
    this.count = config.territoryCount;
    this.padding = config.padding;
    this.minDist = config.minSeedDistance;
    this.lloydIter = config.lloydIterations;
  }

  generate() {
    let seeds = this.generateSeeds();
    for (let i = 0; i < this.lloydIter; i++) {
      seeds = this.lloydRelaxation(seeds);
    }
    const cells = seeds.map((_, i) => this.computeCell(seeds, i));
    const adjacency = this.computeAdjacency(cells);
    this.ensureConnectivity(adjacency, seeds, cells);
    return { seeds, cells, adjacency };
  }

  generateSeeds() {
    const seeds = [];
    const maxAttempts = 2000;
    for (let i = 0; i < this.count; i++) {
      let attempts = 0;
      while (attempts < maxAttempts) {
        const x = this.padding + Math.random() * (this.width - 2 * this.padding);
        const y = this.padding + Math.random() * (this.height - 2 * this.padding);
        const tooClose = seeds.some(s => {
          const dx = s.x - x;
          const dy = s.y - y;
          return Math.sqrt(dx * dx + dy * dy) < this.minDist;
        });
        if (!tooClose) {
          seeds.push({ x, y });
          break;
        }
        attempts++;
      }
      if (attempts >= maxAttempts) {
        seeds.push({
          x: this.padding + Math.random() * (this.width - 2 * this.padding),
          y: this.padding + Math.random() * (this.height - 2 * this.padding)
        });
      }
    }
    return seeds;
  }

  lloydRelaxation(seeds) {
    const cells = seeds.map((_, i) => this.computeCell(seeds, i));
    return cells.map((cell, i) => {
      if (cell.length < 3) return seeds[i];
      const c = this.centroid(cell);
      return c || seeds[i];
    });
  }

  computeCell(seeds, index) {
    let cell = [
      { x: 0, y: 0 },
      { x: this.width, y: 0 },
      { x: this.width, y: this.height },
      { x: 0, y: this.height }
    ];
    const seed = seeds[index];
    for (let i = 0; i < seeds.length; i++) {
      if (i === index) continue;
      cell = this.clipByBisector(cell, seed, seeds[i]);
      if (cell.length < 3) return cell;
    }
    return cell;
  }

  clipByBisector(polygon, pointA, pointB) {
    const mx = (pointA.x + pointB.x) / 2;
    const my = (pointA.y + pointB.y) / 2;
    const nx = pointA.x - pointB.x;
    const ny = pointA.y - pointB.y;
    const result = [];
    const len = polygon.length;
    for (let i = 0; i < len; i++) {
      const j = (i + 1) % len;
      const p1 = polygon[i];
      const p2 = polygon[j];
      const d1 = nx * (p1.x - mx) + ny * (p1.y - my);
      const d2 = nx * (p2.x - mx) + ny * (p2.y - my);
      if (d1 >= 0) result.push({ x: p1.x, y: p1.y });
      if ((d1 >= 0) !== (d2 >= 0)) {
        const t = d1 / (d1 - d2);
        result.push({
          x: p1.x + t * (p2.x - p1.x),
          y: p1.y + t * (p2.y - p1.y)
        });
      }
    }
    return result;
  }

  centroid(polygon) {
    let cx = 0, cy = 0, area = 0;
    const n = polygon.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const cross = polygon[i].x * polygon[j].y - polygon[j].x * polygon[i].y;
      area += cross;
      cx += (polygon[i].x + polygon[j].x) * cross;
      cy += (polygon[i].y + polygon[j].y) * cross;
    }
    area /= 2;
    if (Math.abs(area) < 1e-10) return null;
    cx /= (6 * area);
    cy /= (6 * area);
    return { x: cx, y: cy };
  }

  computeAdjacency(cells) {
    const edgeMap = new Map();
    const adjacency = Array.from({ length: cells.length }, () => new Set());
    const edgeKey = (x1, y1, x2, y2) => {
      const ax = Math.round(x1);
      const ay = Math.round(y1);
      const bx = Math.round(x2);
      const by = Math.round(y2);
      if (ax < bx || (ax === bx && ay <= by)) {
        return `${ax},${ay}-${bx},${by}`;
      }
      return `${bx},${by}-${ax},${ay}`;
    };
    cells.forEach((cell, cellIndex) => {
      for (let i = 0; i < cell.length; i++) {
        const j = (i + 1) % cell.length;
        const key = edgeKey(cell[i].x, cell[i].y, cell[j].x, cell[j].y);
        if (edgeMap.has(key)) {
          const otherIndex = edgeMap.get(key);
          adjacency[cellIndex].add(otherIndex);
          adjacency[otherIndex].add(cellIndex);
        } else {
          edgeMap.set(key, cellIndex);
        }
      }
    });
    return adjacency.map(s => Array.from(s));
  }

  ensureConnectivity(adjacency, seeds, cells) {
    // BFS 检查连通性，若不连通则连接孤岛
    const visited = new Set();
    const queue = [0];
    visited.add(0);
    while (queue.length > 0) {
      const current = queue.shift();
      for (const neighbor of adjacency[current]) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    // 连接未访问的节点到最近的已访问节点
    for (let i = 0; i < seeds.length; i++) {
      if (!visited.has(i)) {
        let minDist = Infinity;
        let nearest = 0;
        for (const v of visited) {
          const dx = seeds[i].x - seeds[v].x;
          const dy = seeds[i].y - seeds[v].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDist) {
            minDist = dist;
            nearest = v;
          }
        }
        adjacency[i].push(nearest);
        adjacency[nearest].push(i);
        visited.add(i);
      }
    }
  }
}
