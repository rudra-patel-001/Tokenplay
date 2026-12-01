import { mockDb } from './mockDb';

const ROUND_DURATION_MS = 30000;
const FAKE_IDS = ['U***482', 'K***913', 'R***204', 'M***771', 'A***539', 'T***618', 'S***840'];
const GAME_NAMES = ['CoinFlip', 'NumberPredict', 'SpinWheel', 'HigherLower'];

class MockSocketEngine {
  constructor() {
    this.listeners = new Map();
    this.connected = false;
    this.roundCounter = 8842;
    this.currentRound = this.createRound();
    this.roundTimer = null;
    this.tickerTimer = null;
  }

  createRound() {
    this.roundCounter += 1;
    return {
      roundId: `RND-${this.roundCounter}`,
      gameId: 'number-predict',
      endsAt: new Date(Date.now() + ROUND_DURATION_MS).toISOString(),
      status: 'open',
    };
  }

  connect() {
    if (this.connected) return;
    this.connected = true;
    this.emitLocal('connect', { status: 'connected' });

    this.roundTimer = setInterval(() => {
      const finishedRoundId = this.currentRound.roundId;
      const winningNumber = Math.floor(Math.random() * 10);
      const userWinners = mockDb.settleRound(finishedRoundId, winningNumber);

      const simulatedWinners = [
        ...userWinners.map((w) => ({ maskedId: w.maskedId, payout: w.payout })),
        {
          maskedId: FAKE_IDS[Math.floor(Math.random() * FAKE_IDS.length)],
          payout: (Math.floor(Math.random() * 8) + 2) * 50,
        },
      ];

      this.emitLocal('round:result', {
        roundId: finishedRoundId,
        result: winningNumber,
        winners: simulatedWinners,
      });

      this.currentRound = this.createRound();
      this.emitLocal('round:new', this.currentRound);
    }, ROUND_DURATION_MS);

    this.tickerTimer = setInterval(() => {
      const winner = {
        id: `win_${Date.now()}`,
        maskedId: FAKE_IDS[Math.floor(Math.random() * FAKE_IDS.length)],
        game: GAME_NAMES[Math.floor(Math.random() * GAME_NAMES.length)],
        payout: [40, 100, 150, 200, 250, 500][Math.floor(Math.random() * 6)],
      };
      this.emitLocal('winner:update', winner);
    }, 4500);
  }

  disconnect() {
    this.connected = false;
    clearInterval(this.roundTimer);
    clearInterval(this.tickerTimer);
    this.roundTimer = null;
    this.tickerTimer = null;
  }

  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(handler);
  }

  off(event, handler) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(handler);
    }
  }

  emitLocal(event, payload) {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    handlers.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[mockSocket] Error in ${event} handler:`, err);
      }
    });
  }

  getCurrentRound() {
    if (new Date(this.currentRound.endsAt).getTime() <= Date.now()) {
      this.currentRound = this.createRound();
    }
    return { ...this.currentRound };
  }
}

export const mockSocket = new MockSocketEngine();