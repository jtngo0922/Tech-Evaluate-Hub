import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Teams/departments at SPS Commerce
export const TEAMS = [
  "Retail Intelligence",
  "RIM",
  "CD",
  "Innovation & Automation",
  "Engineering",
  "Product",
  "Operations",
  "Other"
] as const;

// Tech categories for evaluations
export const TECH_CATEGORIES = [
  "AI/ML",
  "Automation",
  "Workflow",
  "Analytics",
  "Integration",
  "Security",
  "Infrastructure",
  "Other"
] as const;

// Weekly status check-ins
export const weeklyCheckIns = pgTable("weekly_check_ins", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  employeeName: text("employee_name").notNull(),
  team: text("team").notNull(),
  weekOf: date("week_of").notNull(),
  accomplishments: text("accomplishments").notNull(),
  upcomingGoals: text("upcoming_goals").notNull(),
  blockers: text("blockers"),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

// Tech evaluations
export const techEvaluations = pgTable("tech_evaluations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  employeeName: text("employee_name").notNull(),
  team: text("team").notNull(),
  toolName: text("tool_name").notNull(),
  description: text("description").notNull(),
  url: text("url"),
  category: text("category").notNull(),
  rating: integer("rating").notNull(),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

// Insert schemas
export const insertWeeklyCheckInSchema = createInsertSchema(weeklyCheckIns).omit({
  id: true,
  submittedAt: true,
}).extend({
  employeeName: z.string().min(2, "Name must be at least 2 characters"),
  team: z.enum(TEAMS),
  weekOf: z.string().min(1, "Please select a week"),
  accomplishments: z.string().min(10, "Please describe your accomplishments"),
  upcomingGoals: z.string().min(10, "Please describe your upcoming goals"),
  blockers: z.string().optional(),
});

export const insertTechEvaluationSchema = createInsertSchema(techEvaluations).omit({
  id: true,
  submittedAt: true,
}).extend({
  employeeName: z.string().min(2, "Name must be at least 2 characters"),
  team: z.enum(TEAMS),
  toolName: z.string().min(2, "Tool name is required"),
  description: z.string().min(10, "Please provide a description"),
  url: z.string().url().optional().or(z.literal("")),
  category: z.enum(TECH_CATEGORIES),
  rating: z.number().min(1).max(5),
});

// Types
export type InsertWeeklyCheckIn = z.infer<typeof insertWeeklyCheckInSchema>;
export type WeeklyCheckIn = typeof weeklyCheckIns.$inferSelect;
export type InsertTechEvaluation = z.infer<typeof insertTechEvaluationSchema>;
export type TechEvaluation = typeof techEvaluations.$inferSelect;

// Keep existing user schema for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
