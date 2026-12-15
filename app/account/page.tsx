import { redirect } from "next/navigation";
import { currentUser } from "../../lib/current-user";
import { roleDestinations } from "../../lib/roles";

export default async function AccountPage() {
  const user = await currentUser();
  redirect(user ? roleDestinations[user.role] : "/login");
}
