import { describe, expect, it } from "vitest";
import {
  classIdSchema,
  classesResponseSchema,
  classSchema,
} from "../src/classes/index.js";
import type { ClassResponseDto } from "../src/classes/index.js";

const classResponse: ClassResponseDto = {
  id: 1,
  name: "Karate",
  description: null,
  startsAt: "2026-01-03T09:00:00.123Z",
  endsAt: "2026-01-03T10:00:00.456Z",
  capacity: 12,
  active: false,
  createdAt: "2026-01-01T09:00:00.789Z",
  updatedAt: "2026-01-02T09:30:00.000Z",
};

describe("class IDs", () => {
  it.each([["1", 1], ["2147483647", 2147483647]])(
    "parses %s as the integer %d",
    (input, expected) => {
      expect(classIdSchema.parse(input)).toBe(expected);
    },
  );

  it.each(["0", "-1", "1.5", "2147483648", "abc", "1e2"])(
    "rejects invalid ID %s",
    (input) => {
      expect(classIdSchema.safeParse(input).success).toBe(false);
    },
  );
});

describe("class responses", () => {
  it("accepts an inactive class with a null description", () => {
    expect(classSchema.parse(classResponse)).toStrictEqual(classResponse);
  });

  it.each([
    { capacity: 0 },
    { capacity: -1 },
    { capacity: 1.5 },
    { capacity: 2147483648 },
    { startsAt: "2026-01-03" },
    { endsAt: "invalid" },
    { createdAt: "infinity" },
    { updatedAt: "2026-01-02T09:30:00" },
    { endsAt: classResponse.startsAt },
    { endsAt: "2026-01-03T09:00:00.122Z" },
  ])("rejects invalid class fields %j", (overrides) => {
    const result = classSchema.safeParse({ ...classResponse, ...overrides });

    expect(result.success).toBe(false);
  });

  it("accepts a list of classes", () => {
    expect(classesResponseSchema.parse([classResponse])).toStrictEqual([
      classResponse,
    ]);
  });

  it("accepts an empty class list", () => {
    expect(classesResponseSchema.parse([])).toStrictEqual([]);
  });
});
