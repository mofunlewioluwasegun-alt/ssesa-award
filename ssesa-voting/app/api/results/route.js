import { NextResponse } from "next/server";
import { redis, voteKey, getConfig, checkAdmin } from "../../../lib/db";

export async function GET(req) {
  const password = req.headers.get("x-admin-password") || "";
  if (!checkAdmin(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!redis) {
    return NextResponse.json({ error: "Database not connected yet." }, { status: 500 });
  }

  const config = await getConfig();
  const totalSubmissions = Number((await redis.get("ssesa:total_submissions")) || 0);

  const results = [];
  for (const group of config) {
    const groupResult = { group: group.group, categories: [] };
    for (const cat of group.categories) {
      const raw = (await redis.hgetall(voteKey(cat.id))) || {};
      const tally = cat.nominees.map((name, i) => ({
        name,
        votes: Number(raw[String(i)] || 0),
      }));
      tally.sort((a, b) => b.votes - a.votes);
      groupResult.categories.push({ name: cat.name, tally });
    }
    results.push(groupResult);
  }

  return NextResponse.json({ totalSubmissions, results });
}
