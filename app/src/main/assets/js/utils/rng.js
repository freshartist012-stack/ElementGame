let currentSeed = 1369698973 >>> 0;
function setGameplaySeed(seed) {
  const normalized = Math.floor(Number.isFinite(seed) ? seed : 1369698973) >>> 0;
  currentSeed = normalized === 0 ? 1369698973 : normalized;
}
function getGameplaySeed() {
  return currentSeed;
}
function seededRandom() {
  currentSeed = currentSeed + 1831565813 >>> 0;
  let t = Math.imul(currentSeed ^ currentSeed >>> 15, 1 | currentSeed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function seededRange(min, max) {
  return min + (max - min) * seededRandom();
}
function seededInt(min, maxInclusive) {
  return Math.floor(min + seededRandom() * (maxInclusive - min + 1));
}
const activeGameplayRng = {
  next: () => seededRandom()
};
function getActiveGameplayRng() {
  return activeGameplayRng;
}
export {
  getActiveGameplayRng,
  getGameplaySeed,
  seededInt,
  seededRandom,
  seededRange,
  setGameplaySeed
};
