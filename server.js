// server.js
// Thin Express layer over queries.js, for Postman or a basic frontend to hit.
//
// Run: node server.js
// Default port: 4000 (override with PORT env var)

import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
import * as q from "./queries.js";
import { getRecommendation } from "./queries.js";

const app = express();
app.use(cors());
app.use(express.json());

// ---- Health check ----
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ---- Menu tree ----
app.get("/api/menu/:nodeId", async (req, res) => {
  res.json(await q.getMenuNode(req.params.nodeId));
});

// ---- Courses (diploma/bachelor/master/grandmaster) ----
// GET /api/course/numerology/bachelor
app.get("/api/course/:subjectKey/:tier", async (req, res) => {
  res.json(await q.getCourse(req.params.subjectKey, req.params.tier));
});

// GET /api/course/numerology  (all 4 tiers for comparison)
app.get("/api/course/:subjectKey", async (req, res) => {
  res.json(await q.getAllTiersForSubject(req.params.subjectKey));
});

app.get("/api/popular-courses", async (req, res) => {
  res.json(await q.getPopularCourses());
});

// ---- Crash courses ----
app.get("/api/crash-courses", async (req, res) => {
  res.json(await q.getCrashCourseList());
});

app.get("/api/crash-course/:slug", async (req, res) => {
  res.json(await q.getCrashCourse(req.params.slug));
});

// ---- Stairs ----
app.get("/api/stairs", async (req, res) => {
  res.json(await q.getStairsList());
});

app.get("/api/stairs/summary", async (req, res) => {
  res.json(await q.getStairsSummary());
});

app.get("/api/stair/:slug", async (req, res) => {
  res.json(await q.getStair(req.params.slug));
});

// ---- FAQs ----
app.get("/api/faqs", async (req, res) => {
  res.json(await q.getAllFaqs());
});

app.get("/api/faq/:faqKey", async (req, res) => {
  res.json(await q.getFaq(req.params.faqKey));
});

// ---- Mentors ----
// GET /api/mentors            -> all
// GET /api/mentors?subject=Tarot  -> filtered
app.get("/api/mentors", async (req, res) => {
  res.json(await q.getMentors(req.query.subject));
});

// ---- Institute info / discounts ----
// GET /api/institute            -> full doc
// GET /api/institute/contact    -> just the "contact" field
app.get("/api/institute", async (req, res) => {
  res.json(await q.getInstituteInfo(null));
});

app.get("/api/institute/:field", async (req, res) => {
  res.json(await q.getInstituteInfo(req.params.field));
});

app.get("/api/discounts", async (req, res) => {
  res.json(await q.getDiscounts());
});

// ---- Recommendation engine ----
app.post("/api/recommend", async (req, res) => {
  const { experience, goal, budget, time, interest } = req.body;
  if (!experience || !goal || !budget || !time || !interest) {
    return res.status(400).json({ type: "error", message: "Missing one or more required fields: experience, goal, budget, time, interest." });
  }
  res.json(await getRecommendation({ experience, goal, budget, time, interest }));
});

// ---- Boot ----
const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`AstroBharat API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });