import { z } from 'zod';

// ===== Team =====
export const TeamInfoSchema = z.object({
  id: z.number(),
  name: z.string(),
  score: z.number(),
  members: z.array(z.string()),
});
export type TeamInfo = z.infer<typeof TeamInfoSchema>;

// ===== Challenge =====
export const ChallengeInfoSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: z.string(),
  value: z.number(),
  solves: z.number(),
});
export type ChallengeInfo = z.infer<typeof ChallengeInfoSchema>;

// ===== Solve =====
export const SolveInfoSchema = z.object({
  id: z.number(),
  teamId: z.number(),
  challengeId: z.number(),
  userId: z.number(),
  userName: z.string(),
  date: z.string(),
});
export type SolveInfo = z.infer<typeof SolveInfoSchema>;

// ===== Score History =====
export const ScoreHistoryPointSchema = z.object({
  teamId: z.number(),
  score: z.number(),
  timestamp: z.string(),
});
export type ScoreHistoryPoint = z.infer<typeof ScoreHistoryPointSchema>;

// ===== Notification =====
export const SolveNotificationSchema = z.object({
  challengeName: z.string(),
  challengeCategory: z.string(),
  challengeValue: z.number(),
  teamId: z.number(),
  teamName: z.string(),
  userName: z.string(),
});
export type SolveNotification = z.infer<typeof SolveNotificationSchema>;

// ===== Scoreboard (aggregated) =====
export const ScoreboardDataSchema = z.object({
  teams: z.array(TeamInfoSchema),
  challenges: z.array(ChallengeInfoSchema),
  solves: z.array(SolveInfoSchema),
  scoreHistory: z.array(ScoreHistoryPointSchema),
});
export type ScoreboardData = z.infer<typeof ScoreboardDataSchema>;

// ===== Team Detail (with category breakdown) =====
export const TeamDetailSchema = z.object({
  team: TeamInfoSchema,
  solves: z.array(SolveInfoSchema),
  categoryBreakdown: z.array(
    z.object({
      category: z.string(),
      score: z.number(),
      count: z.number(),
    })
  ),
  scoreHistory: z.array(ScoreHistoryPointSchema),
});
export type TeamDetail = z.infer<typeof TeamDetailSchema>;
