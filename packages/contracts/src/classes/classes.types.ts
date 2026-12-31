import type { z } from "zod";
import type {
  classIdSchema,
  classSchema,
  classesQuerySchema,
  classesResponseSchema,
  createClassSchema,
  updateClassSchema,
} from "./classes.schemas.js";

export type ClassId = z.infer<typeof classIdSchema>;
export type ClassResponseDto = z.infer<typeof classSchema>;
export type ClassesQueryDto = z.infer<typeof classesQuerySchema>;
export type ClassesResponseDto = z.infer<typeof classesResponseSchema>;
export type CreateClassDto = z.infer<typeof createClassSchema>;
export type UpdateClassDto = z.infer<typeof updateClassSchema>;
