// Vercel serverless function: GET /api/feed?token=<私密令牌>
// Returns an iCalendar feed that iPhone Calendar or ICSx⁵ (Android) can subscribe to.
// Uses only the public anon key; the database function checks the token.
import { buildCalendar } from "../src/ics.js";

const SUPABASE_URL = "https://hqhxphhwtvztowiwykda.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxaHhwaGh3dHZ6dG93aXd5a2RhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4MzA3NjYsImV4cCI6MjA5MTQwNjc2Nn0.twS6KVHd6r9-dsx6wYF-MBjPEGm-XNtoC1a4VZu8YCM";

export default async function handler(req, res) {
  const token = String(req.query?.token || "").replace(/\.ics$/, "");
  if (!/^[a-f0-9]{32,}$/.test(token)) {
    res.status(404).send("Not found");
    return;
  }
  const response = await fetch(`${process.env.SUPABASE_URL || SUPABASE_URL}/rest/v1/rpc/get_calendar_feed`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY || SUPABASE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY || SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ feed_token: token }),
  });
  if (!response.ok) {
    res.status(502).send("Upstream error");
    return;
  }
  const data = await response.json();
  if (!data) {
    res.status(404).send("Not found");
    return;
  }
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", 'inline; filename="xmum-calendar.ics"');
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).send(buildCalendar({ events: data.events, tasks: data.tasks }));
}
