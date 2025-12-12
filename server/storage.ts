import { 
  users, type User, type InsertUser,
  weeklyCheckIns, type WeeklyCheckIn, type InsertWeeklyCheckIn,
  techEvaluations, type TechEvaluation, type InsertTechEvaluation 
} from "@shared/schema";
import { db } from "./db";
import { eq, gte, lte, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Weekly Check-ins
  getAllCheckIns(): Promise<WeeklyCheckIn[]>;
  getCheckInsByDateRange(startDate: Date, endDate: Date): Promise<WeeklyCheckIn[]>;
  createCheckIn(checkIn: InsertWeeklyCheckIn): Promise<WeeklyCheckIn>;
  
  // Tech Evaluations
  getAllTechEvaluations(): Promise<TechEvaluation[]>;
  getTechEvaluationsByDateRange(startDate: Date, endDate: Date): Promise<TechEvaluation[]>;
  createTechEvaluation(evaluation: InsertTechEvaluation): Promise<TechEvaluation>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Weekly Check-ins
  async getAllCheckIns(): Promise<WeeklyCheckIn[]> {
    return db.select().from(weeklyCheckIns).orderBy(desc(weeklyCheckIns.submittedAt));
  }

  async getCheckInsByDateRange(startDate: Date, endDate: Date): Promise<WeeklyCheckIn[]> {
    return db.select()
      .from(weeklyCheckIns)
      .where(
        and(
          gte(weeklyCheckIns.submittedAt, startDate),
          lte(weeklyCheckIns.submittedAt, endDate)
        )
      )
      .orderBy(desc(weeklyCheckIns.submittedAt));
  }

  async createCheckIn(checkIn: InsertWeeklyCheckIn): Promise<WeeklyCheckIn> {
    const [created] = await db.insert(weeklyCheckIns).values(checkIn).returning();
    return created;
  }

  // Tech Evaluations
  async getAllTechEvaluations(): Promise<TechEvaluation[]> {
    return db.select().from(techEvaluations).orderBy(desc(techEvaluations.submittedAt));
  }

  async getTechEvaluationsByDateRange(startDate: Date, endDate: Date): Promise<TechEvaluation[]> {
    return db.select()
      .from(techEvaluations)
      .where(
        and(
          gte(techEvaluations.submittedAt, startDate),
          lte(techEvaluations.submittedAt, endDate)
        )
      )
      .orderBy(desc(techEvaluations.submittedAt));
  }

  async createTechEvaluation(evaluation: InsertTechEvaluation): Promise<TechEvaluation> {
    const [created] = await db.insert(techEvaluations).values(evaluation).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
