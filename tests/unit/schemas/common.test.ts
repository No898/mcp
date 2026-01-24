import { describe, it, expect } from "vitest";
import {
  idSchema,
  uuidSchema,
  dateSchema,
  dateTimeSchema,
  currencyAmountSchema,
  currencyCodeSchema,
  currencySchema,
  stateTypeSchema,
  stateSchema,
  prioritySchema,
  paginationSchema,
  userBasicSchema,
  dateRangeSchema,
  workerFilterSchema,
} from "../../../src/schemas/common.js";

describe("Schema Validation", () => {
  describe("idSchema", () => {
    it("accepts positive integers", () => {
      expect(idSchema.safeParse(1).success).toBe(true);
      expect(idSchema.safeParse(100).success).toBe(true);
      expect(idSchema.safeParse(999999).success).toBe(true);
    });

    it("rejects zero", () => {
      expect(idSchema.safeParse(0).success).toBe(false);
    });

    it("rejects negative numbers", () => {
      expect(idSchema.safeParse(-1).success).toBe(false);
    });

    it("rejects non-integers", () => {
      expect(idSchema.safeParse(1.5).success).toBe(false);
    });

    it("rejects non-numbers", () => {
      expect(idSchema.safeParse("1").success).toBe(false);
      expect(idSchema.safeParse(null).success).toBe(false);
    });
  });

  describe("uuidSchema", () => {
    it("accepts valid UUIDs", () => {
      expect(uuidSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success).toBe(true);
      expect(uuidSchema.safeParse("123e4567-e89b-12d3-a456-426614174000").success).toBe(true);
    });

    it("rejects invalid UUIDs", () => {
      expect(uuidSchema.safeParse("not-a-uuid").success).toBe(false);
      expect(uuidSchema.safeParse("").success).toBe(false);
      expect(uuidSchema.safeParse("123").success).toBe(false);
    });
  });

  describe("dateSchema", () => {
    it("accepts YYYY-MM-DD format", () => {
      expect(dateSchema.safeParse("2024-01-15").success).toBe(true);
      expect(dateSchema.safeParse("2024-12-31").success).toBe(true);
      expect(dateSchema.safeParse("2000-01-01").success).toBe(true);
    });

    it("rejects invalid date formats", () => {
      expect(dateSchema.safeParse("01-15-2024").success).toBe(false);
      expect(dateSchema.safeParse("2024/01/15").success).toBe(false);
      expect(dateSchema.safeParse("2024-1-15").success).toBe(false);
      expect(dateSchema.safeParse("").success).toBe(false);
    });
  });

  describe("dateTimeSchema", () => {
    it("accepts ISO datetime format without timezone", () => {
      expect(dateTimeSchema.safeParse("2024-01-15T10:30:00").success).toBe(true);
      expect(dateTimeSchema.safeParse("2024-12-31T23:59:59").success).toBe(true);
    });

    it("rejects invalid datetime formats", () => {
      expect(dateTimeSchema.safeParse("2024-01-15").success).toBe(false);
      expect(dateTimeSchema.safeParse("2024-01-15T10:30").success).toBe(false);
      expect(dateTimeSchema.safeParse("2024-01-15T10:30:00Z").success).toBe(false);
    });
  });

  describe("currencyAmountSchema", () => {
    it("accepts digit strings", () => {
      expect(currencyAmountSchema.safeParse("100025").success).toBe(true);
      expect(currencyAmountSchema.safeParse("0").success).toBe(true);
      expect(currencyAmountSchema.safeParse("999999999").success).toBe(true);
    });

    it("rejects non-digit strings", () => {
      expect(currencyAmountSchema.safeParse("100.25").success).toBe(false);
      expect(currencyAmountSchema.safeParse("-100").success).toBe(false);
      expect(currencyAmountSchema.safeParse("").success).toBe(false);
      expect(currencyAmountSchema.safeParse("abc").success).toBe(false);
    });

    it("rejects non-strings", () => {
      expect(currencyAmountSchema.safeParse(100).success).toBe(false);
    });
  });

  describe("currencyCodeSchema", () => {
    it("accepts valid currency codes", () => {
      expect(currencyCodeSchema.safeParse("CZK").success).toBe(true);
      expect(currencyCodeSchema.safeParse("EUR").success).toBe(true);
      expect(currencyCodeSchema.safeParse("USD").success).toBe(true);
    });

    it("rejects invalid currency codes", () => {
      expect(currencyCodeSchema.safeParse("GBP").success).toBe(false);
      expect(currencyCodeSchema.safeParse("czk").success).toBe(false);
      expect(currencyCodeSchema.safeParse("").success).toBe(false);
    });
  });

  describe("currencySchema", () => {
    it("accepts valid currency objects", () => {
      const result = currencySchema.safeParse({
        amount: "100025",
        currency: "CZK",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid currency objects", () => {
      expect(currencySchema.safeParse({ amount: "100", currency: "GBP" }).success).toBe(false);
      expect(currencySchema.safeParse({ amount: 100, currency: "CZK" }).success).toBe(false);
      expect(currencySchema.safeParse({ amount: "100" }).success).toBe(false);
    });
  });

  describe("stateTypeSchema", () => {
    it("accepts valid state types", () => {
      expect(stateTypeSchema.safeParse("active").success).toBe(true);
      expect(stateTypeSchema.safeParse("archived").success).toBe(true);
      expect(stateTypeSchema.safeParse("finished").success).toBe(true);
      expect(stateTypeSchema.safeParse("deleted").success).toBe(true);
      expect(stateTypeSchema.safeParse("template").success).toBe(true);
    });

    it("rejects invalid state types", () => {
      expect(stateTypeSchema.safeParse("pending").success).toBe(false);
      expect(stateTypeSchema.safeParse("").success).toBe(false);
    });
  });

  describe("stateSchema", () => {
    it("accepts valid state objects", () => {
      const result = stateSchema.safeParse({ id: 1, state: "active" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid state objects", () => {
      expect(stateSchema.safeParse({ id: 0, state: "active" }).success).toBe(false);
      expect(stateSchema.safeParse({ id: 1, state: "invalid" }).success).toBe(false);
    });
  });

  describe("prioritySchema", () => {
    it("accepts valid priorities", () => {
      expect(prioritySchema.safeParse("h").success).toBe(true);
      expect(prioritySchema.safeParse("m").success).toBe(true);
      expect(prioritySchema.safeParse("l").success).toBe(true);
    });

    it("rejects invalid priorities", () => {
      expect(prioritySchema.safeParse("high").success).toBe(false);
      expect(prioritySchema.safeParse("H").success).toBe(false);
      expect(prioritySchema.safeParse("").success).toBe(false);
    });
  });

  describe("paginationSchema", () => {
    it("accepts valid pagination objects", () => {
      expect(paginationSchema.safeParse({}).success).toBe(true);
      expect(paginationSchema.safeParse({ page: 0 }).success).toBe(true);
      expect(paginationSchema.safeParse({ page: 5 }).success).toBe(true);
    });

    it("rejects negative page numbers", () => {
      expect(paginationSchema.safeParse({ page: -1 }).success).toBe(false);
    });

    it("rejects non-integer pages", () => {
      expect(paginationSchema.safeParse({ page: 1.5 }).success).toBe(false);
    });
  });

  describe("userBasicSchema", () => {
    it("accepts valid user objects", () => {
      const result = userBasicSchema.safeParse({
        id: 1,
        fullname: "John Doe",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid user objects", () => {
      expect(userBasicSchema.safeParse({ id: 1 }).success).toBe(false);
      expect(userBasicSchema.safeParse({ fullname: "John" }).success).toBe(false);
      expect(userBasicSchema.safeParse({ id: 0, fullname: "John" }).success).toBe(false);
    });
  });

  describe("dateRangeSchema", () => {
    it("accepts valid date range objects", () => {
      expect(dateRangeSchema.safeParse({}).success).toBe(true);
      expect(dateRangeSchema.safeParse({ date_from: "2024-01-01" }).success).toBe(true);
      expect(dateRangeSchema.safeParse({ date_to: "2024-12-31" }).success).toBe(true);
      expect(dateRangeSchema.safeParse({
        date_from: "2024-01-01",
        date_to: "2024-12-31",
      }).success).toBe(true);
    });

    it("rejects invalid date formats", () => {
      expect(dateRangeSchema.safeParse({ date_from: "invalid" }).success).toBe(false);
    });
  });

  describe("workerFilterSchema", () => {
    it("accepts valid worker filter objects", () => {
      expect(workerFilterSchema.safeParse({}).success).toBe(true);
      expect(workerFilterSchema.safeParse({ worker_id: 1 }).success).toBe(true);
    });

    it("rejects invalid worker IDs", () => {
      expect(workerFilterSchema.safeParse({ worker_id: 0 }).success).toBe(false);
      expect(workerFilterSchema.safeParse({ worker_id: -1 }).success).toBe(false);
    });
  });
});
