import { router } from '../lib/trpc';
import { scoreboardRouter } from './scoreboard';
import { notificationRouter } from './notification';
import { contestRouter } from './contest';

export const appRouter = router({
  scoreboard: scoreboardRouter,
  notification: notificationRouter,
  contest: contestRouter,
});

export type AppRouter = typeof appRouter;
