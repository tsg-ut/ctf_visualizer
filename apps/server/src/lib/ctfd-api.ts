import { Env } from './env';
import { z } from 'zod';

// ===== CTFd API Response Schemas =====

const CTFdTeamSchema = z.object({
  id: z.number(),
  name: z.string(),
  score: z.number().optional().default(0),
  // members はチームリスト取得時には含まれないことが多い
  members: z.array(z.number()).optional().default([]),
}).passthrough(); // 余分なフィールドを許容

const CTFdChallengeSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: z.string(),
  value: z.number(),
  solves: z.number().optional().default(0),
}).passthrough();

// CTFd の solves レスポンスは user_id/team_id が直接入らず、
// user/team オブジェクトが入る形式
const CTFdSolveSchema = z.object({
  id: z.number(),
  challenge_id: z.number(),
  challenge: z.object({
    id: z.number(),
    name: z.string(),
    category: z.string(),
    value: z.number(),
  }).passthrough().optional(),
  // user_id は直接入る場合とuserオブジェクトのみの場合がある
  user_id: z.number().optional(),
  user: z.object({
    id: z.number(),
    name: z.string(),
  }).passthrough().optional(),
  // team_id も同様
  team_id: z.number().optional(),
  team: z.object({
    id: z.number(),
    name: z.string(),
  }).passthrough().optional(),
  date: z.string(),
  type: z.string().optional(),
}).passthrough();

// /teams/{id}/members は ID の配列を返す
const CTFdMemberIdsSchema = z.array(z.number());

// /api/v1/users/{id} のレスポンス
const CTFdUserSchema = z.object({
  id: z.number(),
  name: z.string(),
  team_id: z.number().nullable().optional(),
}).passthrough();

// リストレスポンス (meta/pagination含む)
const CTFdListResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean().optional(),
    data: z.array(dataSchema),
  }).passthrough();

const CTFdSingleResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean().optional(),
    data: dataSchema,
  }).passthrough();

// メンバーID一覧用レスポンス
const CTFdMemberIdsResponseSchema = z.object({
  success: z.boolean().optional(),
  data: CTFdMemberIdsSchema,
}).passthrough();

// ===== Types =====
export type CTFdTeam = z.infer<typeof CTFdTeamSchema>;
export type CTFdChallenge = z.infer<typeof CTFdChallengeSchema>;
export type CTFdSolve = z.infer<typeof CTFdSolveSchema>;
export type CTFdUser = z.infer<typeof CTFdUserSchema>;

// ===== API Client =====

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (Env.CTFD_API_TOKEN) {
    headers['Authorization'] = `Token ${Env.CTFD_API_TOKEN}`;
  }
  if (Env.CTFD_SESSION_COOKIE) {
    headers['Cookie'] = `session=${Env.CTFD_SESSION_COOKIE || ''}`;
  }
  return headers;
}

async function fetchApi<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const url = `${Env.CTFD_HOST}/api/v1${path}`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(`CTFd API error: ${res.status} ${res.statusText} for ${path}`);
  }
  const json = await res.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    console.error(`CTFd API validation error for ${path}:`, JSON.stringify(parsed.error.format(), null, 2));
    throw new Error(`CTFd API validation error for ${path}`);
  }
  return parsed.data;
}

// 全チーム取得
export async function fetchTeams(): Promise<CTFdTeam[]> {
  const response = await fetchApi(
    '/teams',
    CTFdListResponseSchema(CTFdTeamSchema)
  );
  return response.data;
}

// 特定チーム取得
export async function fetchTeam(teamId: number): Promise<CTFdTeam> {
  const response = await fetchApi(
    `/teams/${teamId}`,
    CTFdSingleResponseSchema(CTFdTeamSchema)
  );
  return response.data;
}

// チームのsolve一覧取得
export async function fetchTeamSolves(teamId: number): Promise<CTFdSolve[]> {
  const response = await fetchApi(
    `/teams/${teamId}/solves`,
    CTFdListResponseSchema(CTFdSolveSchema)
  );
  return response.data;
}

// チームのメンバーID一覧を取得し、個別にユーザー名を取得する
export async function fetchTeamMemberNames(teamId: number): Promise<string[]> {
  try {
    const response = await fetchApi(
      `/teams/${teamId}/members`,
      CTFdMemberIdsResponseSchema
    );
    const memberIds = response.data;

    // 各メンバーのユーザー情報を取得
    const names: string[] = [];
    for (const userId of memberIds) {
      try {
        const userResponse = await fetchApi(
          `/users/${userId}`,
          CTFdSingleResponseSchema(CTFdUserSchema)
        );
        names.push(userResponse.data.name);
      } catch {
        names.push(`User ${userId}`);
      }
    }
    return names;
  } catch {
    return [];
  }
}

// 全チャレンジ取得
export async function fetchChallenges(): Promise<CTFdChallenge[]> {
  const response = await fetchApi(
    '/challenges',
    CTFdListResponseSchema(CTFdChallengeSchema)
  );
  return response.data;
}

// スコアボード上位取得
export async function fetchScoreboardTop(count: number = 10): Promise<Record<string, unknown>> {
  const url = `${Env.CTFD_HOST}/api/v1/scoreboard/top/${count}`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(`CTFd API error: ${res.status} for scoreboard`);
  }
  return res.json();
}
