import { NextResponse } from "next/server";
import { redis, matricRosterKey, votedMatricKey, normalizeMatric } from "../../../lib/db";

export async function POST(req) {
  if (!redis) {
    return NextResponse.json({ status: "error", message: "Database not connected yet." }, { status: 500 });
  }

  const body = await req.json();
  const matric = normalizeMatric(body?.matric);

  if (!matric) {
    return NextResponse.json({ status: "error", message: "Enter a matric number." }, { status: 400 });
  }

  const isMember = await redis.sismember(matricRosterKey(), matric);
  if (!isMember) {
    return NextResponse.json({
      status: "not_member",
      message: "This matric number was not found in the SSESA department roster.",
    });
  }

  const hasVoted = await redis.sismember(votedMatricKey(), matric);
  if (hasVoted) {
    return NextResponse.json({
      status: "already_voted",
      message: "A ballot has already been submitted for this matric number.",
    });
  }

  return NextResponse.json({ status: "ok" });
}
