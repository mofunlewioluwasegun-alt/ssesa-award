import { NextResponse } from "next/server";
import { redis, matricRosterKey, votedMatricKey, normalizeMatric, checkAdmin } from "../../../../lib/db";

export async function GET(req) {
  const password = req.headers.get("x-admin-password") || "";
  if (!checkAdmin(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!redis) {
    return NextResponse.json({ error: "Database not connected yet." }, { status: 500 });
  }

  const total = await redis.scard(matricRosterKey());
  const voted = await redis.scard(votedMatricKey());
  return NextResponse.json({ total, voted });
}

export async function POST(req) {
  const password = req.headers.get("x-admin-password") || "";
  if (!checkAdmin(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!redis) {
    return NextResponse.json({ error: "Database not connected yet." }, { status: 500 });
  }

  const body = await req.json();
  const list = Array.isArray(body?.matrics) ? body.matrics : [];
  const normalized = [...new Set(list.map(normalizeMatric).filter(Boolean))];

  if (normalized.length === 0) {
    return NextResponse.json({ error: "No valid matric numbers found in upload." }, { status: 400 });
  }

  // Replace the roster entirely with the new list.
  await redis.del(matricRosterKey());
  const pipeline = redis.pipeline();
  for (const m of normalized) {
    pipeline.sadd(matricRosterKey(), m);
  }
  await pipeline.exec();

  const total = await redis.scard(matricRosterKey());
  const voted = await redis.scard(votedMatricKey());
  return NextResponse.json({ ok: true, total, voted, loaded: normalized.length });
}
