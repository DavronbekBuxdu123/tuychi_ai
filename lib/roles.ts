export const roleDestinations = {
  CUSTOMER: "/dashboard",
  BUSINESS: "/business",
  ADMIN: "/admin",
} as const;

export type AccountRole = keyof typeof roleDestinations;

export function allowsRole(actual: AccountRole | undefined, required: AccountRole) {
  return actual === required;
}
