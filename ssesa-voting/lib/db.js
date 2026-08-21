import { Redis } from "@upstash/redis";
import { seedData } from "./seedData";

// Works with either the Vercel-managed Redis integration (KV_REST_API_*)
// or a direct Upstash integration (UPSTASH_REDIS_REST_*).
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

const CONFIG_KEY = "ssesa:config";

export async function getConfig() {
  if (!redis) return seedData;
  const stored = await redis.get(CONFIG_KEY);
  if (stored) return stored;
  await redis.set(CONFIG_KEY, seedData);
  return seedData;
}

export async function saveConfig(config) {
  if (!redis) throw new Error("No database connected");
  await redis.set(CONFIG_KEY, config);
}

export function voteKey(catId) {
  return `ssesa:votes:${catId}`;
}

export function voterSetKey() {
  return "ssesa:voters";
}

// Roster of valid SSESA matric numbers, uploaded once by the organizer.
export function matricRosterKey() {
  return "ssesa:matrics";
}

// Matric numbers that have already cast a ballot.
export function votedMatricKey() {
  return "ssesa:voted_matrics";
}

export function normalizeMatric(raw) {
  return String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
}

export function checkAdmin(password) {
  const real = process.env.ADMIN_PASSWORD;
  return Boolean(real) && password === real;
}
