import { maskId } from '../../utils/maskId';
import { GAME_REGISTRY, getRewardTier } from '../../games/registry';

const DB_STORAGE_KEY = 'tp_mock_state_v1';

const SPIN_PRIZES = [50, 100, 25, 250, 75, 500, 10, 150];
const SPIN_COOLDOWN_MS = 12 * 60 * 60 * 1000; // 12 hours

function delay(min = 300, max = 750) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeSimulateError(probability = 0.03) {
  if (Math.random() < probability) {
    throw new Error('Temporary server hiccup. Please retry.');
  }
}

function defaultState() {
  const demoUserId = 'USR90421';
  return {
    users: [
      {
        id: demoUserId,
        name: 'Alex Rivera',
        email: 'demo@tokenplay.app',
        password: 'Password1!',
        inviteCode: 'PLAY100',
        usedInvite: false,
        invitedCount: 3,
        bonusEarned: 300,
        nextSpinAt: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
      },
    ],
    wallets: {
      [demoUserId]: {
        balance: 1250,
        history: [
          {
            id: 'tx_1003',
            amount: 250,
            type: 'won',
            note: 'CoinFlip win (2x)',
            createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
          },
          {
            id: 'tx_1002',
            amount: 100,
            type: 'bonus',
            note: 'Friend referral bonus',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          },
          {
            id: 'tx_1001',
            amount: 1000,
            type: 'bonus',
            note: 'Signup bonus',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
          },
        ],
      },
    },
    sessions: {},
    pendingRoundBets: [],
    higherLowerState: {},
    gameSessions: {},
    gameStats: {},
    roundHistory: [
      { roundId: 'RND-8841', result: 7, parity: 'Big', endsAt: new Date(Date.now() - 60000).toISOString() },
      { roundId: 'RND-8840', result: 2, parity: 'Small', endsAt: new Date(Date.now() - 90000).toISOString() },
      { roundId: 'RND-8839', result: 9, parity: 'Big', endsAt: new Date(Date.now() - 120000).toISOString() },
      { roundId: 'RND-8838', result: 4, parity: 'Small', endsAt: new Date(Date.now() - 150000).toISOString() },
    ],
  };
}

function loadState() {
  try {
    const raw = sessionStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      saved.gameSessions = saved.gameSessions || {};
      saved.gameStats = saved.gameStats || {};
      return saved;
    }
  } catch {
    // Fallback to clean state
  }
  const initial = defaultState();
  saveState(initial);
  return initial;
}

function saveState(state) {
  try {
    sessionStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota issues in memory-only environments
  }
}

let state = loadState();

function appendLedger(userId, { amount, type, note }) {
  const wallet = state.wallets[userId];
  wallet.history.unshift({
    id: `tx_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    amount,
    type,
    note,
    createdAt: new Date().toISOString(),
  });
  if (wallet.history.length > 100) {
    wallet.history.length = 100;
  }
}

function requireUser(token) {
  if (!token) throw new Error('Unauthorized. Please log in.');
  let userId = state.sessions[token];
  if (!userId && token.startsWith('mock_tok_')) {
    userId = token.replace('mock_tok_', '');
    state.sessions[token] = userId;
  }
  const user = state.users.find((u) => u.id === userId);
  if (!user) throw new Error('Session expired. Please log in again.');
  return user;
}

function sanitizeUser(user) {
  return {
    id: user.id,
    maskedId: maskId(user.id),
    name: user.name,
    email: user.email,
    inviteCode: user.inviteCode,
    createdAt: user.createdAt,
  };
}

export const mockDb = {
  async register({ name, email, password, inviteCode }) {
    await delay();
    const normalizedEmail = email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const userId = `USR${Math.floor(10000 + Math.random() * 89999)}`;
    const generatedCode = `${name.replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'PLAY'}${Math.floor(100 + Math.random() * 899)}`;

    const newUser = {
      id: userId,
      name: name.trim(),
      email: normalizedEmail,
      password,
      inviteCode: generatedCode,
      usedInvite: false,
      invitedCount: 0,
      bonusEarned: 0,
      nextSpinAt: null,
      createdAt: new Date().toISOString(),
    };

    state.users.push(newUser);
    state.wallets[userId] = {
      balance: 1000,
      history: [
        {
          id: `tx_${Date.now()}`,
          amount: 1000,
          type: 'bonus',
          note: 'Signup bonus',
          createdAt: new Date().toISOString(),
        },
      ],
    };

    const trimmedInvite = (inviteCode || '').trim().toUpperCase();
    if (trimmedInvite) {
      const inviter = state.users.find(
        (u) => u.inviteCode.toUpperCase() === trimmedInvite && u.id !== userId
      );
      if (!inviter) {
        throw new Error('Invalid invite code. Leave blank or enter a valid code.');
      }
      newUser.usedInvite = true;
      state.wallets[userId].balance += 100;
      appendLedger(userId, {
        amount: 100,
        type: 'bonus',
        note: `Invite bonus (${trimmedInvite})`,
      });

      inviter.invitedCount += 1;
      inviter.bonusEarned += 100;
      state.wallets[inviter.id].balance += 100;
      appendLedger(inviter.id, {
        amount: 100,
        type: 'bonus',
        note: `Referral reward (${maskId(userId)})`,
      });
    }

    const token = `mock_tok_${userId}`;
    state.sessions[token] = userId;
    saveState(state);

    return { user: sanitizeUser(newUser), token };
  },

  async login({ email, password }) {
    await delay();
    const normalizedEmail = email.trim().toLowerCase();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    const token = `mock_tok_${user.id}`;
    state.sessions[token] = user.id;
    saveState(state);
    return { user: sanitizeUser(user), token };
  },

  async getMe(token) {
    await delay(150, 300);
    const user = requireUser(token);
    return { user: sanitizeUser(user) };
  },

  async getWallet(token) {
    await delay(250, 500);
    maybeSimulateError(0.02);
    const user = requireUser(token);
    const wallet = state.wallets[user.id];
    return {
      balance: wallet.balance,
      history: [...wallet.history],
    };
  },

  async startGameSession(token, gameId, mode = 'paid') {
    await delay(120, 240);
    const user = requireUser(token);
    const game = GAME_REGISTRY.find((item) => item.id === gameId);
    if (!game) throw new Error('Game not found.');
    if (mode !== 'paid' && mode !== 'practice') {
      throw new Error('Invalid game mode.');
    }

    const wallet = state.wallets[user.id];
    if (mode === 'practice') {
      return {
        sessionId: null,
        mode,
        entryFee: 0,
        newBalance: wallet.balance,
      };
    }
    if (wallet.balance < game.entryFee) {
      throw new Error('Not enough tokens. Claim your daily bonus or invite a friend.');
    }

    const sessionId = `gs_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    wallet.balance -= game.entryFee;
    appendLedger(user.id, {
      amount: -game.entryFee,
      type: 'spent',
      note: `${game.name} entry fee`,
    });
    state.gameSessions[sessionId] = {
      id: sessionId,
      userId: user.id,
      gameId,
      mode,
      entryFee: game.entryFee,
      startedAt: new Date().toISOString(),
      status: 'active',
    };
    if (!state.gameStats[user.id]) state.gameStats[user.id] = {};
    const gameStats = state.gameStats[user.id];
    if (!gameStats[gameId]) {
      gameStats[gameId] = { plays: 0, bestScore: 0, tokensSpent: 0, tokensEarned: 0 };
    }
    gameStats[gameId].plays += 1;
    gameStats[gameId].tokensSpent += game.entryFee;
    saveState(state);

    return {
      sessionId,
      mode,
      entryFee: game.entryFee,
      newBalance: wallet.balance,
    };
  },

  async finishGameSession(token, gameId, sessionId, rawScore) {
    await delay(100, 220);
    const user = requireUser(token);
    const game = GAME_REGISTRY.find((item) => item.id === gameId);
    if (!game) throw new Error('Game not found.');
    const session = state.gameSessions[sessionId];
    if (!session || session.userId !== user.id || session.gameId !== gameId) {
      throw new Error('Game session not found.');
    }
    if (session.status !== 'active') {
      throw new Error('This game session has already been completed.');
    }

    const score = Number(rawScore);
    if (!Number.isInteger(score) || score < 0 || score > 1000) {
      throw new Error('Score must be a whole number between 0 and 1,000.');
    }
    const elapsedSeconds = Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000);
    if (elapsedSeconds < game.minSeconds) {
      throw new Error(`Play for at least ${game.minSeconds} seconds before finishing.`);
    }
    if (score > elapsedSeconds * game.maxScorePerSecond) {
      throw new Error('Score is outside the allowed performance range.');
    }

    const tier = getRewardTier(game, score);
    const today = new Date().toISOString().slice(0, 10);
    const earnedToday = Object.values(state.gameSessions)
      .filter((item) => (
        item.userId === user.id &&
        item.gameId === gameId &&
        item.status === 'completed' &&
        item.finishedAt.slice(0, 10) === today
      ))
      .reduce((total, item) => total + item.reward, 0);
    const reward = Math.min(tier.reward, Math.max(0, game.dailyEarnCap - earnedToday));
    const wallet = state.wallets[user.id];
    wallet.balance += reward;
    if (reward > 0) {
      appendLedger(user.id, {
        amount: reward,
        type: 'won',
        note: `${game.name} performance reward`,
      });
    }

    session.status = 'completed';
    session.finishedAt = new Date().toISOString();
    session.score = score;
    session.tier = tier.label;
    session.reward = reward;

    const gameStats = state.gameStats[user.id][gameId];
    gameStats.bestScore = Math.max(gameStats.bestScore, score);
    gameStats.tokensEarned += reward;
    saveState(state);

    return {
      score,
      tier: tier.label,
      reward,
      net: reward - session.entryFee,
      entryFee: session.entryFee,
      newBalance: wallet.balance,
      dailyEarned: earnedToday + reward,
      dailyEarnCap: game.dailyEarnCap,
    };
  },

  async getGameStats(token) {
    await delay(100, 200);
    const user = requireUser(token);
    const today = new Date().toISOString().slice(0, 10);
    return Object.fromEntries(GAME_REGISTRY.map((game) => {
      const stats = state.gameStats[user.id]?.[game.id] || {
        plays: 0,
        bestScore: 0,
        tokensSpent: 0,
        tokensEarned: 0,
      };
      const dailyEarned = Object.values(state.gameSessions)
        .filter((item) => (
          item.userId === user.id &&
          item.gameId === game.id &&
          item.status === 'completed' &&
          item.finishedAt.slice(0, 10) === today
        ))
        .reduce((total, item) => total + item.reward, 0);
      return [game.id, {
        ...stats,
        net: stats.tokensEarned - stats.tokensSpent,
        dailyEarned,
        dailyEarnCap: game.dailyEarnCap,
      }];
    }));
  },

  async getDailyBonusStatus(token) {
    await delay(80, 160);
    const user = requireUser(token);
    const nextClaimAt = user.nextDailyBonusAt || null;
    return {
      amount: 100,
      nextClaimAt,
      available: !nextClaimAt || new Date(nextClaimAt).getTime() <= Date.now(),
    };
  },

  async claimDailyBonus(token) {
    await delay(120, 220);
    const user = requireUser(token);
    const now = Date.now();
    if (user.nextDailyBonusAt && new Date(user.nextDailyBonusAt).getTime() > now) {
      throw new Error('Daily bonus is not ready yet.');
    }
    const amount = 100;
    const wallet = state.wallets[user.id];
    wallet.balance += amount;
    user.nextDailyBonusAt = new Date(now + 24 * 60 * 60 * 1000).toISOString();
    appendLedger(user.id, {
      amount,
      type: 'bonus',
      note: 'Daily free token refill',
    });
    saveState(state);
    return {
      amount,
      newBalance: wallet.balance,
      nextClaimAt: user.nextDailyBonusAt,
    };
  },

  async placeBet(token, gameId, { choice, amount, roundId }) {
    await delay(320, 720);
    maybeSimulateError(0.03);
    const user = requireUser(token);
    const wallet = state.wallets[user.id];
    const stake = Math.floor(Number(amount));

    if (!Number.isFinite(stake) || stake <= 0) {
      throw new Error('Bet amount must be at least 1 token.');
    }
    if (stake > wallet.balance) {
      throw new Error('Insufficient token balance.');
    }

    if (gameId === 'coin-flip') {
      if (choice !== 'heads' && choice !== 'tails') {
        throw new Error('Choose heads or tails.');
      }
      wallet.balance = Math.max(0, wallet.balance - stake);
      appendLedger(user.id, {
        amount: -stake,
        type: 'spent',
        note: `CoinFlip stake (${choice})`,
      });

      const outcome = Math.random() < 0.5 ? 'heads' : 'tails';
      const won = outcome === choice;
      const payout = won ? stake * 2 : 0;

      if (won) {
        wallet.balance += payout;
        appendLedger(user.id, {
          amount: payout,
          type: 'won',
          note: `CoinFlip win (${outcome})`,
        });
      }

      saveState(state);
      return { result: outcome, won, payout, newBalance: wallet.balance };
    }

    if (gameId === 'higher-lower') {
      if (choice !== 'higher' && choice !== 'lower') {
        throw new Error('Choose higher or lower.');
      }
      const prevSession = state.higherLowerState[user.id] || {
        currentCard: Math.floor(Math.random() * 11) + 2,
        streak: 0,
      };

      wallet.balance = Math.max(0, wallet.balance - stake);
      appendLedger(user.id, {
        amount: -stake,
        type: 'spent',
        note: `Higher/Lower stake (${choice})`,
      });

      let nextCard = Math.floor(Math.random() * 13) + 1;
      if (nextCard === prevSession.currentCard) {
        nextCard = nextCard === 13 ? 12 : nextCard + 1;
      }

      const won =
        (choice === 'higher' && nextCard > prevSession.currentCard) ||
        (choice === 'lower' && nextCard < prevSession.currentCard);

      const newStreak = won ? prevSession.streak + 1 : 0;
      const multiplier = won ? Number((1.8 + Math.min(newStreak * 0.1, 0.7)).toFixed(2)) : 0;
      const payout = won ? Math.floor(stake * multiplier) : 0;

      if (won) {
        wallet.balance += payout;
        appendLedger(user.id, {
          amount: payout,
          type: 'won',
          note: `Higher/Lower win (${multiplier}x)`,
        });
      }

      state.higherLowerState[user.id] = {
        currentCard: nextCard,
        streak: newStreak,
      };
      saveState(state);

      return {
        result: {
          previousCard: prevSession.currentCard,
          nextCard,
          streak: newStreak,
        },
        won,
        payout,
        newBalance: wallet.balance,
      };
    }

    if (gameId === 'number-predict') {
      if (!roundId) {
        throw new Error('Active round ID is required.');
      }
      wallet.balance = Math.max(0, wallet.balance - stake);
      appendLedger(user.id, {
        amount: -stake,
        type: 'spent',
        note: `NumberPredict entry (${choice})`,
      });

      state.pendingRoundBets.push({
        id: `rb_${Date.now()}_${Math.random()}`,
        userId: user.id,
        roundId,
        choice: String(choice),
        stake,
      });
      saveState(state);

      return {
        result: 'locked',
        won: false,
        payout: 0,
        newBalance: wallet.balance,
      };
    }

    throw new Error(`Unsupported game: ${gameId}`);
  },

  settleRound(roundId, winningNumber) {
    const parity = winningNumber >= 5 ? 'Big' : 'Small';
    const settledWinners = [];

    const remaining = [];
    for (const ticket of state.pendingRoundBets) {
      if (ticket.roundId !== roundId) {
        remaining.push(ticket);
        continue;
      }
      const isExactNumber = ticket.choice === String(winningNumber);
      const isParityMatch =
        ticket.choice.toLowerCase() === parity.toLowerCase();

      if (isExactNumber || isParityMatch) {
        const multiplier = isExactNumber ? 8 : 2;
        const payout = ticket.stake * multiplier;
        const wallet = state.wallets[ticket.userId];
        if (wallet) {
          wallet.balance += payout;
          appendLedger(ticket.userId, {
            amount: payout,
            type: 'won',
            note: `NumberPredict win (#${winningNumber} / ${parity})`,
          });
        }
        settledWinners.push({
          userId: ticket.userId,
          maskedId: maskId(ticket.userId),
          payout,
        });
      }
    }

    state.pendingRoundBets = remaining;
    state.roundHistory.unshift({
      roundId,
      result: winningNumber,
      parity,
      endsAt: new Date().toISOString(),
    });
    if (state.roundHistory.length > 15) {
      state.roundHistory.length = 15;
    }
    saveState(state);
    return settledWinners;
  },

  getRoundHistory() {
    return [...state.roundHistory];
  },

  async spinWheel(token) {
    await delay(350, 650);
    const user = requireUser(token);
    const now = Date.now();
    if (user.nextSpinAt && new Date(user.nextSpinAt).getTime() > now) {
      throw new Error('Daily spin is still cooling down.');
    }

    const sliceIndex = Math.floor(Math.random() * SPIN_PRIZES.length);
    const prize = SPIN_PRIZES[sliceIndex];
    const wallet = state.wallets[user.id];
    wallet.balance += prize;
    appendLedger(user.id, {
      amount: prize,
      type: 'bonus',
      note: `Daily Spin Wheel reward`,
    });

    user.nextSpinAt = new Date(now + SPIN_COOLDOWN_MS).toISOString();
    saveState(state);

    return {
      sliceIndex,
      prize,
      newBalance: wallet.balance,
      nextSpinAt: user.nextSpinAt,
    };
  },

  async getSpinStatus(token) {
    await delay(150, 300);
    const user = requireUser(token);
    return {
      prizes: SPIN_PRIZES,
      nextSpinAt: user.nextSpinAt,
    };
  },

  async getLeaderboard(token, period = 'daily') {
    await delay(300, 600);
    maybeSimulateError(0.02);
    const currentUser = requireUser(token);
    const currentBalance = state.wallets[currentUser.id]?.balance || 1000;
    const scale = period === 'weekly' ? 4 : 1;

    const synthetic = [
      { id: 'USR41820', score: 4850 * scale },
      { id: 'USR77219', score: 4210 * scale },
      { id: 'USR10934', score: 3890 * scale },
      { id: 'USR63512', score: 3420 * scale },
      { id: 'USR88401', score: 2980 * scale },
      { id: 'USR52093', score: 2540 * scale },
      { id: 'USR31948', score: 2190 * scale },
      { id: 'USR94012', score: 1860 * scale },
      { id: 'USR26745', score: 1510 * scale },
    ];

    const combined = [
      ...synthetic,
      { id: currentUser.id, score: currentBalance * scale },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((entry, index) => ({
        rank: index + 1,
        maskedId: maskId(entry.id),
        score: entry.score,
        isCurrentUser: entry.id === currentUser.id,
      }));

    return combined;
  },

  async getReferral(token) {
    await delay(250, 450);
    const user = requireUser(token);
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://tokenplay.app';
    return {
      code: user.inviteCode,
      link: `${origin}/register?inviteCode=${encodeURIComponent(user.inviteCode)}`,
      invitedCount: user.invitedCount,
      bonusEarned: user.bonusEarned,
    };
  },
};