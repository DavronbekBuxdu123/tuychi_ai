import { z } from "zod";

export const loginFields = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(128),
});

export const registrationFields = loginFields.extend({
  name: z.string().trim().min(2).max(120),
});
