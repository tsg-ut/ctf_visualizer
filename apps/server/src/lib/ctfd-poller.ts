import { prisma } from './prisma';
import { ee, Events } from './emitter';
import { fetchTeams, fetchTeamSolves, fetchTeamMemberNames, fetchChallenges } from './ctfd-api';
import type { SolveNotification } from '@ctf-visualizer/shared';

const POLLING_INTERVAL_MS = 5000;
const SCORE_HISTORY_INTERVAL_MS = 30000;

let isPolling = false;
let pollingIntervalId: NodeJS.Timeout | null = null;
let scoreHistoryIntervalId: NodeJS.Timeout | null = null;

// メンバー名はそこまで変わらないのでキャッシュ
let memberNamesCache = new Map<number, string[]>();
let memberNamesFetchedAt = 0;
const MEMBER_CACHE_TTL_MS = 60000; // 1分

/**
 * CTFd APIをポーリングし、新しいデータをDBに保存する。
 * 新規solveを検出した場合はイベントを発火する。
 */
async function pollCTFd(): Promise<void> {
  if (isPolling) return;
  isPolling = true;

  try {
    // 1. チャレンジとチームの情報を取り出す
    const [challenges, teams] = await Promise.all([
      fetchChallenges(),
      fetchTeams(),
    ]);

    // チャレンジ情報を同期しつつ、参照用にマップ化
    const challengeMap = new Map<number, typeof challenges[0]>();
    for (const challenge of challenges) {
      await prisma.challenge.upsert({
        where: { id: challenge.id },
        update: {
          name: challenge.name,
          category: challenge.category,
          value: challenge.value,
          solves: challenge.solves,
        },
        create: {
          id: challenge.id,
          name: challenge.name,
          category: challenge.category,
          value: challenge.value,
          solves: challenge.solves,
        },
      });
      challengeMap.set(challenge.id, challenge);
    }

    // 2. チームごとにループして情報を更新し、solvesを取得する
    for (const team of teams) {
      const memberNames = memberNamesCache.get(team.id) ?? [];

      // チーム情報を一旦同期（この時点のスコアは暫定）
      await prisma.team.upsert({
        where: { id: team.id },
        update: {
          name: team.name,
          members: JSON.stringify(memberNames),
        },
        create: {
          id: team.id,
          name: team.name,
          score: team.score ?? 0,
          members: JSON.stringify(memberNames),
        },
      });

      // そのチームの全正解(solves)を取得して新規チェックとスコア計算
      try {
        const ctfdSolves = await fetchTeamSolves(team.id);
        let calculatedScore = 0;

        for (const solve of ctfdSolves) {
          // 正解のみを対象とする
          if (solve.type && solve.type !== 'correct') continue;

          // スコア計算に加算
          if (solve.challenge) {
            calculatedScore += solve.challenge.value;
          }

          // 既存のsolveかDBをチェック
          const existing = await prisma.solve.findUnique({
            where: {
              teamId_challengeId: {
                teamId: team.id,
                challengeId: solve.challenge_id,
              },
            },
          });

          if (!existing) {
            // DBにない新規正解！
            const userId = solve.user_id ?? solve.user?.id ?? 0;
            const userName = solve.user?.name ?? `User ${userId}`;

            // DBに保存
            await prisma.solve.create({
              data: {
                teamId: team.id,
                challengeId: solve.challenge_id,
                userId,
                userName,
                date: new Date(solve.date),
              },
            });

            // チャレンジ情報があれば通知を発火
            const challengeInfo = challengeMap.get(solve.challenge_id);
            if (challengeInfo) {
              const notification: SolveNotification = {
                challengeName: challengeInfo.name,
                challengeCategory: challengeInfo.category,
                challengeValue: challengeInfo.value,
                teamId: team.id,
                teamName: team.name,
                userName,
              };
              console.log(
                `[POLLER] 🚩 New solve: ${team.name} solved ${challengeInfo.name} (+${challengeInfo.value}pts)`
              );
              ee.emit(Events.NEW_SOLVE, notification);
            }
          }
        }

        // 算出された正確なスコアでチーム情報を更新
        await prisma.team.update({
          where: { id: team.id },
          data: { score: calculatedScore },
        });

      } catch (err) {
        console.error(`[POLLER] Failed to fetch/calculate solves for team ${team.id}:`, err instanceof Error ? err.message : err);
      }
    }

    // 3. メンバー名キャッシュの更新（1分に1回）
    const now = Date.now();
    if (now - memberNamesFetchedAt > MEMBER_CACHE_TTL_MS) {
      for (const team of teams) {
        try {
          const names = await fetchTeamMemberNames(team.id);
          memberNamesCache.set(team.id, names);
        } catch {
          // メンバー取得に失敗してもスキップ
        }
      }
      memberNamesFetchedAt = now;
    }

    console.log(`[POLLER] ✅ Poll complete: ${teams.length} teams, ${challenges.length} challenges`);
  } catch (err) {
    console.error('[POLLER] Polling error:', err instanceof Error ? err.message : err);
  } finally {
    isPolling = false;
  }
}

/**
 * 全チームのスコア履歴をスナップショットとして保存する。
 */
async function recordScoreHistory(): Promise<void> {
  try {
    const teams = await prisma.team.findMany();
    const now = new Date();
    for (const team of teams) {
      await prisma.scoreHistory.create({
        data: {
          teamId: team.id,
          score: team.score,
          timestamp: now,
        },
      });
    }
  } catch (err) {
    console.error('[POLLER] Score history recording error:', err);
  }
}

/**
 * ポーリングを開始する。
 */
export function startPolling(): void {
  if (pollingIntervalId) {
    console.warn('[POLLER] Already polling, stopping first...');
    stopPolling();
  }

  console.log(`[POLLER] Starting CTFd polling every ${POLLING_INTERVAL_MS}ms`);

  // 初回即時実行
  pollCTFd();
  pollingIntervalId = setInterval(pollCTFd, POLLING_INTERVAL_MS);

  // スコア履歴の記録
  recordScoreHistory();
  scoreHistoryIntervalId = setInterval(recordScoreHistory, SCORE_HISTORY_INTERVAL_MS);
}

/**
 * ポーリングを停止する。
 */
export function stopPolling(): void {
  if (pollingIntervalId) {
    clearInterval(pollingIntervalId);
    pollingIntervalId = null;
  }
  if (scoreHistoryIntervalId) {
    clearInterval(scoreHistoryIntervalId);
    scoreHistoryIntervalId = null;
  }
  console.log('[POLLER] Polling stopped.');
}
