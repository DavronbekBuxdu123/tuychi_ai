"use server";

import { randomUUID } from "node:crypto";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { demoAccounts, localDemoAllowed } from "../lib/demo-login";
import { redirect } from "next/navigation";
import { signIn, signOut } from "../auth";
import { loginFields, registrationFields } from "../lib/auth-validation";
import { db } from "../lib/db";
import { consumeLimit } from "../lib/login-limit";
import { hashPassword } from "../lib/password";

export async function logIn(form: FormData) {
  const parsed = loginFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/login?error=invalid");
  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/account" });
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") redirect("/login?error=invalid");
    throw error;
  }
}

export async function register(form: FormData) {
  const parsed = registrationFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/register?error=invalid");
  const { email, name, password } = parsed.data;
  const business = form.get("kind") === "business";
  const company = String(form.get("company") ?? "").trim();
  if (business && (company.length < 2 || company.length > 120)) redirect("/register?kind=business&error=invalid");
  if (!(await consumeLimit(`register:${email}`, 6))) redirect("/register?error=limit");
  const passwordHash = await hashPassword(password);
  try {
    await db.user.create({ data: {
      email, name, passwordHash, role: business ? "BUSINESS" : "CUSTOMER",
      business: business ? { create: { slug: randomUUID(), name: company } } : undefined,
    } });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") redirect("/register?error=duplicate");
    throw error;
  }
  redirect("/login?registered=1");
}

export async function logOut() {
  await signOut({ redirectTo: "/" });
}

export async function logInDemo(role: keyof typeof demoAccounts) {
  const host = (await headers()).get("host");
  if (!localDemoAllowed(process.env.NODE_ENV, process.env.TUYCHI_LOCAL_DEMO, process.env.AUTH_URL, host)) redirect("/login?error=demo");
  if (typeof role !== "string" || !Object.hasOwn(demoAccounts, role)) redirect("/login?error=demo");

  const email = demoAccounts[role].email;
  const password = process.env.DEMO_PASSWORD;
  const account = await db.user.findUnique({ where: { email }, select: { role: true, isActive: true } });
  if (!password || !account?.isActive || account.role !== role) redirect("/login?error=demo");
  const form = new FormData();
  form.set("email", email);
  form.set("password", password);
  await logIn(form);
}
