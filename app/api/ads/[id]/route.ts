import { NextRequest, NextResponse } from "next/server";
import { adVisitor, liveCampaign, recordAd } from "../../../../lib/ads";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) return new NextResponse(null, { status: 403 });
  const { id } = await params;
  if (!(await liveCampaign(id))) return new NextResponse(null, { status: 404 });
  const visitor = adVisitor(request.cookies.get("tuychiAdVisit")?.value);
  await recordAd(id, visitor, "IMPRESSION");
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set("tuychiAdVisit", visitor, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", maxAge: 86_400, path: "/" });
  return response;
}
