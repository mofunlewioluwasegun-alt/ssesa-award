import { NextResponse } from "next/server";
import { getConfig, saveConfig, checkAdmin } from "../../../../lib/db";

export async function POST(req) {
  const password = req.headers.get("x-admin-password") || "";
  if (!checkAdmin(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { action, groupIndex, categoryId, name, nominees } = body || {};
  const config = await getConfig();

  if (action === "addCategory") {
    const id = "c" + Date.now();
    config[groupIndex].categories.push({ id, name, nominees: [] });
  } else if (action === "removeCategory") {
    config.forEach((g) => {
      g.categories = g.categories.filter((c) => c.id !== categoryId);
    });
  } else if (action === "addNominee") {
    for (const g of config) {
      const cat = g.categories.find((c) => c.id === categoryId);
      if (cat) cat.nominees.push(name);
    }
  } else if (action === "removeNominee") {
    const { nomineeIndex } = body;
    for (const g of config) {
      const cat = g.categories.find((c) => c.id === categoryId);
      if (cat) cat.nominees.splice(nomineeIndex, 1);
    }
  } else {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  await saveConfig(config);
  return NextResponse.json({ config });
}
