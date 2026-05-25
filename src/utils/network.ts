import { CharacterNode, CharacterLink, SpeciesType, AlignmentType, OriginType } from '../types';

export interface CalculatedMetrics {
  [nodeId: string]: {
    degree: number;
    closeness: number;
    betweenness: number;
    id: string;
    normalizedDegree: number;
    normalizedCloseness: number;
    normalizedBetweenness: number;
  };
}

// All Pairs Shortest Path using BFS to find path distances
function computeShortestPaths(nodes: string[], adjList: Map<string, string[]>): Map<string, Map<string, number>> {
  const distances = new Map<string, Map<string, number>>();

  for (const startNode of nodes) {
    const distMap = new Map<string, number>();
    distMap.set(startNode, 0);

    const queue: string[] = [startNode];
    const visited = new Set<string>([startNode]);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const currDist = distMap.get(curr)!;

      const neighbors = adjList.get(curr) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          distMap.set(neighbor, currDist + 1);
          queue.push(neighbor);
        }
      }
    }
    distances.set(startNode, distMap);
  }

  return distances;
}

export function calculateSnaMetrics(
  activeNodes: CharacterNode[],
  activeLinks: CharacterLink[]
): CalculatedMetrics {
  const nodeIds = activeNodes.map((n) => n.id);
  const metrics: CalculatedMetrics = {};

  // Build adjacency list (undirected)
  const adjList = new Map<string, string[]>();
  nodeIds.forEach((id) => adjList.set(id, []));

  activeLinks.forEach((link) => {
    // Only count links between active nodes
    const srcId = typeof link.source === 'object' ? (link.source as any).id : link.source;
    const tgtId = typeof link.target === 'object' ? (link.target as any).id : link.target;

    if (adjList.has(srcId) && adjList.has(tgtId)) {
      adjList.get(srcId)!.push(tgtId);
      adjList.get(tgtId)!.push(srcId);
    }
  });

  // 1. Degree Centrality
  nodeIds.forEach((id) => {
    const deg = (adjList.get(id) || []).length;
    metrics[id] = {
      id,
      degree: deg,
      closeness: 0,
      betweenness: 0,
      normalizedDegree: activeNodes.length > 1 ? deg / (activeNodes.length - 1) : 0,
      normalizedCloseness: 0,
      normalizedBetweenness: 0,
    };
  });

  // 2. Closeness Centrality
  const distances = computeShortestPaths(nodeIds, adjList);
  nodeIds.forEach((id) => {
    const distMap = distances.get(id)!;
    let sumDist = 0;
    let reachableCount = 0;

    nodeIds.forEach((otherId) => {
      if (id !== otherId && distMap.has(otherId)) {
        sumDist += distMap.get(otherId)!;
        reachableCount++;
      }
    });

    const closeness = sumDist > 0 ? reachableCount / sumDist : 0;
    metrics[id].closeness = closeness;
    metrics[id].normalizedCloseness = closeness;
  });

  // 3. Betweenness Centrality (Brandes' simplified version for small undirected unweighted graphs)
  const betweennessValues = new Map<string, number>();
  nodeIds.forEach((id) => betweennessValues.set(id, 0));

  for (const s of nodeIds) {
    const stack: string[] = [];
    const listPreds = new Map<string, string[]>();
    nodeIds.forEach((id) => listPreds.set(id, []));

    const sigma = new Map<string, number>();
    nodeIds.forEach((id) => sigma.set(id, 0));
    sigma.set(s, 1);

    const d = new Map<string, number>();
    nodeIds.forEach((id) => d.set(id, -1));
    d.set(s, 0);

    const q: string[] = [s];

    while (q.length > 0) {
      const v = q.shift()!;
      stack.push(v);
      const neighbors = adjList.get(v) || [];
      for (const w of neighbors) {
        // Path discovery
        if (d.get(w) === -1) {
          d.set(w, d.get(v)! + 1);
          q.push(w);
        }
        // Path counting
        if (d.get(w) === d.get(v)! + 1) {
          sigma.set(w, sigma.get(w)! + sigma.get(v)!);
          listPreds.get(w)!.push(v);
        }
      }
    }

    const delta = new Map<string, number>();
    nodeIds.forEach((id) => delta.set(id, 0));

    while (stack.length > 0) {
      const w = stack.pop()!;
      for (const v of listPreds.get(w)!) {
        const coef = (sigma.get(v)! / sigma.get(w)!) * (1.0 + delta.get(w)!);
        delta.set(v, delta.get(v)! + coef);
      }
      if (w !== s) {
        betweennessValues.set(w, betweennessValues.get(w)! + delta.get(w)!);
      }
    }
  }

  // Undirected network betweenness needs to be divided by 2
  // And normalized by (N-1)*(N-2)/2 or /2 for undirected
  const denom = activeNodes.length > 2 ? ((activeNodes.length - 1) * (activeNodes.length - 2)) / 2 : 1;
  nodeIds.forEach((id) => {
    const rawBet = (betweennessValues.get(id) || 0) / 2; // Undirected
    metrics[id].betweenness = rawBet;
    metrics[id].normalizedBetweenness = rawBet / denom;
  });

  return metrics;
}

// E-I Index calculation (External-Internal Relations Index)
// EI = (E - I) / (E + I)
export interface EIIndexResult {
  attribute: string;
  externalLinks: number;
  internalLinks: number;
  totalLinks: number;
  eiIndex: number;
  description: string;
}

export function calculateEIIndices(
  activeNodes: CharacterNode[],
  activeLinks: CharacterLink[]
): EIIndexResult[] {
  const nodeMap = new Map<string, CharacterNode>(activeNodes.map((n) => [n.id, n]));

  const countEI = (getAttr: (node: CharacterNode) => string, attributeName: string, hrDesc: string): EIIndexResult => {
    let external = 0;
    let internal = 0;

    activeLinks.forEach((link) => {
      const srcId = typeof link.source === 'object' ? (link.source as any).id : link.source;
      const tgtId = typeof link.target === 'object' ? (link.target as any).id : link.target;

      const src = nodeMap.get(srcId);
      const tgt = nodeMap.get(tgtId);

      if (src && tgt) {
        const srcAttr = getAttr(src);
        const tgtAttr = getAttr(tgt);

        if (srcAttr === tgtAttr) {
          internal++;
        } else {
          external++;
        }
      }
    });

    const total = external + internal;
    const eiIndex = total > 0 ? (external - internal) / total : 0;

    return {
      attribute: attributeName,
      externalLinks: external,
      internalLinks: internal,
      totalLinks: total,
      eiIndex,
      description: hrDesc,
    };
  };

  return [
    countEI(
      (n) => n.species,
      'Vrsta (Species)',
      'Provjerava povezuju li se Kryptonci i ljudi prvenstveno unutar svoje vrste ili izvan nje.'
    ),
    countEI(
      (n) => n.alignment,
      'Moralnost (Alignment)',
      'Analiza homofilije na temelju uloge u seriji: heroji s herojima, zlikovci sa zlikovcima.'
    ),
    countEI(
      (n) => n.origin,
      'Podrijetlo (Origin)',
      'Povezanost likova iz Smallvillea u usporedbi s elitom iz Metropolisa ili onima s Kryptona.'
    ),
  ];
}

// Simple Community Detection (connected components or modularity assignment based on links)
export function detectCommunities(
  activeNodes: CharacterNode[],
  activeLinks: CharacterLink[]
): Map<string, number> {
  const nodeIds = activeNodes.map((n) => n.id);
  const communityMap = new Map<string, number>();

  // If empty
  if (nodeIds.length === 0) return communityMap;

  // Let's implement a heuristic modularity grouping or simple BFS connected components
  // But wait, since it's a social network of 11 core nodes, it's almost fully connected.
  // We can assign community partitions using an intuitive label propagation or modularity-inspired heuristics
  // Or simpler: pre-cluster using their primary story groupings (Luthors, Kents/Watchtower, Daily Planet)
  // Let's use a standard BFS connected components, but because there is only 1 component, it would put all in group 0.
  // To make it fun and dynamic: Let's run a simple label propagation algorithm that runs 5 iterations!
  // It starts with each node in its own community, then takes the majority community of its neighbors weighted by link strength.
  
  // Set initial unique community for each node
  nodeIds.forEach((id, idx) => communityMap.set(id, idx));

  const linkMap = new Map<string, { target: string; weight: number }[]>();
  nodeIds.forEach((id) => linkMap.set(id, []));

  activeLinks.forEach((l) => {
    const s = typeof l.source === 'object' ? (l.source as any).id : l.source;
    const t = typeof l.target === 'object' ? (l.target as any).id : l.target;
    if (linkMap.has(s) && linkMap.has(t)) {
      linkMap.get(s)!.push({ target: t, weight: l.strength });
      linkMap.get(t)!.push({ target: s, weight: l.strength });
    }
  });

  // Label propagation iterations
  const ITERATIONS = 5;
  for (let iter = 0; iter < ITERATIONS; iter++) {
    // Shuffle nodes list to avoid ordering effects
    const shuffled = [...nodeIds].sort(() => Math.random() - 0.5);

    for (const node of shuffled) {
      const neighbors = linkMap.get(node) || [];
      if (neighbors.length === 0) continue;

      // Group neighbor labels by weight
      const labelWeights = new Map<number, number>();
      neighbors.forEach(({ target, weight }) => {
        const label = communityMap.get(target)!;
        labelWeights.set(label, (labelWeights.get(label) || 0) + weight);
      });

      // Find label with highest weight
      let maxLabel = communityMap.get(node)!;
      let maxWeight = 0;
      labelWeights.forEach((weight, label) => {
        if (weight > maxWeight) {
          maxWeight = weight;
          maxLabel = label;
        }
      });

      communityMap.set(node, maxLabel);
    }
  }

  // Normalize final community IDs to be sequential starting from 0, 1, 2...
  const uniqueLabels = Array.from(new Set(communityMap.values())).sort();
  const labelIndexMap = new Map<number, number>();
  uniqueLabels.forEach((label, idx) => labelIndexMap.set(label, idx));

  nodeIds.forEach((id) => {
    const rawLabel = communityMap.get(id)!;
    communityMap.set(id, labelIndexMap.get(rawLabel)!);
  });

  return communityMap;
}
