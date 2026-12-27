import type { z } from "zod";
import type {
  createStudentSchema,
  studentIdSchema,
  studentSchema,
  studentsQuerySchema,
  studentsResponseSchema,
  updateStudentSchema,
} from "./students.schemas.js";

export type StudentsQueryDto = z.infer<typeof studentsQuerySchema>;
export type CreateStudentDto = z.infer<typeof createStudentSchema>;
export type UpdateStudentDto = z.infer<typeof updateStudentSchema>;
export type StudentResponseDto = z.infer<typeof studentSchema>;
export type StudentId = z.infer<typeof studentIdSchema>;
export type StudentsResponseDto = z.infer<typeof studentsResponseSchema>;
