import { describe, expect, it } from "vitest";

import {
  canSaveFocus,
  clampFocusMinutes,
  formatClock,
  pausePomodoro,
  pomodoroStatus,
  resumePomodoro,
  startBreak,
  startPomodoro,
  stepFocusMinutes,
} from "./pomodoro";

const MIN = 60_000;
const t0 = Date.UTC(2027, 2, 1, 9, 0);

describe("pomodoro timer", () => {
  it("counts down the focus phase from the clock", () => {
    const state = startPomodoro(t0, 25, 5, "chem.general.t01");
    expect(pomodoroStatus(state, t0)).toMatchObject({
      phase: "focus",
      remainingMs: 25 * MIN,
      fraction: 0,
      finished: false,
    });
    expect(pomodoroStatus(state, t0 + 10 * MIN).remainingMs).toBe(15 * MIN);
    expect(pomodoroStatus(state, t0 + 30 * MIN)).toMatchObject({
      remainingMs: 0,
      fraction: 1,
      finished: true,
    });
  });

  it("stops the clock while paused", () => {
    let state = startPomodoro(t0, 25, 5);
    state = pausePomodoro(state, t0 + 5 * MIN);
    expect(pomodoroStatus(state, t0 + 50 * MIN)).toMatchObject({
      paused: true,
      remainingMs: 20 * MIN,
    });
    state = resumePomodoro(state, t0 + 50 * MIN);
    expect(state.pausedMs).toBe(45 * MIN);
    expect(pomodoroStatus(state, t0 + 60 * MIN).remainingMs).toBe(10 * MIN);
    // Pausing twice keeps the first pause; resuming a running timer is a no-op.
    expect(pausePomodoro(pausePomodoro(state, 1), 2).pausedAt).toBe(1);
    expect(resumePomodoro(state, t0)).toBe(state);
  });

  it("runs the break with its own length", () => {
    const state = startBreak(startPomodoro(t0, 25, 5), t0 + 25 * MIN);
    expect(pomodoroStatus(state, t0 + 27 * MIN)).toMatchObject({
      phase: "break",
      remainingMs: 3 * MIN,
    });
  });

  it("formats the clock", () => {
    expect(formatClock(25 * MIN)).toBe("25:00");
    expect(formatClock(245_001)).toBe("4:06");
    expect(formatClock(0)).toBe("0:00");
  });

  it("only saves focus sessions that really ran", () => {
    expect(canSaveFocus(t0, 25, t0 + 25 * MIN)).toBe(true);
    expect(canSaveFocus(t0, 25, t0 + 24.5 * MIN)).toBe(true);
    expect(canSaveFocus(t0, 25, t0 + 20 * MIN)).toBe(false);
    expect(canSaveFocus(t0, 25, t0 + 13 * 60 * MIN)).toBe(false);
    expect(canSaveFocus(Number.NaN, 25, t0)).toBe(false);
  });

  it("keeps a picked focus length to whole minutes from 5 to 120", () => {
    expect(clampFocusMinutes(25, 25)).toBe(25);
    expect(clampFocusMinutes(17.6, 25)).toBe(18);
    expect(clampFocusMinutes(1, 25)).toBe(5);
    expect(clampFocusMinutes(500, 25)).toBe(120);
    expect(clampFocusMinutes(Number.NaN, 30)).toBe(30);
  });

  it("steps the picker by 5 minutes, landing on multiples of 5", () => {
    expect(stepFocusMinutes(25, 1)).toBe(30);
    expect(stepFocusMinutes(25, -1)).toBe(20);
    expect(stepFocusMinutes(18, 1)).toBe(20);
    expect(stepFocusMinutes(18, -1)).toBe(15);
    expect(stepFocusMinutes(5, -1)).toBe(5);
    expect(stepFocusMinutes(120, 1)).toBe(120);
  });
});
