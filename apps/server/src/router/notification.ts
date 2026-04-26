import { router, publicProcedure } from '../lib/trpc';
import { ee, Events } from '../lib/emitter';
import { observable } from '@trpc/server/observable';
import type { SolveNotification } from '@ctf-visualizer/shared';

export const notificationRouter = router({
  // 新規solve通知のWebSocket Subscription
  onSolve: publicProcedure.subscription(() => {
    return observable<SolveNotification>((emit) => {
      const onNewSolve = (notification: SolveNotification) => {
        emit.next(notification);
      };

      ee.on(Events.NEW_SOLVE, onNewSolve);

      return () => {
        ee.off(Events.NEW_SOLVE, onNewSolve);
      };
    });
  }),
});
