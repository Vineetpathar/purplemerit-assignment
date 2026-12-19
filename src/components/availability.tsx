"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Modal, Pill } from "@/components/ui";
import { Notify } from "@/components/bookings";

type Range = { start: string; end: string };
type Week = Record<string, Range[]>;
type Unavailable = { id: string; start: string; end: string };

const days = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
  { key: "sun", label: "Sunday" },
];

const defaultWeek: Week = {
  mon: [{ start: "10:00", end: "13:00" }, { start: "16:00", end: "19:00" }],
  tue: [{ start: "10:00", end: "13:00" }, { start: "16:00", end: "19:00" }],
  wed: [{ start: "10:00", end: "13:00" }, { start: "16:00", end: "19:00" }],
  thu: [{ start: "10:00", end: "13:00" }, { start: "16:00", end: "19:00" }],
  fri: [{ start: "10:00", end: "13:00" }, { start: "16:00", end: "19:00" }],
  sat: [{ start: "09:00", end: "12:00" }],
  sun: [],
};

function dateKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function seedUnavailable(): Unavailable[] {
  const start = new Date();
  start.setDate(start.getDate() + 12);
  const end = new Date();
  end.setDate(end.getDate() + 14);
  return [{ id: "seed-break", start: dateKey(start), end: dateKey(end) }];
}

function formatDateKey(key: string) {
  return new Date(`${key}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatTime(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  const suffix = hour >= 12 && hour < 24 ? "PM" : "AM";
  const shown = hour % 12 === 0 ? 12 : hour % 12;
  return `${shown}:${String(minute).padStart(2, "0")} ${suffix}`;
}

const timeOptions: string[] = [];
for (let hour = 0; hour < 24; hour++) {
  for (const minute of [0, 30]) {
    timeOptions.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
  }
}
timeOptions.push("24:00");

function rangesEqual(a: Range[], b: Range[]) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function dayError(ranges: Range[]): string | null {
  for (const range of ranges) {
    if (range.end <= range.start) return "End time must be after the start time.";
  }
  const sorted = [...ranges].sort((a, b) => a.start.localeCompare(b.start));
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start < sorted[i - 1].end) return "These hours overlap — adjust one of the ranges.";
  }
  return null;
}

function TimeSelect({
  value,
  ranges,
  selfIndex,
  onChange,
  label,
}: {
  value: string;
  ranges: Range[];
  selfIndex: number;
  onChange: (value: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      listRef.current
        ?.querySelector('[data-selected="true"]')
        ?.scrollIntoView({ block: "center" });
    }
  }, [open]);

  function inUse(option: string) {
    return ranges.some(
      (range, index) => index !== selfIndex && option >= range.start && option < range.end
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen((current) => !current)}
        className="flex w-[8.5rem] items-center justify-between rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-medium transition hover:border-neutral-300"
      >
        {formatTime(value)}
        <span className="text-muted" aria-hidden>▾</span>
      </button>
      {open && (
        <>
          <button
            aria-label="Close time list"
            className="fixed inset-0 z-20 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            ref={listRef}
            className="absolute left-0 z-30 mt-1.5 max-h-56 w-48 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-card"
          >
            {timeOptions.map((option) => {
              const used = inUse(option);
              return (
                <button
                  key={option}
                  data-selected={option === value}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                    option === value ? "bg-ink font-semibold text-cream" : "hover:bg-sand"
                  }`}
                >
                  {formatTime(option)}
                  {used && (
                    <span className={`text-xs ${option === value ? "text-cream/70" : "text-amber-700"}`}>
                      in use
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function Availability({
  notify,
  bookedCalls,
  onDirtyChange,
}: {
  notify: Notify;
  bookedCalls: { name: string; startsAt: number }[];
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [week, setWeek] = useState<Week>(defaultWeek);
  const [initialUnavailable] = useState<Unavailable[]>(seedUnavailable);
  const [unavailable, setUnavailable] = useState<Unavailable[]>(initialUnavailable);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify({ week: defaultWeek, unavailable: initialUnavailable })
  );
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [copyFrom, setCopyFrom] = useState<string | null>(null);
  const [copyTargets, setCopyTargets] = useState<Set<string>>(new Set());
  const [unavailableOpen, setUnavailableOpen] = useState(false);
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("creators-availability");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.week && parsed.unavailable) {
          setWeek(parsed.week);
          setUnavailable(parsed.unavailable);
          setSavedSnapshot(saved);
        }
      }
    } catch {
      // fresh browser, defaults are fine
    }
  }, []);

  const dirty = JSON.stringify({ week, unavailable }) !== savedSnapshot;
  const errors = useMemo(
    () => Object.fromEntries(days.map((day) => [day.key, dayError(week[day.key] ?? [])])),
    [week]
  );
  const hasError = Object.values(errors).some(Boolean);

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function updateDay(key: string, ranges: Range[]) {
    setWeek((current) => ({ ...current, [key]: ranges }));
  }

  function save() {
    if (!dirty || hasError || saving) return;
    setSaving(true);
    setTimeout(() => {
      const snapshot = JSON.stringify({ week, unavailable });
      try {
        localStorage.setItem("creators-availability", snapshot);
      } catch {
        // storage unavailable; state still counts as saved for the demo
      }
      setSavedSnapshot(snapshot);
      setSaving(false);
      setLastSaved(
        new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
      );
      notify("Availability saved", "Fans and brands now see your updated hours.");
    }, 800);
  }

  function discard() {
    const parsed = JSON.parse(savedSnapshot);
    setWeek(parsed.week);
    setUnavailable(parsed.unavailable);
    notify("Changes discarded", "Your saved hours are back.", "info");
  }

  function applyCopy() {
    if (!copyFrom || copyTargets.size === 0) return;
    const source = week[copyFrom] ?? [];
    setWeek((current) => {
      const next = { ...current };
      for (const target of copyTargets) next[target] = source.map((range) => ({ ...range }));
      return next;
    });
    const label = days.find((day) => day.key === copyFrom)?.label;
    notify(
      `Copied ${label}'s hours`,
      `Applied to ${copyTargets.size} day${copyTargets.size === 1 ? "" : "s"}. Save to publish.`,
      "info"
    );
    setCopyFrom(null);
    setCopyTargets(new Set());
  }

  const bookedInRange = useMemo(() => {
    if (!rangeStart) return [];
    const end = rangeEnd ?? rangeStart;
    return bookedCalls.filter((call) => {
      const key = dateKey(new Date(call.startsAt));
      return key >= rangeStart && key <= end;
    });
  }, [rangeStart, rangeEnd, bookedCalls]);

  function pickDate(key: string) {
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(key);
      setRangeEnd(null);
    } else if (key < rangeStart) {
      setRangeEnd(rangeStart);
      setRangeStart(key);
    } else {
      setRangeEnd(key);
    }
  }

  function addUnavailable() {
    if (!rangeStart) return;
    setUnavailable((current) =>
      [...current, { id: `off-${Date.now()}`, start: rangeStart, end: rangeEnd ?? rangeStart }].sort(
        (a, b) => a.start.localeCompare(b.start)
      )
    );
    notify(
      "Unavailable days added",
      `${formatDateKey(rangeStart)}${rangeEnd && rangeEnd !== rangeStart ? ` – ${formatDateKey(rangeEnd)}` : ""}. Save to publish.`,
      "info"
    );
    setUnavailableOpen(false);
    setRangeStart(null);
    setRangeEnd(null);
  }

  const calendarCells = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const first = new Date(year, month, 1);
    const leadBlanks = (first.getDay() + 6) % 7; // Monday-first grid
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = Array(leadBlanks).fill(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(dateKey(new Date(year, month, day)));
    }
    return cells;
  }, [calMonth]);

  const todayKey = dateKey(new Date());

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Availability</h1>
          <p className="mt-1.5 text-[15px] text-muted">
            Bookings only land inside these hours (IST).
            {lastSaved && !dirty && <span> Last saved {lastSaved}.</span>}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {dirty && <Pill tone="amber">Unsaved changes</Pill>}
          {dirty && (
            <Button variant="outline" onClick={discard} disabled={saving}>
              Discard
            </Button>
          )}
          <Button onClick={save} loading={saving} disabled={!dirty || hasError}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>

      <Card className="mt-6 p-2 sm:p-3">
        {days.map((day) => {
          const ranges = week[day.key] ?? [];
          const enabled = ranges.length > 0;
          const error = errors[day.key];
          return (
            <div
              key={day.key}
              className="relative flex flex-wrap items-start gap-x-4 gap-y-3 rounded-2xl px-3 py-4 hover:bg-cream sm:px-4"
            >
              <div className="flex w-36 shrink-0 items-center gap-3 pt-1.5">
                <button
                  role="switch"
                  aria-checked={enabled}
                  aria-label={`${day.label} availability`}
                  onClick={() =>
                    updateDay(day.key, enabled ? [] : [{ start: "10:00", end: "13:00" }])
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    enabled ? "bg-ink" : "bg-neutral-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      enabled ? "left-[1.375rem]" : "left-0.5"
                    }`}
                  />
                </button>
                <span className={`text-sm font-bold ${enabled ? "" : "text-muted"}`}>
                  {day.label}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                {!enabled && <p className="pt-2 text-sm text-muted">Unavailable</p>}
                <div className="space-y-2.5">
                  {ranges.map((range, index) => (
                    <div key={index} className="flex flex-wrap items-center gap-2.5">
                      <TimeSelect
                        label={`${day.label} range ${index + 1} start`}
                        value={range.start}
                        ranges={ranges}
                        selfIndex={index}
                        onChange={(value) =>
                          updateDay(
                            day.key,
                            ranges.map((r, i) => (i === index ? { ...r, start: value } : r))
                          )
                        }
                      />
                      <span className="text-sm text-muted">to</span>
                      <TimeSelect
                        label={`${day.label} range ${index + 1} end`}
                        value={range.end}
                        ranges={ranges}
                        selfIndex={index}
                        onChange={(value) =>
                          updateDay(
                            day.key,
                            ranges.map((r, i) => (i === index ? { ...r, end: value } : r))
                          )
                        }
                      />
                      <button
                        aria-label={`Remove ${day.label} range ${index + 1}`}
                        onClick={() => updateDay(day.key, ranges.filter((_, i) => i !== index))}
                        className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                {error && <p className="mt-2 text-[13px] font-medium text-red-600">⚠ {error}</p>}
                {enabled && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        const last = ranges[ranges.length - 1];
                        const start = last.end < "23:00" ? last.end : "18:00";
                        updateDay(day.key, [...ranges, { start, end: "20:00" }]);
                      }}
                      className="rounded-full bg-sand px-3.5 py-1.5 text-[13px] font-semibold transition hover:bg-[#EEF0E9]"
                    >
                      + Add range
                    </button>
                    <button
                      onClick={() => {
                        setCopyFrom(copyFrom === day.key ? null : day.key);
                        setCopyTargets(new Set());
                      }}
                      className="rounded-full bg-sand px-3.5 py-1.5 text-[13px] font-semibold transition hover:bg-[#EEF0E9]"
                    >
                      Copy hours to…
                    </button>
                  </div>
                )}

                {copyFrom === day.key && (
                  <Card className="relative z-10 mt-3 max-w-sm p-4 shadow-card">
                    <p className="text-sm font-bold">Copy {day.label}&apos;s hours to</p>
                    <div className="mt-3 space-y-1">
                      {days
                        .filter((target) => target.key !== day.key)
                        .map((target) => {
                          const matches = rangesEqual(week[target.key] ?? [], ranges);
                          return (
                            <label
                              key={target.key}
                              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium ${
                                matches ? "text-muted" : "cursor-pointer hover:bg-sand"
                              }`}
                            >
                              <input
                                type="checkbox"
                                disabled={matches}
                                checked={matches || copyTargets.has(target.key)}
                                onChange={(event) =>
                                  setCopyTargets((current) => {
                                    const next = new Set(current);
                                    if (event.target.checked) next.add(target.key);
                                    else next.delete(target.key);
                                    return next;
                                  })
                                }
                                className="h-4 w-4 accent-black"
                              />
                              {target.label}
                              {matches && <span className="ml-auto text-xs">Already matches</span>}
                            </label>
                          );
                        })}
                    </div>
                    <div className="mt-4 flex gap-2.5">
                      <Button variant="outline" className="flex-1" onClick={() => setCopyFrom(null)}>
                        Cancel
                      </Button>
                      <Button className="flex-1" disabled={copyTargets.size === 0} onClick={applyCopy}>
                        Apply
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          );
        })}
      </Card>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Unavailable days</h2>
            <p className="mt-0.5 text-sm text-muted">
              Holidays and breaks — nobody can book these dates, even inside your weekly hours.
            </p>
          </div>
          <Button variant="outline" onClick={() => setUnavailableOpen(true)}>
            + Add unavailable days
          </Button>
        </div>
        <div className="mt-4 space-y-3">
          {unavailable.length === 0 && (
            <Card className="border-dashed p-6 text-center text-sm text-muted">
              No breaks scheduled. Add unavailable days when you need time off.
            </Card>
          )}
          {unavailable.map((item) => (
            <Card key={item.id} className="flex flex-wrap items-center gap-3 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-sand" aria-hidden>
                🌴
              </span>
              <div className="flex-1">
                <p className="text-sm font-bold">
                  {formatDateKey(item.start)}
                  {item.end !== item.start && ` – ${formatDateKey(item.end)}`}
                </p>
                <p className="text-[13px] text-muted">Not bookable</p>
              </div>
              <Button
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => setUnavailable((current) => current.filter((u) => u.id !== item.id))}
              >
                Remove
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {dirty && (
        <div className="sticky bottom-5 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3.5 text-cream shadow-card">
          <p className="text-sm font-semibold">
            {hasError ? "Fix the highlighted hours before saving." : "You have unsaved changes."}
          </p>
          <div className="flex gap-2.5">
            <button
              onClick={discard}
              disabled={saving}
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25"
            >
              Discard
            </button>
            <button
              onClick={save}
              disabled={hasError || saving}
              className="rounded-full bg-cream px-4 py-2 text-sm font-bold text-ink disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      )}

      <Modal
        open={unavailableOpen}
        onClose={() => setUnavailableOpen(false)}
        title="Add unavailable days"
        wide
      >
        <p className="-mt-2 text-sm text-muted">
          Pick a start date, then an end date. Nobody can book you on these days.
        </p>
        <div className="mt-5 flex items-center justify-between">
          <button
            aria-label="Previous month"
            onClick={() =>
              setCalMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
            }
            className="grid h-9 w-9 place-items-center rounded-full bg-sand hover:text-ink"
          >
            ←
          </button>
          <p className="font-bold">
            {calMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </p>
          <button
            aria-label="Next month"
            onClick={() =>
              setCalMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
            }
            className="grid h-9 w-9 place-items-center rounded-full bg-sand hover:text-ink"
          >
            →
          </button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
            <span key={label} className="py-1">{label}</span>
          ))}
          {calendarCells.map((key, index) => {
            if (!key) return <span key={`blank-${index}`} />;
            const past = key < todayKey;
            const inRange =
              rangeStart !== null && key >= rangeStart && key <= (rangeEnd ?? rangeStart);
            const isEdge = key === rangeStart || key === rangeEnd;
            const hasCall = bookedCalls.some((call) => dateKey(new Date(call.startsAt)) === key);
            return (
              <button
                key={key}
                disabled={past}
                onClick={() => pickDate(key)}
                className={`relative rounded-xl py-2.5 text-sm font-medium transition ${
                  isEdge
                    ? "bg-ink font-bold text-cream"
                    : inRange
                      ? "bg-sand"
                      : past
                        ? "text-neutral-300"
                        : "hover:bg-sand"
                }`}
              >
                {Number(key.slice(-2))}
                {hasCall && !past && (
                  <span
                    className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${
                      isEdge ? "bg-cream" : "bg-amber-500"
                    }`}
                    aria-label="Has a booked call"
                  />
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[13px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Day already has a booked call
        </p>

        {rangeStart && (
          <p className="mt-4 rounded-2xl bg-sand px-4 py-3 text-sm font-medium">
            {formatDateKey(rangeStart)}
            {rangeEnd && rangeEnd !== rangeStart
              ? ` – ${formatDateKey(rangeEnd)}`
              : rangeEnd
                ? " (single day)"
                : " — now pick an end date, or add just this day"}
          </p>
        )}
        {bookedInRange.length > 0 && (
          <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-[13px] leading-relaxed text-amber-900">
            <strong>Heads up:</strong> you already have{" "}
            {bookedInRange.map((call) => `a call with ${call.name}`).join(", ")} in this range.
            Adding these days won&apos;t cancel it — you&apos;ll need to reschedule separately.
          </p>
        )}
        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setUnavailableOpen(false)}>
            Cancel
          </Button>
          <Button className="flex-1" disabled={!rangeStart} onClick={addUnavailable}>
            Add days
          </Button>
        </div>
      </Modal>
    </div>
  );
}
