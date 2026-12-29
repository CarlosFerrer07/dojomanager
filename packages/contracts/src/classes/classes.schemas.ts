import { z } from "zod";

export const classIdSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int().positive().max(2147483647));

export const classSchema = z
  .object({
    id: z.int().positive().max(2147483647),
    name: z.string(),
    description: z.string().nullable(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    capacity: z.int().positive().max(2147483647),
    active: z.boolean(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .refine((value) => Date.parse(value.endsAt) > Date.parse(value.startsAt), {
    message: "End date must be after start date",
    path: ["endsAt"],
  });

export const classesResponseSchema = z.array(classSchema);
