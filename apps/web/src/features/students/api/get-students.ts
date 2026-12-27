import {
  studentsResponseSchema,
  type StudentsResponseDto,
} from "@dojomanager/contracts/students";
import type { StudentFilter } from "../types/student-filter";

export async function getStudents(
  filter: StudentFilter,
  signal: AbortSignal,
): Promise<StudentsResponseDto> {
  const params = new URLSearchParams();

  switch (filter) {
    case "active":
      params.set("active", "true");
      break;

    case "inactive":
      params.set("active", "false");
      break;

    case "archived":
      params.set("archived", "true");
      break;

    case "all":
      break;
  }

  const query = params.toString();
  const response = await fetch(
    query ? `/api/students?${query}` : "/api/students",
    {
      headers: { Accept: "application/json" },
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`The students request failed (${response.status}).`);
  }

  const students = studentsResponseSchema.safeParse(await response.json());
  if (!students.success) {
    throw new Error("The students response was invalid.");
  }

  return students.data;
}
