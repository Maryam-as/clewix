import * as z from "zod";

export const signupEmailSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
});
