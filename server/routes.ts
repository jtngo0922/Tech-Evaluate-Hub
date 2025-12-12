import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWeeklyCheckInSchema, insertTechEvaluationSchema } from "@shared/schema";
import { format } from "date-fns";

function escapeCSV(value: string | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Weekly Check-ins API
  app.get("/api/check-ins", async (req, res) => {
    try {
      const checkIns = await storage.getAllCheckIns();
      res.json(checkIns);
    } catch (error) {
      console.error("Error fetching check-ins:", error);
      res.status(500).json({ message: "Failed to fetch check-ins" });
    }
  });

  app.post("/api/check-ins", async (req, res) => {
    try {
      const parsed = insertWeeklyCheckInSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: parsed.error.errors 
        });
      }
      const checkIn = await storage.createCheckIn(parsed.data);
      res.status(201).json(checkIn);
    } catch (error) {
      console.error("Error creating check-in:", error);
      res.status(500).json({ message: "Failed to create check-in" });
    }
  });

  // Tech Evaluations API
  app.get("/api/tech-evaluations", async (req, res) => {
    try {
      const evaluations = await storage.getAllTechEvaluations();
      res.json(evaluations);
    } catch (error) {
      console.error("Error fetching tech evaluations:", error);
      res.status(500).json({ message: "Failed to fetch tech evaluations" });
    }
  });

  app.post("/api/tech-evaluations", async (req, res) => {
    try {
      const parsed = insertTechEvaluationSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: parsed.error.errors 
        });
      }
      const evaluation = await storage.createTechEvaluation(parsed.data);
      res.status(201).json(evaluation);
    } catch (error) {
      console.error("Error creating tech evaluation:", error);
      res.status(500).json({ message: "Failed to create tech evaluation" });
    }
  });

  // CSV Export - Check-ins
  app.get("/api/export/check-ins", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      let checkIns;
      
      if (startDate && endDate) {
        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);
        checkIns = await storage.getCheckInsByDateRange(start, end);
      } else {
        checkIns = await storage.getAllCheckIns();
      }

      const headers = ["ID", "Employee Name", "Team", "Week Of", "Accomplishments", "Upcoming Goals", "Blockers", "Submitted At"];
      const rows = checkIns.map(c => [
        c.id,
        escapeCSV(c.employeeName),
        escapeCSV(c.team),
        c.weekOf,
        escapeCSV(c.accomplishments),
        escapeCSV(c.upcomingGoals),
        escapeCSV(c.blockers),
        format(new Date(c.submittedAt), "yyyy-MM-dd HH:mm:ss")
      ].join(","));

      const csv = [headers.join(","), ...rows].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=weekly-check-ins.csv");
      res.send(csv);
    } catch (error) {
      console.error("Error exporting check-ins:", error);
      res.status(500).json({ message: "Failed to export check-ins" });
    }
  });

  // CSV Export - Tech Evaluations
  app.get("/api/export/tech-evaluations", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      let evaluations;
      
      if (startDate && endDate) {
        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);
        evaluations = await storage.getTechEvaluationsByDateRange(start, end);
      } else {
        evaluations = await storage.getAllTechEvaluations();
      }

      const headers = ["ID", "Employee Name", "Team", "Tool Name", "Category", "Rating", "Description", "URL", "Submitted At"];
      const rows = evaluations.map(e => [
        e.id,
        escapeCSV(e.employeeName),
        escapeCSV(e.team),
        escapeCSV(e.toolName),
        escapeCSV(e.category),
        e.rating,
        escapeCSV(e.description),
        escapeCSV(e.url),
        format(new Date(e.submittedAt), "yyyy-MM-dd HH:mm:ss")
      ].join(","));

      const csv = [headers.join(","), ...rows].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=tech-evaluations.csv");
      res.send(csv);
    } catch (error) {
      console.error("Error exporting tech evaluations:", error);
      res.status(500).json({ message: "Failed to export tech evaluations" });
    }
  });

  return httpServer;
}
