import { z } from "zod"
import { eq, desc } from "drizzle-orm"
import { router, protectedProcedure, publicProcedure } from "../server"
import { users } from "@/lib/db/schema"

export const usersRouter = router({
  // Get current user
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user?.id) {
      return null
    }

    const user = await ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.user.id),
    })

    return user
  }),

  // Get all users (for assignment dropdown)
  list: publicProcedure.query(async ({ ctx }) => {
    const allUsers = await ctx.db.query.users.findMany({
      orderBy: [desc(users.createdAt)],
      columns: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
      },
    })

    return allUsers
  }),

  // Get user by ID
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.db.query.users.findFirst({
        where: eq(users.id, input.id),
        columns: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      })

      return user
    }),
})
