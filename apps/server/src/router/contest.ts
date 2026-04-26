import { router, publicProcedure } from '../lib/trpc';
import { Env } from '../lib/env';

export const contestRouter = router({
  getInfo: publicProcedure.query(() => {
    return {
      startTime: Env.CONTEST_START.toISOString(),
      endTime: Env.CONTEST_END.toISOString(),
      hasStarted: new Date() >= Env.CONTEST_START,
    };
  }),
});
