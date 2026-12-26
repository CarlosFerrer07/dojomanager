import { describe, expect, it } from "vitest";
import {
  createStudentSchema,
  updateStudentSchema,
  studentIdSchema,
  studentsQuerySchema,
  studentSchema,
} from "../src/students/index.js";

const student = {
  id: 1,
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  active: true,
  deactivatedAt: null,
  archivedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("student requests", () => {
  it("trims create fields", () => {
    const input = {
      firstName: " Ada ",
      lastName: " Lovelace ",
      email: " ada@example.com ",
    };
    const result = createStudentSchema.parse(input);
    expect(result).toEqual({
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
    });
  });

  it.each([
    { firstName: "", lastName: "Lovelace", email: "ada@example.com" },
    { firstName: "Ada", lastName: " ", email: "ada@example.com" },
    { firstName: "Ada", lastName: "Lovelace", email: "invalid" },
    { firstName: "Ada", lastName: "Lovelace" },
    {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      active: true,
    },
  ])("rejects invalid create input %j", (input) => {
    const result = createStudentSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it.each([{}, { active: false }, { email: "invalid" }])(
    "rejects invalid updates %j",
    (input) => {
      const result = updateStudentSchema.safeParse(input);
      expect(result.success).toBe(false);
    },
  );

  it("accepts a partial update", () => {
    const result = updateStudentSchema.parse({ firstName: " Ada " });
    expect(result).toEqual({ firstName: "Ada" });
  });

  it.each(["0", "-1", "1.5", "2147483648", "abc"])(
    "rejects invalid id %s",
    (input) => {
      const result = studentIdSchema.safeParse(input);
      expect(result.success).toBe(false);
    },
  );

  it("transforms ids and query booleans", () => {
    expect(studentIdSchema.parse("2147483647")).toBe(2147483647);
    expect(
      studentsQuerySchema.parse({ active: "false", archived: "true" }),
    ).toEqual({ active: false, archived: true });
    expect(studentsQuerySchema.parse({})).toEqual({});
  });

  it.each([{ active: "1" }, { archived: true }, { unknown: "true" }])(
    "rejects invalid query %j",
    (input) => {
      const result = studentsQuerySchema.safeParse(input);
      expect(result.success).toBe(false);
    },
  );
});

describe("student responses", () => {
  it("accepts serialized dates and nullable lifecycle dates", () => {
    expect(studentSchema.parse(student)).toEqual(student);
    const archived = {
      ...student,
      deactivatedAt: student.createdAt,
      archivedAt: student.updatedAt,
    };
    expect(studentSchema.parse(archived)).toEqual(archived);
  });

  it.each([
    { createdAt: new Date() },
    { updatedAt: "invalid" },
    { deactivatedAt: undefined },
    { archivedAt: "invalid" },
    { active: "true" },
    { id: "1" },
  ])("rejects malformed response fields %j", (fields) => {
    const result = studentSchema.safeParse({ ...student, ...fields });
    expect(result.success).toBe(false);
  });
});
