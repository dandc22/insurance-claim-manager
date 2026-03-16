import { z } from "zod"
import { eq, desc, and, count } from "drizzle-orm"
import { router, protectedProcedure, publicProcedure } from "../server"
import { notifications } from "@/lib/db/schema"

export const notificationsRouter = router({
  // Get user notifications
  list: publicProcedure
    .input(
      z.object({
        unreadOnly: z.boolean().optional(),
        limit: z.number().min(1).max(50).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user?.id) {
        return { notifications: [], unreadCount: 0 }
      }

      const conditions = [eq(notifications.userId, ctx.user.id)]

      if (input.unreadOnly) {
        conditions.push(eq(notifications.read, false))
      }

      const [userNotifications, unreadCount] = await Promise.all([
        ctx.db.query.notifications.findMany({
          where: and(...conditions),
          orderBy: [desc(notifications.createdAt)],
          limit: input.limit,
          with: {
            claim: {
              columns: {
                id: true,
                claimNumber: true,
              },
            },
          },
        }),
        ctx.db
          .select({ count: count() })
          .from(notifications)
          .where(and(eq(notifications.userId, ctx.user.id), eq(notifications.read, false)))
          .then((res) => res[0]?.count ?? 0),
      ])

      return {
        notifications: userNotifications,
        unreadCount,
      }
    }),

  // Mark notification as read
  markAsRead: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(notifications)
        .set({ read: true })
        .where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)))

      return { success: true }
    }),

  // Mark all notifications as read
  markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    await ctx.db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.userId, ctx.user.id))

    return { success: true }
  }),
})
