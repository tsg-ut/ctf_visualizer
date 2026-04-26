import { router, publicProcedure } from '../lib/trpc';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { Env } from '../lib/env';
import type { TeamInfo, ChallengeInfo, SolveInfo, ScoreHistoryPoint, TeamDetail } from '@ctf-visualizer/shared';

export const scoreboardRouter = router({
  // 全チーム取得（スコア順）
  getTeams: publicProcedure.query(async (): Promise<TeamInfo[]> => {
    const teams = await prisma.team.findMany({
      orderBy: { score: 'desc' },
    });
    return teams.map((t) => ({
      id: t.id,
      name: t.name,
      score: t.score,
      members: JSON.parse(t.members) as string[],
    }));
  }),

  // 全チャレンジ取得（カテゴリ→名前順）
  getChallenges: publicProcedure.query(async (): Promise<ChallengeInfo[]> => {
    if (new Date() < Env.CONTEST_START) {
      return [];
    }
    const challenges = await prisma.challenge.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return challenges.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      value: c.value,
      solves: c.solves,
    }));
  }),

  // 全Solve取得
  getSolves: publicProcedure.query(async (): Promise<SolveInfo[]> => {
    if (new Date() < Env.CONTEST_START) {
      return [];
    }
    const solves = await prisma.solve.findMany({
      orderBy: { date: 'asc' },
    });
    return solves.map((s) => ({
      id: s.id,
      teamId: s.teamId,
      challengeId: s.challengeId,
      userId: s.userId,
      userName: s.userName,
      date: s.date.toISOString(),
    }));
  }),

  // スコア推移取得
  getScoreHistory: publicProcedure.query(async (): Promise<ScoreHistoryPoint[]> => {
    const [solves, challenges, teams] = await Promise.all([
      prisma.solve.findMany({ orderBy: { date: 'asc' } }),
      prisma.challenge.findMany(),
      prisma.team.findMany(),
    ]);

    const challengeMap = new Map(challenges.map((c) => [c.id, c]));
    const teamScores = new Map<number, number>();
    const history: ScoreHistoryPoint[] = [];

    // 開始時の0点プロット
    const startTime = Env.CONTEST_START.toISOString();
    for (const team of teams) {
      history.push({
        teamId: team.id,
        score: 0,
        timestamp: startTime,
      });
      teamScores.set(team.id, 0);
    }

    // Solveごとの加算プロット
    for (const solve of solves) {
      const chal = challengeMap.get(solve.challengeId);
      if (!chal) continue;

      const prevScore = teamScores.get(solve.teamId) ?? 0;
      const newScore = prevScore + chal.value;
      teamScores.set(solve.teamId, newScore);

      history.push({
        teamId: solve.teamId,
        score: newScore,
        timestamp: solve.date.toISOString(),
      });
    }

    return history;
  }),

  // チーム詳細取得
  getTeamDetail: publicProcedure
    .input(z.object({ teamId: z.number() }))
    .query(async ({ input }): Promise<TeamDetail> => {
      const team = await prisma.team.findUnique({
        where: { id: input.teamId },
      });
      if (!team) {
        throw new Error(`Team ${input.teamId} not found`);
      }

      const isStarted = new Date() >= Env.CONTEST_START;

      const solves = isStarted 
        ? await prisma.solve.findMany({
            where: { teamId: input.teamId },
            orderBy: { date: 'asc' },
          })
        : [];

      const challenges = await prisma.challenge.findMany();
      const challengeMap = new Map(challenges.map(c => [c.id, c]));

      // カテゴリ別集計
      const categoryMap = new Map<string, { score: number; count: number }>();
      let currentScore = 0;
      const scoreHistory: ScoreHistoryPoint[] = [];

      // 開始時の0点
      scoreHistory.push({
        teamId: team.id,
        score: 0,
        timestamp: Env.CONTEST_START.toISOString()
      });

      for (const solve of solves) {
        const challenge = challengeMap.get(solve.challengeId);
        if (challenge) {
          const existing = categoryMap.get(challenge.category) ?? { score: 0, count: 0 };
          existing.score += challenge.value;
          existing.count += 1;
          categoryMap.set(challenge.category, existing);

          currentScore += challenge.value;
          scoreHistory.push({
            teamId: team.id,
            score: currentScore,
            timestamp: solve.date.toISOString()
          });
        }
      }

      const categoryBreakdown = Array.from(categoryMap.entries()).map(([category, data]) => ({
        category,
        score: data.score,
        count: data.count,
      }));

      return {
        team: {
          id: team.id,
          name: team.name,
          score: team.score,
          members: JSON.parse(team.members) as string[],
        },
        solves: solves.map((s) => ({
          id: s.id,
          teamId: s.teamId,
          challengeId: s.challengeId,
          userId: s.userId,
          userName: s.userName,
          date: s.date.toISOString(),
        })),
        categoryBreakdown,
        scoreHistory,
      };
    }),
});
