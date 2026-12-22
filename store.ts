const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export async function redis(...cmd: (string | number)[]) {
  if (!url || !token) throw new Error("Database not connected");
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  return (await res.json()).result;
}

export async function push(key: string, value: unknown) {
  await redis("LPUSH", key, JSON.stringify(value));
  await redis("LTRIM", key, 0, 99);
}

export function isBot(req: Request) {
  const s = process.env.APP_WEBHOOK_SECRET?.trim();
  return !!s && req.headers.get("authorization") === `Bearer ${s}`;
}

export function isStaff(req: Request) {
  const p = process.env.ADMIN_PASSWORD?.trim();
  return !!p && req.headers.get("x-password") === p;
}

export const denied = () => Response.json({ error: "Unauthorized" }, { status: 401 });
