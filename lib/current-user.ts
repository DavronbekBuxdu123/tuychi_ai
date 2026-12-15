import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "../auth";
import { db } from "./db";
import { allowsRole, roleDestinations, type AccountRole } from "./roles";

export const currentUser = cache(async function currentUser() {
  const session = await auth();
  if (!session?.user.id) return null;
  return db.user.findFirst({
    where: { id: session.user.id, isActive: true },
    select: { id: true, name: true, email: true, role: true },
  });
});

export async function requireRole(role: AccountRole) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!allowsRole(user.role, role)) redirect(roleDestinations[user.role]);
  return user;
}
