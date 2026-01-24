import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  formatDate,
  formatDateTime,
  parseDate,
  parseDateTime,
  today,
} from "../../../src/utils/dates.js";

describe("Date Utilities", () => {
  describe("formatDate", () => {
    it("formats date to YYYY-MM-DD", () => {
      const date = new Date(2024, 0, 15); // January 15, 2024
      expect(formatDate(date)).toBe("2024-01-15");
    });

    it("pads single digit months and days", () => {
      const date = new Date(2024, 0, 5); // January 5, 2024
      expect(formatDate(date)).toBe("2024-01-05");
    });

    it("handles December correctly", () => {
      const date = new Date(2024, 11, 31); // December 31, 2024
      expect(formatDate(date)).toBe("2024-12-31");
    });

    it("handles edge dates", () => {
      const date = new Date(2024, 0, 1);
      expect(formatDate(date)).toBe("2024-01-01");
    });
  });

  describe("formatDateTime", () => {
    it("formats datetime to ISO format without timezone", () => {
      const date = new Date(2024, 0, 15, 10, 30, 45);
      expect(formatDateTime(date)).toBe("2024-01-15T10:30:45");
    });

    it("pads single digit time components", () => {
      const date = new Date(2024, 0, 15, 5, 5, 5);
      expect(formatDateTime(date)).toBe("2024-01-15T05:05:05");
    });

    it("handles midnight", () => {
      const date = new Date(2024, 0, 15, 0, 0, 0);
      expect(formatDateTime(date)).toBe("2024-01-15T00:00:00");
    });

    it("handles end of day", () => {
      const date = new Date(2024, 0, 15, 23, 59, 59);
      expect(formatDateTime(date)).toBe("2024-01-15T23:59:59");
    });
  });

  describe("parseDate", () => {
    it("parses YYYY-MM-DD date string", () => {
      const result = parseDate("2024-01-15");
      expect(result).toBeInstanceOf(Date);
      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0); // January
      expect(result.getDate()).toBe(15);
    });
  });

  describe("parseDateTime", () => {
    it("parses ISO datetime string", () => {
      const result = parseDateTime("2024-01-15T10:30:45");
      expect(result).toBeInstanceOf(Date);
      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(15);
      expect(result.getHours()).toBe(10);
      expect(result.getMinutes()).toBe(30);
      expect(result.getSeconds()).toBe(45);
    });
  });

  describe("today", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("returns today's date in YYYY-MM-DD format", () => {
      vi.setSystemTime(new Date(2024, 5, 20)); // June 20, 2024
      expect(today()).toBe("2024-06-20");
    });

    it("handles year boundaries", () => {
      vi.setSystemTime(new Date(2024, 11, 31)); // December 31, 2024
      expect(today()).toBe("2024-12-31");
    });
  });
});
