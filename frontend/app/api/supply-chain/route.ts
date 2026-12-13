import { NextRequest, NextResponse } from "next/server";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (id !== null && !/^0x[0-9a-fA-F]{64}$/.test(id)) return NextResponse.json({detail:"Invalid battery ID"},{status:400});
  try {
    const r = await fetch(API + (id === null ? "/database/batteries" : "/supply-chain/" + id), {cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
    if (!r.ok) return NextResponse.json({detail:"Backend request failed"},{status:r.status});
    const data = await r.json();
    return NextResponse.json(id === null ? data.map((b:{battery_id:string;serial_number:string;manufacturer:string})=>({battery_id:b.battery_id,serial_number:b.serial_number,manufacturer:b.manufacturer})) : data,{headers:{"Cache-Control":"no-store"}});
  } catch { return NextResponse.json({detail:"Backend unavailable"},{status:502}); }
}
