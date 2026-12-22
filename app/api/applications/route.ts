import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const secret = process.env.APP_WEBHOOK_SECRET?.trim();
  const auth = req.headers.get("authorization");

  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await req.json();
  console.log("NEW APPLICATION:", JSON.stringify(data));

  return NextResponse.json({ ok: true }, { status: 201 });
}
