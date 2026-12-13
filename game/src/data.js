// Lantern Lake Fishing — data: species, spots, upgrades, seeded random.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// depth: preferred lure depth 0 shallow .. 2 deep. fight: surge strength. value: coins per kg.
export const SPECIES = [
  { id: 'minnow',  name: 'Star Minnow',   color: '#ffe9a3', belly: '#fff7d6', fin: '#f2b84b', kg: [0.08, 0.35], cm: [9, 18],   depth: 0, fight: 0.25, value: 26,  rarity: 1, spots: [0, 1, 2] },
  { id: 'perch',   name: 'Moon Perch',    color: '#b9d7ff', belly: '#eef6ff', fin: '#5f8fd6', kg: [0.3, 1.1],   cm: [18, 34],  depth: 0, fight: 0.45, value: 34,  rarity: 1, spots: [0, 1] },
  { id: 'carp',    name: 'Amber Carp',    color: '#f0a24a', belly: '#ffd9a0', fin: '#c46a1e', kg: [0.8, 3.4],   cm: [30, 58],  depth: 1, fight: 0.65, value: 30,  rarity: 2, spots: [0, 1, 2] },
  { id: 'trout',   name: 'Ember Trout',   color: '#ff7a59', belly: '#ffd2b8', fin: '#b83a2a', kg: [0.5, 2.2],   cm: [26, 48],  depth: 1, fight: 0.85, value: 52,  rarity: 2, spots: [1, 2] },
  { id: 'bass',    name: 'Jade Bass',     color: '#4fc98a', belly: '#d8f5df', fin: '#1e7a4c', kg: [0.7, 3.0],   cm: [28, 55],  depth: 1, fight: 0.9,  value: 48,  rarity: 2, spots: [0, 1, 2] },
  { id: 'pike',    name: 'Dusk Pike',     color: '#7a9e57', belly: '#e6efc8', fin: '#3f5c2a', kg: [1.2, 5.2],   cm: [45, 92],  depth: 2, fight: 1.15, value: 58,  rarity: 3, spots: [1, 2] },
  { id: 'catfish', name: 'Mist Catfish',  color: '#8d93b8', belly: '#dfe3f5', fin: '#4c527a', kg: [1.5, 6.5],   cm: [42, 96],  depth: 2, fight: 1.05, value: 44,  rarity: 3, spots: [0, 2] },
  { id: 'koi',     name: 'Lantern Koi',   color: '#ffb03a', belly: '#fff3d0', fin: '#e2543e', kg: [0.9, 3.8],   cm: [34, 66],  depth: 0, fight: 0.95, value: 110, rarity: 4, spots: [0, 1] },
  { id: 'eel',     name: 'Ghost Eel',     color: '#c9f2e4', belly: '#f2fff9', fin: '#57b8a2', kg: [0.6, 2.6],   cm: [55, 118], depth: 2, fight: 1.3,  value: 130, rarity: 5, spots: [2] },
];

export const SPOTS = [
  { name: 'Lantern Dock', sub: 'shallow · koi & perch', x: 0.30, depthBias: 0, bite: 1.25, hue: '#ffb03a' },
  { name: 'Pine Cove',    sub: 'mid-water · trout & bass', x: 0.55, depthBias: 1, bite: 1.0, hue: '#4fc98a' },
  { name: 'Moon Deep',    sub: 'deep · pike & ghost eel', x: 0.80, depthBias: 2, bite: 0.8, hue: '#b9d7ff' },
];

export const DEPTHS = ['Shallow', 'Mid', 'Deep'];

export const UPGRADES = [
  { id: 'rod',     name: 'Bamboo Rod+',    desc: 'reel 25% faster',        cost: 60 },
  { id: 'line',    name: 'Silk Line+',     desc: 'tension danger zone wider', cost: 55 },
  { id: 'lure',    name: 'Glow Lure+',     desc: 'bites come 35% sooner',  cost: 50 },
  { id: 'lantern', name: 'Bright Lantern', desc: 'rare fish drawn closer', cost: 80 },
];

export const DAY_GOAL = 420; // coins of day worth to "win the evening"
