import { denied, isBot, push, redis } from "../../../lib/store";

export const dynamic = "force-dynamic";

// The bot asks for the oldest waiting action
export async function GET(req: Request) {
  if (!isBot(req)) return denied();
  const item = await redis("RPOP", "actions");
  return Response.json({ action: item ? JSON.parse(item) : null });
}

// The bot reports what happened
export async function POST(req: Request) {
  if (!isBot(req)) return denied();
  await push("results", await req.json());
  return Response.json({ ok: true });
}
