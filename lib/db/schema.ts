import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  integer,
  decimal,
  boolean,
  jsonb,
  pgEnum,
  primaryKey,
  date,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"

// Enums
export const userRoleEnum = pgEnum("user_role", ["assistant", "manager", "admin", "agent"])
export const claimTypeEnum = pgEnum("claim_type", ["auto", "property", "health", "life", "liability"])
export const claimStatusEnum = pgEnum("claim_status", [
  "pending_review",
  "under_review",
  "assigned",
  "processing",
  "approved",
  "rejected",
  "info_requested",
])
export const claimPriorityEnum = pgEnum("claim_priority", ["low", "medium", "high", "urgent"])
export const auditActionEnum = pgEnum("audit_action", [
  "created",
  "status_changed",
  "assigned",
  "note_added",
  "attachment_uploaded",
  "amount_updated",
])
export const notificationTypeEnum = pgEnum("notification_type", [
  "new_claim",
  "status_change",
  "assignment",
  "urgent",
  "info_requested",
])

// Users table (Clerk compatible - uses string IDs)
export const users = pgTable("users", {
  id: varchar("id", { length: 255 }).primaryKey(), // Clerk user ID
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: timestamp("email_verified", { withTimezone: true }),
  image: varchar("image", { length: 500 }),
  role: userRoleEnum("role").default("assistant"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
})

// Accounts table (for OAuth providers if needed)
export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 255 }).notNull(),
    provider: varchar("provider", { length: 255 }).notNull(),
    providerAccountId: varchar("provider_account_id", { length: 255 }).notNull(),
    refreshToken: text("refresh_token"),
    accessToken: text("access_token"),
    expiresAt: integer("expires_at"),
    tokenType: varchar("token_type", { length: 255 }),
    scope: varchar("scope", { length: 255 }),
    idToken: text("id_token"),
    sessionState: varchar("session_state", { length: 255 }),
  }
)

// Sessions table
export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionToken: varchar("session_token", { length: 255 }).notNull().unique(),
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
})

// NextAuth verification tokens table
export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: varchar("identifier", { length: 255 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.identifier, table.token] })]
)

// Claims table
export const claims = pgTable("claims", {
  id: uuid("id").primaryKey().defaultRandom(),
  claimNumber: varchar("claim_number", { length: 50 }).notNull().unique(),
  policyNumber: varchar("policy_number", { length: 50 }).notNull(),
  policyholderName: varchar("policyholder_name", { length: 255 }).notNull(),
  policyholderEmail: varchar("policyholder_email", { length: 255 }).notNull(),
  claimType: claimTypeEnum("claim_type").notNull(),
  description: text("description").notNull(),
  incidentDate: date("incident_date").notNull(),
  amountClaimed: decimal("amount_claimed", { precision: 12, scale: 2 }).notNull(),
  amountApproved: decimal("amount_approved", { precision: 12, scale: 2 }),
  status: claimStatusEnum("status").default("pending_review"),
  priority: claimPriorityEnum("priority").default("medium"),
  assignedTo: varchar("assigned_to", { length: 255 }).references(() => users.id, { onDelete: "set null" }),
  submittedBy: varchar("submitted_by", { length: 255 }).references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
})

// Claim attachments table
export const claimAttachments = pgTable("claim_attachments", {
  id: uuid("id").primaryKey().defaultRandom(),
  claimId: uuid("claim_id")
    .notNull()
    .references(() => claims.id, { onDelete: "cascade" }),
  filename: varchar("filename", { length: 255 }).notNull(),
  blobPathname: varchar("blob_pathname", { length: 500 }).notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  uploadedBy: varchar("uploaded_by", { length: 255 }).references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
})

// Claim audit log table
export const claimAuditLog = pgTable("claim_audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  claimId: uuid("claim_id")
    .notNull()
    .references(() => claims.id, { onDelete: "cascade" }),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "set null" }),
  action: auditActionEnum("action").notNull(),
  oldValue: jsonb("old_value"),
  newValue: jsonb("new_value"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
})

// Notifications table
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  claimId: uuid("claim_id").references(() => claims.id, { onDelete: "cascade" }),
  type: notificationTypeEnum("type").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
})

// Email role whitelist table
export const emailRoleWhitelist = pgTable("email_role_whitelist", {
  id: integer("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  role: userRoleEnum("role").default("assistant"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  assignedClaims: many(claims),
  submittedClaims: many(claims),
  auditLogs: many(claimAuditLog),
  notifications: many(notifications),
  uploadedAttachments: many(claimAttachments),
}))

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}))

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}))

export const claimsRelations = relations(claims, ({ one, many }) => ({
  assignee: one(users, {
    fields: [claims.assignedTo],
    references: [users.id],
  }),
  submitter: one(users, {
    fields: [claims.submittedBy],
    references: [users.id],
  }),
  attachments: many(claimAttachments),
  auditLogs: many(claimAuditLog),
  notifications: many(notifications),
}))

export const claimAttachmentsRelations = relations(claimAttachments, ({ one }) => ({
  claim: one(claims, {
    fields: [claimAttachments.claimId],
    references: [claims.id],
  }),
  uploader: one(users, {
    fields: [claimAttachments.uploadedBy],
    references: [users.id],
  }),
}))

export const claimAuditLogRelations = relations(claimAuditLog, ({ one }) => ({
  claim: one(claims, {
    fields: [claimAuditLog.claimId],
    references: [claims.id],
  }),
  user: one(users, {
    fields: [claimAuditLog.userId],
    references: [users.id],
  }),
}))

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  claim: one(claims, {
    fields: [notifications.claimId],
    references: [claims.id],
  }),
}))

// Type exports
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Claim = typeof claims.$inferSelect
export type NewClaim = typeof claims.$inferInsert
export type ClaimAttachment = typeof claimAttachments.$inferSelect
export type NewClaimAttachment = typeof claimAttachments.$inferInsert
export type ClaimAuditLog = typeof claimAuditLog.$inferSelect
export type NewClaimAuditLog = typeof claimAuditLog.$inferInsert
export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert

export type ClaimStatus = (typeof claimStatusEnum.enumValues)[number]
export type ClaimType = (typeof claimTypeEnum.enumValues)[number]
export type ClaimPriority = (typeof claimPriorityEnum.enumValues)[number]
export type UserRole = (typeof userRoleEnum.enumValues)[number]
export type AuditAction = (typeof auditActionEnum.enumValues)[number]
export type NotificationType = (typeof notificationTypeEnum.enumValues)[number]
