import type { z } from "zod";
import type {
  classIdSchema,
  classSchema,
  classesResponseSchema,
} from "./classes.schemas.js";

export type ClassId = z.infer<typeof classIdSchema>;
export type ClassResponseDto = z.infer<typeof classSchema>;
export type ClassesResponseDto = z.infer<typeof classesResponseSchema>;
