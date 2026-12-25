import { z } from 'zod';

export const studentIdSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int().positive().max(2147483647));

const booleanQueryParameter = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')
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
    message: 'At least one field is required',
  });

export type StudentsQueryDto = z.infer<typeof studentsQuerySchema>;
export type CreateStudentDto = z.infer<typeof createStudentSchema>;
export type UpdateStudentDto = z.infer<typeof updateStudentSchema>;
