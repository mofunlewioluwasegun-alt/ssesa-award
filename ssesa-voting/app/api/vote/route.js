import { NextResponse } from "next/server";
import { redis, voteKey, matricRosterKey, votedMatricKey, normalizeMatric } from "../../../lib/db";

export async function POST(req) {
  if (!redis) {
    return NextResponse.json({ error: "Database not connected yet." }, { status: 500 });
  }

  const body = await req.json();
  const { votes } = body || {};
  const matric = normalizeMatric(body?.matric);

  if (!matric) {
    return NextResponse.json({ error: "Missing matric number." }, { status: 400 });
  }
  if (!votes || typeof votes !== "object" || Object.keys(votes).length === 0) {
    return NextResponse.json({ error: "No votes submitted." }, { status: 400 });
  }

  const isMember = await redis.sismember(matricRosterKey(), matric);
  if (!isMember) {
    return NextResponse.json(
      { error: "This matric number is not on the SSESA department roster." },
      { status: 403 }
    );
  }

  // Atomic claim: SADD returns 0 if the matric is already in the set,
  // so two simultaneous submissions for the same matric can't both succeed.
  const claimed = await redis.sadd(votedMatricKey(), matric);
  if (claimed === 0) {
    return NextResponse.json(
      { error: "A ballot has already been submitted for this matric number." },
      { status: 409 }
    );
  }

  const pipeline = redis.pipeline();
  for (const [catId, nomineeIndex] of Object.entries(votes)) {
    pipeline.hincrby(voteKey(catId), String(nomineeIndex), 1);
  }
  pipeline.incr("ssesa:total_submissions");
  await pipeline.exec();

  return NextResponse.json({ ok: true });
}
