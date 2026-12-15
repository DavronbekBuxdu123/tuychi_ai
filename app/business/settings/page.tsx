import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { tariffDefaults } from "../../../lib/commerce";
import { formatEventDate } from "../../../lib/event-budget";
import { formatUzs } from "../../../lib/currency";
import { AccountShell } from "../../account-shell";
import { activateSubscription, pauseSubscription } from "../../monetization-actions";

async function subscriptionDetails(userId: string) {
  const [business, price] = await Promise.all([
    db.businessProfile.findUnique({ where: { ownerId: userId }, include: { subscription: true } }),
    db.platformSetting.findUnique({ where: { key: "monthlySubscriptionUzs" } }),
  ]);
  return { business, active: Boolean(business?.subscription?.isActive && business.subscription.endsAt > new Date()), price: price?.value ?? tariffDefaults.monthlySubscriptionUzs };
}

export default async function BusinessSettings() {
  const user = await requireRole("BUSINESS");
  const { business, active, price } = await subscriptionDetails(user.id);
  return <AccountShell title="Hamkor obunasi" name={user.name}>
    <section className="mt-6 max-w-xl rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Oylik demo obuna</h2><p className="mt-3 font-bold">{formatUzs(price)} / 30 kun</p><p className="text-sm">Bu demo. Haqiqiy pul yechilmaydi.</p>
      {business?.status === "APPROVED" && (active && business.subscription ? <><p className="mt-4">Faol · {formatEventDate(business.subscription.endsAt)} gacha</p><form className="mt-3" action={pauseSubscription}><button className="text-sm text-bronze underline" type="submit">Demo obunani to‘xtatish</button></form></> : <form action={activateSubscription} className="mt-4 grid gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required /> Demo obunani tasdiqlayman</label><button className="primary-button justify-self-start" type="submit">Faollashtirish</button></form>)}
    </section>
  </AccountShell>;
}
