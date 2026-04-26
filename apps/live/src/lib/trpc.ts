import {
  createTRPCClient,
  httpBatchLink,
  createWSClient,
  wsLink,
  splitLink,
} from "@trpc/client";
import type { AppRouter } from "@ctf-visualizer/server/router";

const TRPC_URL =
  process.env.NEXT_PUBLIC_TRPC_URL ?? "http://127.0.0.1:4000/trpc";
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://127.0.0.1:4000";

function getWSClient() {
  if (typeof window === "undefined") return null;
  return createWSClient({ url: WS_URL });
}

export const trpc = createTRPCClient<AppRouter>({
  links: [
    typeof window !== "undefined"
      ? splitLink({
          condition: (op) => op.type === "subscription",
          true: wsLink({ client: getWSClient()! }),
          false: httpBatchLink({ url: TRPC_URL }),
        })
      : httpBatchLink({ url: TRPC_URL }),
  ],
});

export async function fetchAllData() {
  const [teams, challenges, solves, scoreHistory] = await Promise.all([
    trpc.scoreboard.getTeams.query(),
    trpc.scoreboard.getChallenges.query(),
    trpc.scoreboard.getSolves.query(),
    trpc.scoreboard.getScoreHistory.query(),
  ]);
  return { teams, challenges, solves, scoreHistory };
}
