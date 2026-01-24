import { describe, it, expect } from "vitest";
import {
  buildPaginationParams,
  parsePaginatedResponse,
} from "../../../src/utils/pagination.js";

describe("Pagination Utilities", () => {
  describe("buildPaginationParams", () => {
    it("returns empty object when page is undefined", () => {
      const result = buildPaginationParams(undefined);
      expect(result).toEqual({});
    });

    it("returns p parameter for page 0", () => {
      const result = buildPaginationParams(0);
      expect(result).toEqual({ p: "0" });
    });

    it("returns p parameter for positive page numbers", () => {
      expect(buildPaginationParams(1)).toEqual({ p: "1" });
      expect(buildPaginationParams(5)).toEqual({ p: "5" });
      expect(buildPaginationParams(100)).toEqual({ p: "100" });
    });

    it("ignores negative page numbers", () => {
      const result = buildPaginationParams(-1);
      expect(result).toEqual({});
    });
  });

  describe("parsePaginatedResponse", () => {
    it("parses response with correct pagination info", () => {
      const data = [{ id: 1 }, { id: 2 }];
      const result = parsePaginatedResponse(data, 50, 0, 20);

      expect(result).toEqual({
        data,
        total: 50,
        page: 0,
        perPage: 20,
        hasMore: true,
      });
    });

    it("calculates hasMore correctly when more pages exist", () => {
      const data = Array(20).fill({ id: 1 });
      const result = parsePaginatedResponse(data, 100, 0, 20);
      expect(result.hasMore).toBe(true);
    });

    it("calculates hasMore correctly when on last page", () => {
      const data = Array(10).fill({ id: 1 });
      const result = parsePaginatedResponse(data, 50, 2, 20);
      expect(result.hasMore).toBe(false); // (2+1)*20 = 60 >= 50
    });

    it("calculates hasMore correctly when exact page boundary", () => {
      const data = Array(20).fill({ id: 1 });
      const result = parsePaginatedResponse(data, 40, 1, 20);
      expect(result.hasMore).toBe(false); // (1+1)*20 = 40 >= 40
    });

    it("uses default page 0", () => {
      const result = parsePaginatedResponse([{ id: 1 }], 10);
      expect(result.page).toBe(0);
    });

    it("uses default perPage 20", () => {
      const result = parsePaginatedResponse([{ id: 1 }], 10);
      expect(result.perPage).toBe(20);
    });

    it("handles empty data array", () => {
      const result = parsePaginatedResponse([], 0, 0, 20);
      expect(result).toEqual({
        data: [],
        total: 0,
        page: 0,
        perPage: 20,
        hasMore: false,
      });
    });
  });
});
