import { z } from "zod"
import { eq, desc, asc, and, or, ilike, sql, count } from "drizzle-orm"
import { router, protectedProcedure, publicProcedure } from "../server"
import {
  claims,
  claimAuditLog,
  users,
  notifications,
  type ClaimStatus,
  type ClaimPriority,
  type ClaimType,
} from "@/lib/db/schema"
import { v4 as uuidv4 } from "uuid"

const claimStatusValues = [
  "pending_review",
  "under_review",
  "assigned",
  "processing",
  "approved",
  "rejected",
  "info_requested",
] as const

const claimPriorityValues = ["low", "medium", "high", "urgent"] as const
const claimTypeValues = ["auto", "property", "health", "life", "liability"] as const

export const claimsRouter = router({
  // Get all claims with filtering and pagination
  list: publicProcedure
    .input(
      z.object({
        status: z.enum(claimStatusValues).optional(),
        priority: z.enum(claimPriorityValues).optional(),
        type: z.enum(claimTypeValues).optional(),
        search: z.string().optional(),
        assignedToMe: z.boolean().optional(),
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
        sortBy: z.enum(["createdAt", "priority", "amountClaimed"]).default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
      })
    )
    .query(async ({ ctx, input }) => {
      const { status, priority, type, search, assignedToMe, limit, offset, sortBy, sortOrder } = input

      const conditions = []

      if (status) {
        conditions.push(eq(claims.status, status))
      }
      if (priority) {
        conditions.push(eq(claims.priority, priority))
      }
      if (type) {
        conditions.push(eq(claims.claimType, type))
      }
      if (search) {
        conditions.push(
          or(
            ilike(claims.claimNumber, `%${search}%`),
            ilike(claims.policyholderName, `%${search}%`),
            ilike(claims.policyNumber, `%${search}%`)
          )
        )
      }
      if (assignedToMe && ctx.user?.id) {
        conditions.push(eq(claims.assignedTo, ctx.user.id))
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined

      const orderByColumn =
        sortBy === "priority"
          ? claims.priority
          : sortBy === "amountClaimed"
            ? claims.amountClaimed
            : claims.createdAt

      const orderBy = sortOrder === "asc" ? asc(orderByColumn) : desc(orderByColumn)

      const [claimsList, totalCount] = await Promise.all([
        ctx.db.query.claims.findMany({
          where: whereClause,
          orderBy: [orderBy],
          limit,
          offset,
          with: {
            assignee: {
              columns: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        }),
        ctx.db
          .select({ count: count() })
          .from(claims)
          .where(whereClause)
          .then((res) => res[0]?.count ?? 0),
      ])

      return {
        claims: claimsList,
        total: totalCount,
        hasMore: offset + claimsList.length < totalCount,
      }
    }),

  // Get single claim by ID
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const claim = await ctx.db.query.claims.findFirst({
        where: eq(claims.id, input.id),
        with: {
          assignee: {
            columns: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          attachments: {
            orderBy: (attachments, { desc }) => [desc(attachments.createdAt)],
            with: {
              uploader: {
                columns: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          auditLogs: {
            orderBy: (logs, { desc }) => [desc(logs.createdAt)],
            with: {
              user: {
                columns: {
                  id: true,
                  name: true,
                  image: true,
                },
              },
            },
          },
        },
      })

      if (!claim) {
        throw new Error("Claim not found")
      }

      return claim
    }),

  // Update claim status
  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        status: z.enum(claimStatusValues),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingClaim = await ctx.db.query.claims.findFirst({
        where: eq(claims.id, input.id),
      })

      if (!existingClaim) {
        throw new Error("Claim not found")
      }

      const oldStatus = existingClaim.status

      await ctx.db
        .update(claims)
        .set({
          status: input.status,
          updatedAt: new Date(),
        })
        .where(eq(claims.id, input.id))

      // Add audit log entry
      await ctx.db.insert(claimAuditLog).values({
        claimId: input.id,
        userId: ctx.user.id,
        action: "status_changed",
        oldValue: { status: oldStatus },
        newValue: { status: input.status },
        notes: input.notes,
      })

      return { success: true }
    }),

  // Assign claim to user
  assign: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        assigneeId: z.string().uuid().nullable(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingClaim = await ctx.db.query.claims.findFirst({
        where: eq(claims.id, input.id),
      })

      if (!existingClaim) {
        throw new Error("Claim not found")
      }

      const oldAssignee = existingClaim.assignedTo

      await ctx.db
        .update(claims)
        .set({
          assignedTo: input.assigneeId,
          status: input.assigneeId ? "assigned" : existingClaim.status,
          updatedAt: new Date(),
        })
        .where(eq(claims.id, input.id))

      // Add audit log entry
      await ctx.db.insert(claimAuditLog).values({
        claimId: input.id,
        userId: ctx.user.id,
        action: "assigned",
        oldValue: { assignedTo: oldAssignee },
        newValue: { assignedTo: input.assigneeId },
        notes: input.notes,
      })

      // Create notification for new assignee
      if (input.assigneeId) {
        await ctx.db.insert(notifications).values({
          userId: input.assigneeId,
          claimId: input.id,
          type: "assignment",
          title: "New Claim Assignment",
          message: `You have been assigned to claim ${existingClaim.claimNumber}`,
        })
      }

      return { success: true }
    }),

  // Approve claim
  approve: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        amountApproved: z.number().positive(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingClaim = await ctx.db.query.claims.findFirst({
        where: eq(claims.id, input.id),
      })

      if (!existingClaim) {
        throw new Error("Claim not found")
      }

      await ctx.db
        .update(claims)
        .set({
          status: "approved",
          amountApproved: input.amountApproved.toString(),
          updatedAt: new Date(),
        })
        .where(eq(claims.id, input.id))

      // Add audit log entries
      await ctx.db.insert(claimAuditLog).values([
        {
          claimId: input.id,
          userId: ctx.user.id,
          action: "status_changed",
          oldValue: { status: existingClaim.status },
          newValue: { status: "approved" },
          notes: input.notes,
        },
        {
          claimId: input.id,
          userId: ctx.user.id,
          action: "amount_updated",
          oldValue: { amountApproved: existingClaim.amountApproved },
          newValue: { amountApproved: input.amountApproved.toString() },
        },
      ])

      return { success: true }
    }),

  // Reject claim
  reject: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        notes: z.string().min(1, "Rejection reason is required"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingClaim = await ctx.db.query.claims.findFirst({
        where: eq(claims.id, input.id),
      })

      if (!existingClaim) {
        throw new Error("Claim not found")
      }

      await ctx.db
        .update(claims)
        .set({
          status: "rejected",
          updatedAt: new Date(),
        })
        .where(eq(claims.id, input.id))

      // Add audit log entry
      await ctx.db.insert(claimAuditLog).values({
        claimId: input.id,
        userId: ctx.user.id,
        action: "status_changed",
        oldValue: { status: existingClaim.status },
        newValue: { status: "rejected" },
        notes: input.notes,
      })

      return { success: true }
    }),

  // Request more information
  requestInfo: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        notes: z.string().min(1, "Please specify what information is needed"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingClaim = await ctx.db.query.claims.findFirst({
        where: eq(claims.id, input.id),
      })

      if (!existingClaim) {
        throw new Error("Claim not found")
      }

      await ctx.db
        .update(claims)
        .set({
          status: "info_requested",
          updatedAt: new Date(),
        })
        .where(eq(claims.id, input.id))

      // Add audit log entry
      await ctx.db.insert(claimAuditLog).values({
        claimId: input.id,
        userId: ctx.user.id,
        action: "status_changed",
        oldValue: { status: existingClaim.status },
        newValue: { status: "info_requested" },
        notes: input.notes,
      })

      return { success: true }
    }),

  // Add note to claim
  addNote: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        notes: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db.insert(claimAuditLog).values({
        claimId: input.id,
        userId: ctx.user.id,
        action: "note_added",
        notes: input.notes,
      })

      return { success: true }
    }),

  // Get dashboard stats
  getStats: publicProcedure.query(async ({ ctx }) => {
    const stats = await ctx.db
      .select({
        status: claims.status,
        count: count(),
        totalAmount: sql<string>`SUM(CAST(${claims.amountClaimed} AS DECIMAL))`,
      })
      .from(claims)
      .groupBy(claims.status)

    const priorityStats = await ctx.db
      .select({
        priority: claims.priority,
        count: count(),
      })
      .from(claims)
      .where(
        or(
          eq(claims.status, "pending_review"),
          eq(claims.status, "under_review"),
          eq(claims.status, "assigned"),
          eq(claims.status, "processing")
        )
      )
      .groupBy(claims.priority)

    const recentClaims = await ctx.db.query.claims.findMany({
      orderBy: [desc(claims.createdAt)],
      limit: 5,
      with: {
        assignee: {
          columns: {
            id: true,
            name: true,
          },
        },
      },
    })

    return {
      byStatus: stats,
      byPriority: priorityStats,
      recentClaims,
    }
  }),

  // Create new claim (for agents)
  create: protectedProcedure
    .input(
      z.object({
        policyNumber: z.string().min(1),
        policyholderName: z.string().min(1),
        policyholderEmail: z.string().email(),
        claimType: z.enum(["auto", "property", "health", "life", "liability"]),
        description: z.string().min(1),
        incidentDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
        amountClaimed: z.number().positive(),
        priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only agents and managers can create claims
      if (ctx.user?.role !== "agent" && ctx.user?.role !== "manager" && ctx.user?.role !== "admin") {
        throw new Error("Only agents, managers, and admins can create claims")
      }

      const claimNumber = `CLM-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      
      // Parse incident date
      let incidentDate: Date
      if (input.incidentDate.includes("T")) {
        incidentDate = new Date(input.incidentDate)
      } else {
        incidentDate = new Date(input.incidentDate + "T00:00:00Z")
      }

      const newClaim = await ctx.db
        .insert(claims)
        .values({
          id: uuidv4(),
          claimNumber,
          policyNumber: input.policyNumber,
          policyholderName: input.policyholderName,
          policyholderEmail: input.policyholderEmail,
          claimType: input.claimType as ClaimType,
          description: input.description,
          incidentDate,
          amountClaimed: input.amountClaimed.toString(),
          status: "pending_review",
          priority: input.priority as ClaimPriority,
          submittedBy: ctx.user.id,
        })
        .returning()

      // Create audit log entry
      await ctx.db.insert(claimAuditLog).values({
        claimId: newClaim[0].id,
        userId: ctx.user.id,
        action: "created",
        notes: `Claim created by ${ctx.user.role}`,
      })

      return newClaim[0]
    }),

  // Get claims by agent (claims they submitted or for policyholders they've worked with)
  getAgentClaims: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
        status: z.enum(claimStatusValues).optional(),
        sortBy: z.enum(["createdAt", "priority", "amountClaimed"]).default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new Error("Unauthorized")
      }

      const { limit, offset, status, sortBy, sortOrder } = input
      const conditions = []

      // Get all policyholders this agent has submitted claims for
      const agentClaims = await ctx.db
        .select({ policyholderEmail: claims.policyholderEmail })
        .from(claims)
        .where(eq(claims.submittedBy, ctx.user.id))
        .distinct()

      const policyholderEmails = agentClaims.map((c) => c.policyholderEmail)

      // Show claims submitted by this agent OR claims for policyholders they've worked with
      conditions.push(
        or(
          eq(claims.submittedBy, ctx.user.id),
          policyholderEmails.length > 0
            ? or(...policyholderEmails.map((email) => eq(claims.policyholderEmail, email)))
            : eq(claims.submittedBy, ctx.user.id)
        )
      )

      if (status) {
        conditions.push(eq(claims.status, status))
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined

      const orderByColumn =
        sortBy === "priority"
          ? claims.priority
          : sortBy === "amountClaimed"
            ? claims.amountClaimed
            : claims.createdAt

      const orderBy = sortOrder === "asc" ? asc(orderByColumn) : desc(orderByColumn)

      const [claimsList, totalCount] = await Promise.all([
        ctx.db.query.claims.findMany({
          where: whereClause,
          orderBy: [orderBy],
          limit,
          offset,
          with: {
            assignee: {
              columns: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        }),
        ctx.db
          .select({ count: count() })
          .from(claims)
          .where(whereClause)
          .then((res) => res[0]?.count ?? 0),
      ])

      return {
        claims: claimsList,
        total: totalCount,
        hasMore: offset + claimsList.length < totalCount,
      }
    }),
})
