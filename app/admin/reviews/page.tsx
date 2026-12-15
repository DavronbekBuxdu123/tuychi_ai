import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { AccountShell } from "../../account-shell";
import { moderateReview } from "../../community-actions";

const status = { PENDING: "Tekshiruvda", APPROVED: "Tasdiqlangan", REJECTED: "Rad etilgan" };

export default async function ReviewModeration() {
  const user = await requireRole("ADMIN");
  const reviews = await db.review.findMany({
    orderBy: { createdAt: "desc" }, include: { service: { select: { name: true } } }, take: 75,
  });
  return <AccountShell title="Sharhlarni boshqarish" name={user.name}>
    <ul className="mt-6 space-y-4">{reviews.map((review) => <li className="rounded-2xl border border-bronze/15 bg-white p-5" key={review.id}>
      <p className="font-bold">{review.service.name} · {review.rating}/5 · {status[review.status]} {review.isDemo && "· Demo"}</p><p className="mt-2">{review.comment}</p>
      <div className="mt-3 flex gap-4 text-sm text-bronze">{review.status !== "APPROVED" && <form action={moderateReview.bind(null, review.id, "APPROVED")}><button className="underline" type="submit">Tasdiqlash</button></form>}{review.status !== "REJECTED" && <form action={moderateReview.bind(null, review.id, "REJECTED")}><button className="underline" type="submit">Rad etish</button></form>}</div>
    </li>)}</ul>
  </AccountShell>;
}
