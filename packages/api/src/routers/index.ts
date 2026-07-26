import { protectedProcedure, publicProcedure, router } from "../index";
import { communityRouter } from "./community";
import { profileRouter } from "./profile";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
  profile: profileRouter,
  community: communityRouter,
});
export type AppRouter = typeof appRouter;
