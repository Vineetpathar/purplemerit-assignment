"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Button, Card, Drawer, Modal, Pill, ToastData } from "@/components/ui";
import {
  Audience,
  Booking,
  callPhase,
  formatDayTime,
  formatPrice,
  timeUntil,
} from "@/lib/bookings";
import { creator } from "@/lib/mock";

export type Notify = (
  title: string,
  body?: string,
  tone?: ToastData["tone"],
  action?: ToastData["action"]
) => void;

const declineReasons = [
  "I'm unavailable at that time",
  "This isn't a good fit for my expertise",
  "I need more information first",
  "Other",
];

function PhasePill({ booking, now }: { booking: Booking; now: number }) {
  const phase = callPhase(booking, now);
  if (phase === "live") return <Pill tone="red">● Live now</Pill>;
  if (phase === "join-window") return <Pill tone="green">Join window open</Pill>;
  if (phase === "ended") return <Pill>Ended</Pill>;
  return <Pill tone="green">Confirmed</Pill>;
}

function JoinButton({ booking, now, notify, full = false }: {
  booking: Booking;
  now: number;
  notify: Notify;
  full?: boolean;
}) {
  const phase = callPhase(booking, now);
  if (phase === "live" || phase === "join-window") {
    return (
      <Button
        className={`${full ? "w-full" : ""} ${phase === "live" ? "bg-green-600 hover:bg-green-700" : ""}`}
        onClick={() =>
          notify(
            `Joining call with ${booking.name}`,
            "The video room is simulated in this demo.",
            "info"
          )
        }
      >
        {phase === "live" ? "● Join now" : "Join call"}
      </Button>
    );
  }
  return (
    <Button variant="outline" disabled className={full ? "w-full" : ""}>
      Join opens 10 min before
    </Button>
  );
}

export default function Bookings({
  bookings,
  setBookings,
  notify,
  username,
  onGoTab,
  onCopyLink,
}: {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  notify: Notify;
  username: string;
  onGoTab: (tab: string) => void;
  onCopyLink: () => void;
}) {
  const [audience, setAudience] = useState<Audience>("fans");
  const [setupPreview, setSetupPreview] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decliningId, setDecliningId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState(declineReasons[0]);
  const [declineMessage, setDeclineMessage] = useState("");
  const [bellOpen, setBellOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const notified = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const pending = useMemo(
    () =>
      bookings
        .filter((b) => b.status === "pending")
        .sort((a, b) => (a.respondBy ?? 0) - (b.respondBy ?? 0)),
    [bookings]
  );
  const upcoming = useMemo(
    () =>
      bookings
        .filter((b) => b.status === "confirmed" && callPhase(b, now) !== "ended")
        .sort((a, b) => a.startsAt - b.startsAt),
    [bookings, now]
  );
  const visiblePending = pending.filter((b) => b.audience === audience);
  const visibleUpcoming = upcoming.filter((b) => b.audience === audience);
  const nextCall = upcoming[0];
  const selected = bookings.find((b) => b.id === selectedId) ?? null;
  const declining = bookings.find((b) => b.id === decliningId) ?? null;
  const expected = upcoming.reduce((sum, b) => sum + b.price, 0);

  const notifications = useMemo(() => {
    const items: { id: string; title: string; body: string; tone: "red" | "green" | "amber" }[] = [];
    for (const booking of upcoming) {
      const phase = callPhase(booking, now);
      if (phase === "live") {
        items.push({
          id: `live-${booking.id}`,
          title: `Your call with ${booking.name} is live`,
          body: `Started ${formatDayTime(booking.startsAt)} · ${booking.durationMin} min`,
          tone: "red",
        });
      } else if (phase === "join-window") {
        items.push({
          id: `soon-${booking.id}`,
          title: `Call with ${booking.name} starts ${timeUntil(booking.startsAt, now)}`,
          body: "The join window is open — you can enter the room now.",
          tone: "green",
        });
      }
    }
    for (const booking of pending) {
      if (booking.respondBy && booking.respondBy - now < 6 * 60 * 60 * 1000) {
        items.push({
          id: `respond-${booking.id}`,
          title: `${booking.name} is waiting for a response`,
          body: `Respond ${timeUntil(booking.respondBy, now)} or the request expires.`,
          tone: "amber",
        });
      }
    }
    return items;
  }, [upcoming, pending, now]);

  // Surface the 10-minute and live reminders as toasts, once each.
  useEffect(() => {
    for (const item of notifications) {
      if (item.id.startsWith("respond-") || notified.current.has(item.id)) continue;
      notified.current.add(item.id);
      notify(item.title, item.body, "info");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notifications]);

  function accept(booking: Booking) {
    setBookings((current) =>
      current.map((b) => (b.id === booking.id ? { ...b, status: "confirmed", respondBy: undefined } : b))
    );
    setSelectedId(null);
    notify(
      `Accepted ${booking.name}'s request`,
      `${formatDayTime(booking.startsAt)} · ${booking.durationMin} min · ${formatPrice(booking.price)}`
    );
  }

  function confirmDecline() {
    if (!declining) return;
    const booking = declining;
    setBookings((current) =>
      current.map((b) => (b.id === booking.id ? { ...b, status: "declined" } : b))
    );
    setDecliningId(null);
    setSelectedId(null);
    setDeclineMessage("");
    setDeclineReason(declineReasons[0]);
    notify(
      `Declined ${booking.name}'s request`,
      `${formatPrice(booking.price)} refunded in full — back with them in 5–7 business days.`,
      "info",
      {
        label: "Undo",
        onClick: () =>
          setBookings((current) =>
            current.map((b) => (b.id === booking.id ? { ...b, status: "pending" } : b))
          ),
      }
    );
  }

  if (setupPreview) {
    const steps = [
      {
        title: "Set your availability",
        body: "Pick the hours fans and brands can book. Calls only land inside these hours.",
        action: "Set hours",
        onClick: () => onGoTab("Availability"),
        done: false,
      },
      {
        title: "Check your pricing",
        body: "15 min ₹499 · 30 min ₹999 · Brand consultation ₹2,499. Adjust anytime.",
        action: "View pricing",
        onClick: () => onGoTab("Pricing"),
        done: true,
      },
      {
        title: "Share your link",
        body: `Put creators.app/${username} in your bio and stories so bookings can find you.`,
        action: "Copy link",
        onClick: onCopyLink,
        done: false,
      },
    ];
    return (
      <div className="animate-rise">
        <Pill tone="amber">First-time setup</Pill>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Let&apos;s get you bookable</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
          Three quick steps and your page can take paid calls. This is the empty state a brand-new
          creator sees before their first booking.
        </p>
        <div className="mt-7 space-y-4">
          {steps.map((step, index) => (
            <Card key={step.title} className="flex flex-wrap items-center gap-4 p-5">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  step.done ? "bg-green-100 text-green-700" : "bg-sand text-neutral-600"
                }`}
              >
                {step.done ? "✓" : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{step.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
              <Button variant={step.done ? "outline" : "primary"} onClick={step.onClick}>
                {step.action}
              </Button>
            </Card>
          ))}
        </div>
        <Card className="mt-6 border-dashed p-8 text-center">
          <p className="text-3xl" aria-hidden>📅</p>
          <p className="mt-3 font-bold">No bookings yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted">
            When a fan or brand books a call, the request shows up here with a respond-by deadline.
          </p>
          <Button className="mt-5" onClick={() => setSetupPreview(false)}>
            Preview sample bookings
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bookings</h1>
          <p className="mt-1.5 text-[15px] text-muted">
            {pending.length > 0
              ? `${pending.length} request${pending.length === 1 ? "" : "s"} waiting for your response.`
              : "You're all caught up — no requests waiting."}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex rounded-full border border-line bg-white p-1" role="tablist" aria-label="Audience">
            {(["fans", "brands"] as Audience[]).map((option) => (
              <button
                key={option}
                role="tab"
                aria-selected={audience === option}
                onClick={() => setAudience(option)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition ${
                  audience === option ? "bg-ink text-cream" : "text-neutral-600 hover:text-ink"
                }`}
              >
                {option}
                {pending.some((b) => b.audience === option) && (
                  <span className="ml-1.5 text-xs opacity-70">
                    {pending.filter((b) => b.audience === option).length}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="relative">
            <button
              onClick={() => setBellOpen((open) => !open)}
              aria-label={`Notifications (${notifications.length})`}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-lg hover:border-neutral-300"
            >
              🔔
              {notifications.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {notifications.length}
                </span>
              )}
            </button>
            {bellOpen && (
              <Card className="absolute right-0 z-30 mt-2 w-80 p-2 shadow-card">
                <p className="px-3 pb-1 pt-2 text-sm font-bold">Notifications</p>
                {notifications.length === 0 && (
                  <p className="px-3 pb-3 text-sm text-muted">Nothing needs you right now.</p>
                )}
                {notifications.map((item) => (
                  <div key={item.id} className="flex gap-2.5 rounded-2xl px-3 py-2.5 hover:bg-sand">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        item.tone === "red"
                          ? "bg-red-500"
                          : item.tone === "green"
                            ? "bg-green-500"
                            : "bg-amber-500"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-semibold leading-snug">{item.title}</p>
                      <p className="mt-0.5 text-[13px] leading-snug text-muted">{item.body}</p>
                    </div>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Needs response", String(pending.length), pending.length ? "respond before they expire" : "all caught up"],
          ["Upcoming calls", String(upcoming.length), "confirmed and on your calendar"],
          ["Expected earnings", formatPrice(expected), "from upcoming calls"],
          ["Rating", `★ ${creator.rating}`, `${creator.callsDone} calls done`],
        ].map(([label, value, sub]) => (
          <Card key={label} className="p-5">
            <p className="text-[13px] font-medium text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
            <p className="text-[13px] text-muted">{sub}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-bold tracking-tight">
              Needs your response{" "}
              <span className="text-sm font-medium capitalize text-muted">· {audience}</span>
            </h2>
            <div className="mt-3.5 space-y-3.5">
              {visiblePending.length === 0 && (
                <Card className="border-dashed p-6 text-center text-sm text-muted">
                  No {audience} requests waiting. New requests land here with a respond-by deadline.
                </Card>
              )}
              {visiblePending.map((booking) => (
                <Card key={booking.id} className="p-5">
                  <div className="flex flex-wrap items-start gap-4">
                    <Avatar name={booking.name} size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold">{booking.name}</p>
                        {booking.respondBy && (
                          <Pill tone="amber">Respond {timeUntil(booking.respondBy, now)}</Pill>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-muted">
                        {booking.contact ? `${booking.contact} · ` : ""}
                        {booking.service} · {booking.durationMin} min
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDayTime(booking.startsAt)} · {formatPrice(booking.price)} paid
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-700">
                        “{booking.note}”
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Button onClick={() => accept(booking)}>Accept</Button>
                    <Button variant="outline" onClick={() => setDecliningId(booking.id)}>
                      Decline
                    </Button>
                    <Button variant="ghost" onClick={() => setSelectedId(booking.id)}>
                      View details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold tracking-tight">
              Upcoming calls{" "}
              <span className="text-sm font-medium capitalize text-muted">· {audience}</span>
            </h2>
            <div className="mt-3.5 space-y-3.5">
              {visibleUpcoming.length === 0 && (
                <Card className="border-dashed p-6 text-center text-sm text-muted">
                  No upcoming {audience} calls. Accepted requests move here.
                </Card>
              )}
              {visibleUpcoming.map((booking) => (
                <Card key={booking.id} className="p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <Avatar name={booking.name} size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold">{booking.name}</p>
                        <PhasePill booking={booking} now={now} />
                      </div>
                      <p className="mt-0.5 text-sm text-muted">
                        {booking.service} · {booking.durationMin} min · {formatPrice(booking.price)}
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDayTime(booking.startsAt)}
                        {callPhase(booking, now) === "upcoming" &&
                          ` · starts ${timeUntil(booking.startsAt, now)}`}
                        {callPhase(booking, now) === "join-window" &&
                          ` · starts ${timeUntil(booking.startsAt, now)}`}
                      </p>
                    </div>
                    <div className="flex gap-2.5">
                      <Button variant="ghost" onClick={() => setSelectedId(booking.id)}>
                        Details
                      </Button>
                      <JoinButton booking={booking} now={now} notify={notify} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <button
            onClick={() => setSetupPreview(true)}
            className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            Preview the first-time setup state
          </button>
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Next call</p>
            {nextCall ? (
              <>
                <div className="mt-3.5 flex items-center gap-3">
                  <Avatar name={nextCall.name} size={44} />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{nextCall.name}</p>
                    <p className="text-[13px] text-muted">
                      {nextCall.service} · {nextCall.durationMin} min
                    </p>
                  </div>
                </div>
                <div className="mt-3.5 flex items-center gap-2">
                  <PhasePill booking={nextCall} now={now} />
                  <span className="text-sm font-medium">{formatDayTime(nextCall.startsAt)}</span>
                </div>
                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-neutral-700">
                  “{nextCall.note}”
                </p>
                <div className="mt-4">
                  <JoinButton booking={nextCall} now={now} notify={notify} full />
                </div>
                <p className="mt-2.5 text-center text-[13px] text-muted">
                  You can join from 10 minutes before the call.
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Nothing scheduled. Accepted requests will show up here.
              </p>
            )}
          </Card>

          <Card className="bg-sand p-5">
            <p className="flex items-center gap-2 font-bold">
              <span aria-hidden>✦</span> AI assistant
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">
              {pending.length > 0
                ? `${pending.length} request${pending.length === 1 ? " is" : "s are"} waiting. ${pending[0].name} expires first — respond ${pending[0].respondBy ? timeUntil(pending[0].respondBy, now) : "soon"}. Your next call is ${nextCall ? `with ${nextCall.name} ${timeUntil(nextCall.startsAt, now)}` : "not scheduled yet"}.`
                : "No requests are waiting. Share your link to get the next booking in."}
            </p>
            {pending.length > 0 ? (
              <Button
                variant="outline"
                className="mt-4 w-full"
                onClick={() => setSelectedId(pending[0].id)}
              >
                Review first request
              </Button>
            ) : (
              <Button variant="outline" className="mt-4 w-full" onClick={onCopyLink}>
                Copy your link
              </Button>
            )}
          </Card>
        </aside>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.status === "pending" ? "Booking request" : "Call details"}
      >
        {selected && (
          <div>
            <div className="flex items-center gap-3.5">
              <Avatar name={selected.name} size={56} />
              <div>
                <p className="text-lg font-bold">{selected.name}</p>
                <p className="text-sm capitalize text-muted">
                  {selected.contact ?? (selected.audience === "fans" ? "Fan booking" : "Brand booking")}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {selected.status === "pending" && selected.respondBy ? (
                <Pill tone="amber">Respond {timeUntil(selected.respondBy, now)}</Pill>
              ) : (
                <PhasePill booking={selected} now={now} />
              )}
              <Pill>{formatPrice(selected.price)} paid</Pill>
            </div>
            <dl className="mt-6 space-y-4 text-sm">
              {[
                ["Service", `${selected.service} · ${selected.durationMin} min video call`],
                ["When", formatDayTime(selected.startsAt)],
                ["Payment", `${formatPrice(selected.price)} paid upfront · held until the call ends`],
                ...(selected.respondBy
                  ? [["Respond by", formatDayTime(selected.respondBy)] as [string, string]]
                  : []),
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="font-medium text-muted">{label}</dt>
                  <dd className="mt-0.5 font-medium">{value}</dd>
                </div>
              ))}
              <div>
                <dt className="font-medium text-muted">Their message</dt>
                <dd className="mt-1.5 rounded-2xl bg-sand px-4 py-3 leading-relaxed text-neutral-700">
                  “{selected.note}”
                </dd>
              </div>
            </dl>
            {selected.status === "pending" ? (
              <div className="mt-7 space-y-2.5">
                <Button className="w-full py-3.5" onClick={() => accept(selected)}>
                  Accept request
                </Button>
                <Button
                  variant="outline"
                  className="w-full py-3.5 text-red-600"
                  onClick={() => setDecliningId(selected.id)}
                >
                  Decline request
                </Button>
                <p className="pt-1 text-center text-[13px] leading-relaxed text-muted">
                  If you don&apos;t respond in time, the request expires and{" "}
                  {selected.audience === "fans" ? "the fan" : "the brand"} is refunded automatically.
                </p>
              </div>
            ) : (
              <div className="mt-7">
                <JoinButton booking={selected} now={now} notify={notify} full />
              </div>
            )}
          </div>
        )}
      </Drawer>

      <Modal open={Boolean(declining)} onClose={() => setDecliningId(null)} title="Decline this request?">
        {declining && (
          <div>
            <p className="-mt-2 text-sm leading-relaxed text-muted">
              {declining.name} booked {formatDayTime(declining.startsAt)} ({declining.durationMin}{" "}
              min). They&apos;ll be told you can&apos;t take this call.
            </p>
            <p className="mt-5 text-sm font-medium">Reason</p>
            <div className="mt-2 space-y-2">
              {declineReasons.map((reason) => (
                <label
                  key={reason}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                    declineReason === reason ? "border-ink bg-sand" : "border-line hover:border-neutral-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="decline-reason"
                    checked={declineReason === reason}
                    onChange={() => setDeclineReason(reason)}
                    className="accent-black"
                  />
                  {reason}
                </label>
              ))}
            </div>
            <label className="mt-5 block text-sm font-medium">
              Message <span className="font-normal text-muted">(optional)</span>
              <textarea
                value={declineMessage}
                onChange={(event) => setDeclineMessage(event.target.value)}
                rows={3}
                placeholder={`Sorry, I can't take this call. Feel free to pick another slot on my page.`}
                className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-4 py-3 text-[15px] outline-none transition placeholder:text-neutral-400 focus:border-ink focus:ring-4 focus:ring-neutral-100"
              />
            </label>
            <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-[13px] leading-relaxed text-amber-900">
              <strong>Refund:</strong> {formatPrice(declining.price)} goes back to {declining.name}{" "}
              in full, within 5–7 business days. No fee is charged to either of you.
            </p>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setDecliningId(null)}>
                Keep request
              </Button>
              <Button variant="danger" className="flex-1" onClick={confirmDecline}>
                Decline &amp; refund
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
