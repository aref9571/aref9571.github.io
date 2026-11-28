import { describe, expect, it } from "vitest";
import { createEventLog } from "../../src/lib/events";

describe("createEventLog", () => {
  it("records events in the order they happen", () => {
    const log = createEventLog();
    log.record("section.viewed", "tracelite");
    log.record("project.opened", "hookline");
    expect(log.entries().map((entry) => [entry.type, entry.detail])).toEqual([
      ["section.viewed", "tracelite"],
      ["project.opened", "hookline"],
    ]);
  });

  it("drops the oldest entries past the limit", () => {
    const log = createEventLog(3);
    for (const name of ["a", "b", "c", "d"]) log.record("section.viewed", name);
    expect(log.entries().map((entry) => entry.detail)).toEqual(["b", "c", "d"]);
  });

  it("defaults to a limit of 50", () => {
    const log = createEventLog();
    for (let index = 0; index < 60; index += 1) log.record("tick");
    expect(log.entries()).toHaveLength(50);
  });

  it("stops notifying after unsubscribe", () => {
    const log = createEventLog();
    let calls = 0;
    const unsubscribe = log.subscribe(() => {
      calls += 1;
    });
    log.record("one");
    unsubscribe();
    log.record("two");
    expect(calls).toBe(1);
  });
});
