import assert from "node:assert/strict";
import { isExpired, isPreSeason, status, todayPosition, type Season } from "./season.ts";

const grandecoSeasonWithDelayedOpening: Season[] = [
  {
    label: "26-27",
    areas: [
      {
        periods: [
          { name: "プレ", kind: "pre", start: "2026-11-21", end: "2026-12-11" },
          { name: "全面", kind: "on", start: "2026-12-12", end: "2027-03-22" },
          { name: "春", kind: "spring", start: "2027-03-23", end: "2027-04-11" },
        ],
        closures: [
          { start: "2026-11-21", end: "2026-11-23" },
          { start: "2027-01-10", end: "2027-01-10" },
          { start: "2027-04-05", end: "2027-04-11" },
        ],
      },
    ],
  },
];
const label = (t: string) => status(grandecoSeasonWithDelayedOpening, t).label;

assert.equal(label("2026-11-20"), "11/24 オープン予定");
assert.equal(label("2026-11-22"), "11/24 オープン予定");
assert.equal(label("2026-11-24"), "営業中");
assert.equal(label("2027-01-10"), "終日クローズ");
assert.equal(label("2027-04-04"), "営業中");
assert.equal(label("2027-04-05"), "シーズン終了");
assert.equal(label("2027-06-30"), "シーズン終了");
assert.equal(label("2027-07-01"), "シーズン前");
assert.equal(label("2027-08-01"), "シーズン前");
assert.equal(status([], "2026-11-22").label, "シーズン前");

const tazawakoDelayedOpening: Season[] = [
  {
    label: "26-27",
    areas: [
      {
        periods: [{ name: "営業期間", kind: "on", start: "2026-12-19", end: "2027-03-28" }],
        closures: [
          { start: "2026-12-19", end: "2026-12-25", reason: "積雪不足" },
          { start: "2026-12-26" },
        ],
      },
    ],
  },
];
assert.equal(status(tazawakoDelayedOpening, "2026-12-18").label, "12/19 オープン予定");
for (const date of ["2026-12-19", "2026-12-25", "2026-12-26", "2027-01-10"])
  assert.equal(status(tazawakoDelayedOpening, date).label, "オープン延期・開始日未定");

const closureSeason = (areas: Season["areas"]): Season[] => [{ label: "test", areas }];
const tazawakoPeriod = [
  { name: "営業期間", kind: "on" as const, start: "2026-12-19", end: "2027-03-28" },
];
assert.equal(
  status(
    closureSeason([
      {
        periods: tazawakoPeriod,
        closures: [
          { start: "2026-12-19", end: "2026-12-20" },
          { start: "2026-12-21", end: "2026-12-23" },
          { start: "2026-12-24", end: "2026-12-25" },
          { start: "2026-12-26" },
        ],
      },
    ]),
    "2026-12-19",
  ).label,
  "オープン延期・開始日未定",
);
const chainedClosures = [{ start: "2026-12-19", end: "2026-12-25" }, { start: "2026-12-26" }];
assert.equal(
  status(closureSeason([{ periods: [], closures: chainedClosures }]), "2026-12-18").label,
  "シーズン前",
);
assert.equal(
  status(closureSeason([{ periods: [], closures: chainedClosures }]), "2026-12-20").label,
  "シーズン前",
);
const interruptedAreas = [
  {
    periods: [
      { ...tazawakoPeriod[0], end: "2026-12-20" },
      { ...tazawakoPeriod[0], start: "2026-12-26" },
    ],
    closures: [{ start: "2026-12-19", end: "2026-12-20" }, { start: "2026-12-26" }],
  },
];
assert.equal(status(closureSeason(interruptedAreas), "2026-12-19").label, "シーズン前");
assert.equal(status(closureSeason(interruptedAreas), "2026-12-23").label, "シーズン前");
assert.equal(
  status(closureSeason(interruptedAreas), "2026-12-26").label,
  "オープン延期・開始日未定",
);
const separateAreas = [
  {
    periods: [{ ...tazawakoPeriod[0], end: "2026-12-20" }],
    closures: [{ start: "2026-12-19", end: "2026-12-20" }],
  },
  { periods: [{ ...tazawakoPeriod[0], start: "2026-12-21" }], closures: [{ start: "2026-12-21" }] },
];
assert.equal(status(closureSeason(separateAreas), "2026-12-19").label, "シーズン前");
assert.equal(status(closureSeason(separateAreas), "2026-12-21").label, "オープン延期・開始日未定");
const gapClosures = [{ start: "2026-12-19", end: "2026-12-20" }, { start: "2026-12-26" }];
assert.equal(
  status(closureSeason([{ periods: tazawakoPeriod, closures: gapClosures }]), "2026-12-19").label,
  "12/21 オープン予定",
);
assert.equal(
  status(closureSeason([{ periods: tazawakoPeriod, closures: gapClosures }]), "2026-12-22").label,
  "営業中",
);

const grandeco26_27: Season[] = [
  {
    label: "26-27",
    areas: [
      {
        periods: [
          { name: "プレシーズン", kind: "pre", start: "2026-11-21", end: "2026-12-25" },
          { name: "オンシーズン", kind: "on", start: "2026-12-26", end: "2027-03-22" },
          { name: "春シーズン", kind: "spring", start: "2027-03-23", end: "2027-04-11" },
        ],
        closures: [
          { start: "2026-11-21", end: "2026-11-30", reason: "北塩原村区域停電" },
          { start: "2026-12-18", end: "2026-12-18", reason: "強風" },
        ],
      },
    ],
  },
];
assert.equal(status(grandeco26_27, "2026-12-17").label, "営業中");
assert.deepEqual(status(grandeco26_27, "2026-12-18"), {
  label: "終日クローズ",
  tone: "closed",
});
assert.equal(status(grandeco26_27, "2026-12-19").label, "営業中");
assert.equal(status(grandeco26_27, "2026-12-21").label, "営業中");
assert.equal(status(grandeco26_27, "2026-12-25").label, "営業中");
assert.equal(status(grandeco26_27, "2026-12-26").label, "営業中");

const period = [{ name: "全面", kind: "on" as const, start: "2026-12-01", end: "2026-12-31" }];
const oneDay = { start: "2026-12-18", end: "2026-12-18" };
const multiDay = { start: "2026-12-17", end: "2026-12-19" };
assert.deepEqual(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2026-12-01", end: "2026-12-01" }] }]),
    "2026-12-01",
  ),
  { label: "終日クローズ", tone: "closed" },
);
assert.equal(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2026-12-01", end: "2026-12-01" }] }]),
    "2026-11-30",
  ).label,
  "12/2 オープン予定",
);
assert.equal(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2026-12-01", end: "2026-12-01" }] }]),
    "2026-12-02",
  ).label,
  "営業中",
);
assert.deepEqual(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2026-12-31", end: "2026-12-31" }] }]),
    "2026-12-31",
  ),
  { label: "終日クローズ", tone: "closed" },
);
assert.equal(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2026-12-31", end: "2026-12-31" }] }]),
    "2026-12-30",
  ).label,
  "営業中",
);
assert.equal(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2026-12-31", end: "2026-12-31" }] }]),
    "2027-01-01",
  ).label,
  "シーズン終了",
);
assert.equal(
  status(
    closureSeason([{ periods: period, closures: [{ start: "2027-01-05", end: "2027-01-05" }] }]),
    "2027-01-05",
  ).label,
  "シーズン終了",
);
assert.equal(
  status(
    closureSeason([
      { periods: period, closures: [{ start: "2026-12-01", end: "2026-12-01" }] },
      { periods: period, closures: [{ start: "2026-12-01", end: "2026-12-03" }] },
    ]),
    "2026-12-01",
  ).label,
  "12/2 オープン予定",
);
assert.equal(
  status(closureSeason([{ periods: period, closures: [multiDay] }]), "2026-12-18").label,
  "休業中",
);
assert.equal(
  status(
    closureSeason([
      { periods: period, closures: [oneDay] },
      { periods: period, closures: [multiDay] },
    ]),
    "2026-12-18",
  ).label,
  "休業中",
);
assert.equal(
  status(
    closureSeason([
      { periods: period, closures: [oneDay] },
      { periods: period, closures: [oneDay] },
    ]),
    "2026-12-18",
  ).label,
  "終日クローズ",
);
assert.equal(
  status(
    closureSeason([
      { periods: period, closures: [oneDay] },
      { periods: period, closures: [] },
    ]),
    "2026-12-18",
  ).label,
  "営業中",
);
assert.equal(
  status(
    closureSeason([
      {
        periods: [
          { ...period[0], end: "2026-12-17" },
          { ...period[0], start: "2026-12-19" },
        ],
        closures: [],
      },
    ]),
    "2026-12-18",
  ).label,
  "休業中",
);

const unknownReopenDate: Season[] = [
  {
    label: "26-27",
    areas: [
      {
        periods: [{ name: "プレ", kind: "pre", start: "2026-11-21", end: "2027-04-11" }],
        closures: [{ start: "2026-11-21", reason: "オープン延期" }],
      },
    ],
  },
];
assert.equal(status(unknownReopenDate, "2026-11-20").label, "11/21 オープン予定");
assert.equal(status(unknownReopenDate, "2026-11-21").label, "オープン延期・開始日未定");
assert.equal(status(unknownReopenDate, "2026-11-24").label, "オープン延期・開始日未定");
assert.equal(status(unknownReopenDate, "2027-04-12").label, "オープン延期・開始日未定");
assert.equal(isPreSeason(grandecoSeasonWithDelayedOpening, "2026-11-20"), true);
assert.equal(isPreSeason(grandecoSeasonWithDelayedOpening, "2026-11-21"), false);
assert.equal(isExpired(undefined, "2026-11-22"), false);
assert.equal(isExpired("2026-11-22", "2026-11-22"), false);
assert.equal(isExpired("2026-11-21", "2026-11-22"), true);

const axisStart = Date.parse("2026-11-01T06:00:00+09:00");
const axisEnd = Date.parse("2027-06-01T06:00:00+09:00");
assert.equal(todayPosition(axisStart, axisEnd, "2026-11-01"), 0);
assert.equal(todayPosition(axisStart, axisEnd, "2027-06-01"), null);
console.log("ok");
