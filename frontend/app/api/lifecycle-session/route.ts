import { NextRequest, NextResponse } from "next/server";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const COOKIE = "battery_lifecycle_session";
const ID = /^0x[0-9a-fA-F]{64}$/;
function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
async function upstream(path: string, key: string, body?: unknown) {
  const r = await fetch(API + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "X-API-Key": key, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000)
  });
  const data = await r.json();
  return reply(data, r.status);
}
function options(req: NextRequest) {
  return { httpOnly: true, secure: req.nextUrl.protocol === "https:" || process.env.VERCEL === "1", sameSite: "strict" as const, path: "/api/lifecycle-session", maxAge: 28800 };
}
export async function GET(req: NextRequest) {
  const key = req.cookies.get(COOKIE)?.value;
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (id !== null) {
      if (!ID.test(id)) return reply({ detail: "Invalid battery ID" }, 400);
      return await upstream((key ? "/battery-lifecycle/" : "/public/battery-lifecycle/") + id, key || "");
    }
    const list = await upstream("/database/batteries", key || "");
    if (!list.ok) return list;
    const rows = await list.json();
    return reply({ authenticated: !!key, batteries: rows.map((b: { battery_id: string; serial_number: string; manufacturer: string }) => ({ battery_id: b.battery_id, serial_number: b.serial_number, manufacturer: b.manufacturer })) });
  } catch { return reply({ detail: "Backend unavailable" }, 502); }
}
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || req.headers.get("sec-fetch-site") === "cross-site") return reply({ detail: "Invalid origin" }, 403);
  try {
    if (new URL(origin).host !== host) return reply({ detail: "Invalid origin" }, 403);
    const input = await req.json();
    if (input.action === "logout") {
      const r = reply({ ok: true });
      r.cookies.set(COOKIE, "", { ...options(req), maxAge: 0 });
      return r;
    }
    if (input.action === "login") {
      const key = typeof input.key === "string" ? input.key.trim() : "";
      if (!key || key.length > 512 || /[\r\n]/.test(key)) return reply({ detail: "Invalid API key" }, 400);
      const check = await upstream("/battery-lifecycle/status", key);
      if (!check.ok) return check;
      const r = reply({ ok: true });
      r.cookies.set(COOKIE, key, options(req));
      return r;
    }
    if (input.action !== "event" || typeof input.id !== "string" || !ID.test(input.id)) return reply({ detail: "Invalid request" }, 400);
    const key = req.cookies.get(COOKIE)?.value;
    if (!key) return reply({ detail: "Sign in required" }, 401);
    return await upstream("/battery-lifecycle/" + input.id + "/events", key, input.event);
  } catch { return reply({ detail: "Request failed" }, 502); }
}
