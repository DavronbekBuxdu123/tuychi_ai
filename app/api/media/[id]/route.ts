import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { currentUser } from "../../../../lib/current-user";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{15,100}$/.test(id)) return new NextResponse(null, { status: 404 });
  const user = await currentUser();
  const asset = await db.mediaAsset.findFirst({
    where: {
      id,
      OR: [
        ...(user ? [{ ownerId: user.id }] : []),
        { services: { some: { service: { isPublished: true, isSuspended: false, business: { status: "APPROVED" } } } } },
        { products: { some: { product: { isPublished: true, isSuspended: false, business: { status: "APPROVED" } } } } },
        { invitationCovers: { some: { isPublic: true } } },
      ],
    },
    select: { data: true, mimeType: true },
  });
  if (!asset) return new NextResponse(null, { status: 404 });
  return new NextResponse(Uint8Array.from(asset.data), { headers: { "Content-Type": asset.mimeType, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
}
