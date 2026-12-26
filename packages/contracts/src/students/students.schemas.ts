import { z } from "zod";

export const studentIdSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int().positive().max(2147483647));

const booleanQueryParameter = z
  .enum(["true", "false"])
  .transform((value) => value === "true")
  .optional();

export const studentsQuerySchema = z.strictObject({
  active: booleanQueryParameter,
  archived: booleanQueryParameter,
});

export const createStudentSchema = z.strictObject({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.string().trim().pipe(z.email()),
});

export const updateStudentSchema = createStudentSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const studentSchema = z.object({
  id: z.int().positive().max(2147483647),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  active: z.boolean(),
  deactivatedAt: z.iso.datetime().nullable(),
  archivedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const studentsResponseSchema = z.array(studentSchema);

