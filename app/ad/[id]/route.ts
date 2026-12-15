import { NextRequest, NextResponse } from "next/server";
import { adDestination, adVisitor, liveCampaign, recordAd } from "../../../lib/ads";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = await liveCampaign(id);
  if (!campaign) return new NextResponse(null, { status: 404 });
  const visitor = adVisitor(request.cookies.get("tuychiAdVisit")?.value);
  await recordAd(id, visitor, "CLICK");
  const response = NextResponse.redirect(new URL(adDestination(campaign), request.url));
  response.cookies.set("tuychiAdVisit", visitor, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", maxAge: 86_400, path: "/" });
  return response;
}
