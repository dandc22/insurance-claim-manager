import { router } from "./server"
import { claimsRouter } from "./routers/claims"
import { usersRouter } from "./routers/users"
import { notificationsRouter } from "./routers/notifications"

export const appRouter = router({
  claims: claimsRouter,
  users: usersRouter,
  notifications: notificationsRouter,
})

export type AppRouter = typeof appRouter
