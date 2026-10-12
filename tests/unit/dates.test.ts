import { expect, test } from "@playwright/test";
import {
  compareDatesAsc,
  compareDatesDesc,
  formatDayISO,
  lastMonthRanges,
  presetDateRange,
  yearToDateRange,
} from "@/lib/dates";

test.describe("presetDateRange", () => {
  const now = new Date("2026-09-23T15:00:00Z"); // a Wednesday

  test("turns 'today' into start and end of current day", () => {
    expect(presetDateRange("today", now)).toEqual({
      date_from: "2026-09-23",
      date_to: "2026-09-23",
    });
  });

  test("turns 'yesterday' into start and end of previous day", () => {
    expect(presetDateRange("yesterday", now)).toEqual({
      date_from: "2026-09-22",
      date_to: "2026-09-22",
    });
  });

  test("turns 'week' into Monday of current week through today", () => {
    expect(presetDateRange("week", now)).toEqual({
      date_from: "2026-09-21",
      date_to: "2026-09-23",
    });
  });

  test("turns 'month' into 1st of month through today", () => {
    expect(presetDateRange("month", now)).toEqual({
      date_from: "2026-09-01",
      date_to: "2026-09-23",
    });
  });

  test("returns empty object for 'all' or unknown filter", () => {
    expect(presetDateRange("all", now)).toEqual({});
    expect(presetDateRange("", now)).toEqual({});
    expect(presetDateRange("custom", now)).toEqual({});
  });

  test("defaults now to current system time if omitted", () => {
    const range = presetDateRange("today");
    expect(range.date_from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(range.date_to).toBe(range.date_from);
  });
});

test.describe("formatDayISO", () => {
  test("formats date into YYYY-MM-DD", () => {
    expect(formatDayISO(new Date("2026-09-23T08:30:00Z"))).toBe("2026-09-23");
  });
});

test.describe("date comparators", () => {
  const dates = [
    "2026-09-23T12:00:00Z",
    "2026-09-21T09:00:00Z",
    "2026-09-25T18:00:00Z",
  ];

  test("compareDatesAsc sorts oldest to newest", () => {
    const sorted = [...dates].sort(compareDatesAsc);
    expect(sorted).toEqual([
      "2026-09-21T09:00:00Z",
      "2026-09-23T12:00:00Z",
      "2026-09-25T18:00:00Z",
    ]);
  });

  test("compareDatesDesc sorts newest to oldest", () => {
    const sorted = [...dates].sort(compareDatesDesc);
    expect(sorted).toEqual([
      "2026-09-25T18:00:00Z",
      "2026-09-23T12:00:00Z",
      "2026-09-21T09:00:00Z",
    ]);
  });
});

test.describe("lastMonthRanges", () => {
  const now = new Date("2026-09-23T15:00:00Z");

  test("lists the last months oldest first, each with its own label", () => {
    expect(lastMonthRanges(3, now).map((month) => month.label)).toEqual(["Jul", "Aug", "Sep"]);
  });

  test("closed months run to month end; the current month stops today", () => {
    expect(lastMonthRanges(3, now)).toEqual([
      { label: "Jul", date_from: "2026-07-01", date_to: "2026-07-31" },
      { label: "Aug", date_from: "2026-08-01", date_to: "2026-08-31" },
      { label: "Sep", date_from: "2026-09-01", date_to: "2026-09-23" },
    ]);
  });

  test("crosses a year boundary and a leap-year February", () => {
    expect(lastMonthRanges(3, new Date("2028-02-10T00:00:00Z"))).toEqual([
      { label: "Dec", date_from: "2027-12-01", date_to: "2027-12-31" },
      { label: "Jan", date_from: "2028-01-01", date_to: "2028-01-31" },
      { label: "Feb", date_from: "2028-02-01", date_to: "2028-02-10" },
    ]);
    expect(lastMonthRanges(2, new Date("2028-03-05T00:00:00Z"))[0]).toEqual({
      label: "Feb",
      date_from: "2028-02-01",
      date_to: "2028-02-29",
    });
  });

  test("uses UTC days, so a late-evening UTC instant doesn't move to the next month", () => {
    expect(lastMonthRanges(1, new Date("2026-09-30T23:59:00Z"))).toEqual([
      { label: "Sep", date_from: "2026-09-01", date_to: "2026-09-30" },
    ]);
  });
});

test.describe("yearToDateRange", () => {
  test("runs from 1 January to today", () => {
    expect(yearToDateRange(new Date("2026-09-28T15:00:00Z"))).toEqual({ date_from: "2026-01-01", date_to: "2026-09-28" });
  });

  test("is a single day on 1 January", () => {
    expect(yearToDateRange(new Date("2027-01-01T08:00:00Z"))).toEqual({ date_from: "2027-01-01", date_to: "2027-01-01" });
  });
});
