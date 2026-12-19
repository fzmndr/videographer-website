import { timingSafeEqual } from "node:crypto";

const KEY = "dikadoki:booked-dates";
const REDIS_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(command) {
  const r = await fetch(REDIS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error(data.error || "Redis error");
  return data.result;
}

function safeEqual(a, b) {
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length === B.length && timingSafeEqual(A, B);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (!REDIS_URL || !REDIS_TOKEN) {
    if (req.method === "GET") return res.status(200).json({ dates: [] });
    return res.status(500).json({ error: "Penyimpanan belum disambungkan" });
  }

  try {
    if (req.method === "GET") {
      const raw = await redis(["GET", KEY]);
      const dates = raw ? JSON.parse(raw) : [];
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=20, stale-while-revalidate=60"
      );
      return res.status(200).json({ dates });
    }

    if (req.method === "POST") {
      const { password, dates } = req.body || {};

      if (
        !process.env.ADMIN_PASSWORD ||
        !password ||
        !safeEqual(password, process.env.ADMIN_PASSWORD)
      ) {
        await sleep(800);
        return res.status(401).json({ error: "Password salah" });
      }

      if (!Array.isArray(dates) || dates.length > 2000) {
        return res.status(400).json({ error: "Data tidak valid" });
      }

      const clean = [
        ...new Set(
          dates.filter(
            (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)
          )
        ),
      ].sort();

      await redis(["SET", KEY, JSON.stringify(clean)]);
      return res.status(200).json({ dates: clean });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("availability error:", err);
    return res.status(500).json({ error: "Terjadi kesalahan server" });
  }
}