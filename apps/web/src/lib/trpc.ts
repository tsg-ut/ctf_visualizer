import { createTRPCClient, httpBatchLink, createWSClient, wsLink, splitLink } from '@trpc/client';
import type { AppRouter } from '@ctf-visualizer/server/router';

const TRPC_URL = process.env.NEXT_PUBLIC_TRPC_URL ?? 'http://localhost:4000/trpc';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:4000';

// WebSocket クライアント（ブラウザでのみ初期化）
function getWSClient() {
  if (typeof window === 'undefined') return null;
  return createWSClient({ url: WS_URL });
}

// tRPC vanilla client
export const trpc = createTRPCClient<AppRouter>({
  links: [
    typeof window !== 'undefined'
      ? splitLink({
          condition: (op) => op.type === 'subscription',
          true: wsLink({ client: getWSClient()! }),
          false: httpBatchLink({ url: TRPC_URL }),
        })
      : httpBatchLink({ url: TRPC_URL }),
  ],
});

// データ取得用のヘルパー
export async function fetchScoreboardData() {
  const [teams, challenges, solves, scoreHistory] = await Promise.all([
    trpc.scoreboard.getTeams.query(),
    trpc.scoreboard.getChallenges.query(),
    trpc.scoreboard.getSolves.query(),
    trpc.scoreboard.getScoreHistory.query(),
  ]);
  return { teams, challenges, solves, scoreHistory };
}
