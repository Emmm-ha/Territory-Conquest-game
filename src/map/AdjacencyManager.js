// 邻接关系管理器
export class AdjacencyManager {
  constructor(adjacencyList) {
    this.adjacency = adjacencyList;
  }

  getNeighbors(territoryId) {
    return this.adjacency[territoryId] || [];
  }

  areAdjacent(idA, idB) {
    return this.adjacency[idA] && this.adjacency[idA].includes(idB);
  }

  getReachableFrom(territoryId, ownerFilter, territories) {
    return this.getNeighbors(territoryId).filter(id => {
      const t = territories[id];
      return t.owner !== ownerFilter;
    });
  }
}
