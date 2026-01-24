import { describe, it, expect } from "vitest";
import {
  toApiCurrency,
  fromApiCurrency,
  formatCurrency,
  formatApiCurrency,
} from "../../../src/utils/currency.js";

describe("Currency Utilities", () => {
  describe("toApiCurrency", () => {
    it("converts whole numbers to cents string", () => {
      expect(toApiCurrency(100)).toBe("10000");
      expect(toApiCurrency(1)).toBe("100");
      expect(toApiCurrency(0)).toBe("0");
    });

    it("converts decimal amounts to cents string", () => {
      expect(toApiCurrency(1000.25)).toBe("100025");
      expect(toApiCurrency(99.99)).toBe("9999");
      expect(toApiCurrency(0.01)).toBe("1");
    });

    it("handles floating point precision correctly", () => {
      expect(toApiCurrency(19.99)).toBe("1999");
      expect(toApiCurrency(0.1)).toBe("10");
      expect(toApiCurrency(0.001)).toBe("0"); // rounds down
    });

    it("handles large numbers", () => {
      expect(toApiCurrency(1000000)).toBe("100000000");
    });
  });

  describe("fromApiCurrency", () => {
    it("converts cents string to decimal amount", () => {
      expect(fromApiCurrency("10000")).toBe(100);
      expect(fromApiCurrency("100025")).toBe(1000.25);
      expect(fromApiCurrency("1")).toBe(0.01);
    });

    it("handles zero", () => {
      expect(fromApiCurrency("0")).toBe(0);
    });

    it("handles invalid input gracefully", () => {
      expect(fromApiCurrency("")).toBe(0);
      expect(fromApiCurrency("abc")).toBe(0);
      expect(fromApiCurrency("12.34")).toBe(0.12); // parseInt truncates
    });

    it("handles large numbers", () => {
      expect(fromApiCurrency("100000000")).toBe(1000000);
    });
  });

  describe("formatCurrency", () => {
    it("formats amount with CZK currency", () => {
      const result = formatCurrency(1000.25, "CZK");
      // Format varies by locale, check it contains the amount
      expect(result).toContain("1");
      expect(result).toContain("000");
    });

    it("formats amount with EUR currency", () => {
      const result = formatCurrency(1000.25, "EUR");
      expect(result).toContain("1");
    });

    it("formats amount with USD currency", () => {
      const result = formatCurrency(1000.25, "USD");
      expect(result).toContain("1");
    });

    it("uses CZK as default currency", () => {
      const result = formatCurrency(100);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });
  });

  describe("formatApiCurrency", () => {
    it("formats API cents string with currency", () => {
      const result = formatApiCurrency("100025", "CZK");
      expect(result).toContain("1");
      expect(result).toContain("000");
    });

    it("uses CZK as default currency", () => {
      const result = formatApiCurrency("10000");
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });
  });
});
