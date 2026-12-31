import { describe, expect, it } from "vitest";
import {
  classIdSchema,
  classesQuerySchema,
  classesResponseSchema,
  classSchema,
  createClassSchema,
  updateClassSchema,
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

const classInput = {
  name: "Karate",
  description: null,
  startsAt: "2026-01-03T09:00:00Z",
  endsAt: "2026-01-03T10:00:00.123Z",
  capacity: 12,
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

describe("class list query", () => {
  it.each([["true", true], ["false", false]])(
    "parses active=%s as %s",
    (input, expected) => {
      expect(classesQuerySchema.parse({ active: input })).toEqual({
        active: expected,
      });
    },
  );

  it("allows an omitted filter", () => {
    expect(classesQuerySchema.parse({})).toEqual({});
  });

  it.each([{ active: "True" }, { active: ["true", "false"] }, { name: "Karate" }])(
    "rejects an invalid query %j",
    (query) => {
      expect(classesQuerySchema.safeParse(query).success).toBe(false);
    },
  );
});

describe("class creation", () => {
  it("trims the name and accepts both a null description and maximum capacity", () => {
    const input = { ...classInput, name: " Karate ", capacity: 2147483647 };

    const result = createClassSchema.parse(input);

    expect(result).toEqual({ ...input, name: "Karate" });
  });

  it("allows an omitted description", () => {
    const { description: _description, ...input } = classInput;

    const result = createClassSchema.parse(input);

    expect(result).toEqual(input);
  });

  it.each([
    { name: "   " },
    { capacity: 0 },
    { capacity: -1 },
    { capacity: 1.5 },
    { capacity: 2147483648 },
    { capacity: "12" },
    { startsAt: "2026-02-30T09:00:00Z" },
    { startsAt: "2026-01-03T09:00:00+00:00" },
    { startsAt: "2026-01-03T09:00:00" },
    { startsAt: "2026-01-03T09:00:00.1234Z" },
    { endsAt: "2026-01-03T09:00:00.000Z" },
    { endsAt: "2026-01-03T08:59:59Z" },
    { active: false },
    { id: 1 },
  ])("rejects invalid creation fields %j", (overrides) => {
    const result = createClassSchema.safeParse({ ...classInput, ...overrides });

    expect(result.success).toBe(false);
  });
});

describe("class updates", () => {
  it.each([
    { description: null },
    { startsAt: classInput.startsAt },
    { endsAt: classInput.endsAt },
    { startsAt: classInput.startsAt, endsAt: classInput.endsAt },
  ])("accepts a partial update %j", (input) => {
    const result = updateClassSchema.parse(input);

    expect(result).toEqual(input);
  });

  it.each([
    {},
    { name: undefined },
    { name: " " },
    { capacity: 2147483648 },
    { active: true, name: "Karate" },
    { unknown: true },
    { endsAt: "2026-01-03T10:00:00.0000Z" },
    { startsAt: classInput.endsAt, endsAt: classInput.startsAt },
  ])("rejects an invalid update %j", (input) => {
    const result = updateClassSchema.safeParse(input);

    expect(result.success).toBe(false);
  });
});
