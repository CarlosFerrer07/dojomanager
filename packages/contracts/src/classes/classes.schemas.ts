import { z } from "zod";

const positiveInteger = z.int().positive().max(2147483647);

export const classIdSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(positiveInteger);

const classDateTime = z.iso.datetime().refine(
  (value) => !value.startsWith("0000-") && !/\.\d{4,}Z$/.test(value),
  { message: "Expected a UTC date with at most millisecond precision" },
);

export const classesQuerySchema = z.strictObject({
  active: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

const classFields = z.strictObject({
  name: z.string().trim().min(1),
  description: z.string().nullable().optional(),
  startsAt: classDateTime,
  endsAt: classDateTime,
  capacity: positiveInteger,
});

function hasValidSchedule({
  startsAt,
  endsAt,
}: {
  startsAt?: string;
  endsAt?: string;
}) {
  return (
    startsAt === undefined ||
    endsAt === undefined ||
    Date.parse(endsAt) > Date.parse(startsAt)
  );
}

const invalidSchedule = {
  message: "End date must be after start date",
  path: ["endsAt"],
};

export const createClassSchema = classFields.refine(
  hasValidSchedule,
  invalidSchedule,
);

export const updateClassSchema = classFields
  .partial()
  .refine((value) => Object.values(value).some((field) => field !== undefined), {
    message: "At least one field is required",
  })
  .refine(hasValidSchedule, invalidSchedule);

export const classSchema = z
  .object({
    id: positiveInteger,
    name: z.string(),
    description: z.string().nullable(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    capacity: positiveInteger,
    active: z.boolean(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .refine(hasValidSchedule, invalidSchedule);

export const classesResponseSchema = z.array(classSchema);
