import {NextRequest,NextResponse} from "next/server";
const API=(process.env.NEXT_PUBLIC_API_URL||"http://127.0.0.1:8000").replace(/\/$/,"");
export async function POST(req:NextRequest){
 try{
  const raw=await req.text();
  if(raw.length>4096)return NextResponse.json({detail:"Payload too large"},{status:413});
  const r=await fetch(API+"/carbon-footprint/calculate",{method:"POST",headers:{"Content-Type":"application/json"},body:raw,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
  return NextResponse.json(await r.json(),{status:r.status,headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({detail:"Backend unavailable"},{status:502});}
}
