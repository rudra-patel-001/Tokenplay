export const GAME_TIERS = [
  { min: 0, reward: 0, label: 'No reward' },
  { min: 300, reward: 10, label: 'Bronze' },
  { min: 600, reward: 30, label: 'Silver' },
  { min: 800, reward: 60, label: 'Gold' },
  { min: 950, reward: 120, label: 'Platinum' },
];

export const GAME_REGISTRY = [
  {
    id: 'snake',
    name: 'Snake',
    category: 'Arcade',
    description: 'Guide the snake, collect food, and avoid collisions.',
    entryFee: 20,
    minSeconds: 20,
    tiers: GAME_TIERS,
    dailyEarnCap: 500,
    maxScorePerSecond: 100,
  },
  {
    id: '2048',
    name: '2048',
    category: 'Puzzle',
    description: 'Merge matching tiles to reach the highest tile.',
    entryFee: 20,
    minSeconds: 30,
    tiers: GAME_TIERS,
    dailyEarnCap: 500,
    maxScorePerSecond: 100,
  },
  {
    id: 'memory-match',
    name: 'Memory Match',
    category: 'Puzzle',
    description: 'Find matching pairs with as few attempts as possible.',
    entryFee: 20,
    minSeconds: 25,
    tiers: GAME_TIERS,
    dailyEarnCap: 400,
    maxScorePerSecond: 100,
  },
  {
    id: 'whack-a-mole',
    name: 'Whack-a-Mole',
    category: 'Arcade',
    description: 'Hit the target as many times as you can.',
    entryFee: 20,
    minSeconds: 20,
    tiers: GAME_TIERS,
    dailyEarnCap: 500,
    maxScorePerSecond: 100,
  },
  {
    id: 'reaction-timer',
    name: 'Reaction Timer',
    category: 'Skill',
    description: 'React quickly across five measured trials.',
    entryFee: 20,
    minSeconds: 10,
    tiers: GAME_TIERS,
    dailyEarnCap: 300,
    maxScorePerSecond: 100,
  },
  {
    id: 'timed-quiz',
    name: 'Timed Quiz',
    category: 'Skill',
    description: 'Answer five questions correctly before time runs out.',
    entryFee: 20,
    minSeconds: 30,
    tiers: GAME_TIERS,
    dailyEarnCap: 500,
    maxScorePerSecond: 100,
  },
  {
    id: 'tic-tac-toe',
    name: 'Tic-Tac-Toe vs Bot',
    category: 'Strategy',
    description: 'Outplay the bot. Draws earn a small reward; wins earn more.',
    entryFee: 20,
    minSeconds: 20,
    tiers: [
      { min: 0, reward: 0, label: 'Loss' },
      { min: 300, reward: 10, label: 'Draw' },
      { min: 950, reward: 120, label: 'Win' },
    ],
    dailyEarnCap: 300,
    maxScorePerSecond: 100,
  },
  {
    id: 'runner',
    name: 'Runner',
    category: 'Arcade',
    description: 'Jump over obstacles and keep your run going.',
    entryFee: 20,
    minSeconds: 20,
    tiers: GAME_TIERS,
    dailyEarnCap: 500,
    maxScorePerSecond: 100,
  },
];

export const getGameConfig = (gameId) =>
  GAME_REGISTRY.find((game) => game.id === gameId);

export function getRewardTier(game, score) {
  return [...game.tiers].reverse().find((tier) => score >= tier.min) || game.tiers[0];
}
