import { z } from "zod";
import { isDayKey } from "@/lib/dates";
import { CATEGORIES, COLORS, DIFFICULTIES, FREQUENCIES, PRIORITIES } from "@/lib/habit-options";

export const habitInput = z.object({
  name: z.string().trim().min(1, "Give your habit a name.").max(80, "Keep the name under 80 characters."),
  description: z
    .string()
    .trim()
    .max(280, "Keep the description under 280 characters.")
    .nullish()
    .transform((value) => value || null),
  time: z
    .union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time.")])
    .nullish()
    .transform((value) => value || null),
  color: z.enum(COLORS),
  frequency: z.enum(FREQUENCIES),
  goal: z.number().int().min(1).max(7),
  difficulty: z.enum(DIFFICULTIES),
  priority: z.enum(PRIORITIES),
  category: z.enum(CATEGORIES),
});

export type HabitInput = z.output<typeof habitInput>;

const id = z.string().min(1).max(64);
const day = z.string().refine(isDayKey, "Invalid date.");

export const habitUpdate = habitInput.extend({ id });
export const logInput = z.object({ habitId: id, date: day, completed: z.boolean() });
export const reflectionInput = z.object({
  date: day,
  content: z.string().trim().min(1, "Write something first.").max(5000, "Keep reflections under 5,000 characters."),
});
export const registerInput = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(80, "Keep your name under 80 characters."),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address.")),
  password: z.string().max(200, "That password is too long."),
});
export const passwordInput = z.object({
  currentPassword: z.string().max(200).optional(),
  newPassword: z.string().max(200, "That password is too long."),
});
