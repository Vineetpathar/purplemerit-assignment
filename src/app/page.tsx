"use client";

import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Field,
  Logo,
  Modal,
  Pill,
  ProgressSteps,
  TextInput,
  ToastData,
  Toasts,
} from "@/components/ui";
import { creator, demoAccount, fontOptions, services, takenUsernames, themes } from "@/lib/mock";
import Bookings from "@/components/bookings";
import Availability from "@/components/availability";
import { Booking, seedBookings } from "@/lib/bookings";

type Screen =
  | "landing"
  | "identifier"
  | "password"
  | "create"
  | "otp"
  | "forgot"
  | "inbox"
  | "reset"
  | "profile"
  | "website"
  | "done";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function passwordScore(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

function StrengthMeter({ password }: { password: string }) {
  const score = passwordScore(password);
  const labels = ["Too weak", "Weak", "Okay", "Good", "Strong"];
  const colors = ["bg-red-500", "bg-red-400", "bg-amber-400", "bg-lime-500", "bg-green-600"];
  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < score ? colors[score] : "bg-line"}`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[13px] text-muted">
        {labels[score]} — use 8+ characters with a mix of letters and numbers.
      </p>
    </div>
  );
}

function CreatorPreviewCard({ compact = false }: { compact?: boolean }) {
  return (
    <Card className={`w-full ${compact ? "p-5" : "p-6"}`}>
      <div className="flex items-start justify-between">
        <Avatar name={creator.name} size={compact ? 52 : 64} />
        <Pill tone="green">● Available today</Pill>
      </div>
      <h3 className="mt-4 text-xl font-bold tracking-tight">{creator.name}</h3>
      <p className="text-sm text-muted">
        {creator.category} · {creator.followers} followers
      </p>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-700">{creator.bio}</p>
      <div className="mt-4 flex items-center gap-4 text-sm">
        <span>
          <strong>★ {creator.rating}</strong> <span className="text-muted">rating</span>
        </span>
        <span>
          <strong>{creator.callsDone}</strong> <span className="text-muted">calls done</span>
        </span>
      </div>
      <div className="mt-5 space-y-2">
        {services.slice(0, 2).map((service) => (
          <div
            key={service.id}
            className="flex items-center justify-between rounded-2xl bg-sand px-4 py-3"
          >
            <div>
              <p className="text-sm font-semibold">{service.title}</p>
              <p className="text-xs text-muted">{service.duration} video call</p>
            </div>
            <span className="text-sm font-bold">{service.price}</span>
          </div>
        ))}
      </div>
      <Button className="mt-5 w-full">Book a call</Button>
      <p className="mt-3 text-center text-xs text-muted">{creator.link}</p>
    </Card>
  );
}

function Landing({
  onStart,
  onLogin,
  openHelp,
}: {
  onStart: () => void;
  onLogin: () => void;
  openHelp: () => void;
}) {
  const faces = [
    { name: "Aanya Kapoor", role: "Fitness coach", price: "₹499", tag: "128k followers" },
    { name: "Rohan Mehta", role: "Startup mentor", price: "₹1,499", tag: "Founder, 2 exits" },
    { name: "Sara Thomas", role: "Brand designer", price: "₹999", tag: "Ex-Spotify" },
  ];
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-600 md:flex">
          <a href="#creators" className="hover:text-ink">Creators</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <button onClick={openHelp} className="hover:text-ink">Demo guide</button>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onLogin}>Sign In</Button>
          <Button onClick={onStart}>Join as a Creator</Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 text-center lg:px-8 lg:pt-16">
        <Pill tone="purple">New · Brand bookings are live</Pill>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          Book 1:1 video calls with the creators you love
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          Creators share one link. Fans and brands pick a slot and pay upfront. No DMs, no
          back-and-forth, no no-shows.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={onStart} className="px-7 py-3.5 text-base">
            Get Started
          </Button>
          <a
            href="#how"
            className="inline-flex items-center justify-center rounded-full border border-line bg-white px-7 py-3.5 text-base font-semibold text-ink transition hover:border-neutral-300"
          >
            Learn More
          </a>
        </div>
        <p className="mt-4 text-sm text-muted">Free to set up · 10% only when you earn</p>
      </section>

      <section id="creators" className="mx-auto max-w-6xl px-5 pb-16 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {faces.map((face, index) => (
            <Card key={face.name} className={`p-6 ${index === 1 ? "md:-translate-y-3" : ""}`}>
              <div className="flex items-start justify-between">
                <Avatar name={face.name} size={56} />
                <Pill tone="amber">Responds in ~2 hrs</Pill>
              </div>
              <h3 className="mt-4 text-lg font-bold">{face.name}</h3>
              <p className="text-sm text-muted">
                {face.role} · {face.tag}
              </p>
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-sand px-4 py-3">
                <span className="text-sm font-medium">15 min call</span>
                <span className="font-bold">{face.price}</span>
              </div>
              <Button variant="outline" className="mt-4 w-full" onClick={onStart}>
                Book a call
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section id="how" className="border-t border-line bg-sand/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-3 lg:px-8">
          {[
            ["1. Claim your link", "Sign up in two minutes and get creators.app/you — your page, your prices, your hours."],
            ["2. Share it everywhere", "Put the link in your bio, stories and posts. Fans book and pay without messaging you first."],
            ["3. Show up & get paid", "Join the video call from your dashboard. Payouts land in your bank within 3 days."],
          ].map(([title, body]) => (
            <div key={title}>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted lg:px-8">
        <Logo />
        <p>© 2026 Creators · Made for creators, fans and brands</p>
      </footer>
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // identifier-first entry
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [identifierError, setIdentifierError] = useState("");

  // password screens
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [accountPassword, setAccountPassword] = useState(demoAccount.password);

  // OTP
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // profile
  const [name, setName] = useState(creator.name);
  const [username, setUsername] = useState(creator.username);
  const [usernameError, setUsernameError] = useState("");
  const category = creator.category;
  const bio = creator.bio;
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropFileName, setCropFileName] = useState("");
  const [cropFileSize, setCropFileSize] = useState(0);
  const [cropZoom, setCropZoom] = useState(1.4);
  const [cropX, setCropX] = useState(50);
  const [cropY, setCropY] = useState(50);
  const [cropError, setCropError] = useState("");
  const cropAttempts = useRef<Record<string, number>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  // website
  const [themeId, setThemeId] = useState("purple");
  const [fontChoice, setFontChoice] = useState("Geist");
  const theme = themes.find((t) => t.id === themeId) ?? themes[0];

  const [signOutOpen, setSignOutOpen] = useState(false);
  const [dashTab, setDashTab] = useState("Overview");
  const [bookings, setBookings] = useState<Booking[]>(seedBookings);
  const [availabilityDirty, setAvailabilityDirty] = useState(false);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const pendingRequests = bookings.filter((b) => b.status === "pending").length;

  function requestTab(tab: string) {
    if (tab !== dashTab && dashTab === "Availability" && availabilityDirty) {
      setPendingTab(tab);
      return;
    }
    setDashTab(tab);
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("creators-profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setName(parsed.name);
        if (parsed.username) setUsername(parsed.username);
        if (parsed.themeId) setThemeId(parsed.themeId);
        if (parsed.fontChoice) setFontChoice(parsed.fontChoice);
      }
    } catch {
      // fresh browser, nothing saved yet
    }
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  function toast(
    title: string,
    body?: string,
    tone: ToastData["tone"] = "success",
    action?: ToastData["action"]
  ) {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, title, body, tone, action }]);
    setTimeout(
      () => setToasts((current) => current.filter((t) => t.id !== id)),
      action ? 9000 : 4500
    );
  }

  function go(next: Screen) {
    setBusy(false);
    setScreen(next);
    window.scrollTo({ top: 0 });
  }

  function simulate(next: () => void, delay = 650) {
    setBusy(true);
    setTimeout(next, delay);
  }

  function submitIdentifier(event: React.FormEvent) {
    event.preventDefault();
    setIdentifierError("");
    if (method === "email") {
      const value = email.trim().toLowerCase();
      if (!emailPattern.test(value)) {
        setIdentifierError("Please enter a valid email address.");
        return;
      }
      setEmail(value);
      setPassword("");
      setPasswordError("");
      simulate(() => go(value === demoAccount.email ? "password" : "create"));
    } else {
      const digits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setIdentifierError("Enter a valid 10-digit Indian mobile number.");
        return;
      }
      setPhone(digits);
      setOtp(Array(6).fill(""));
      setOtpError("");
      setResendIn(30);
      simulate(() => {
        go("otp");
        toast("OTP sent", `We sent a 6-digit code to +91 ${digits}.`, "info");
      });
    }
  }

  function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    if (password !== accountPassword) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setPasswordError(
        nextAttempts >= 3
          ? "Incorrect password. Try again or reset it."
          : "Incorrect password. Try again or reset it."
      );
      return;
    }
    setPasswordError("");
    simulate(() => {
      go("profile");
      toast(`Welcome back, ${creator.firstName}`, "Pick up right where you left off.");
    });
  }

  function submitCreatePassword(event: React.FormEvent) {
    event.preventDefault();
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password)) {
      setPasswordError("Password must be 8+ characters and include a letter, a number, and a symbol.");
      return;
    }
    setPasswordError("");
    simulate(() => {
      go("profile");
      toast("Account created", "Now let's set up your creator profile.");
    });
  }

  function setOtpDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    setOtpError("");
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  }

  function pasteOtp(event: React.ClipboardEvent) {
    const text = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    event.preventDefault();
    const next = Array(6).fill("");
    text.split("").forEach((digit, i) => (next[i] = digit));
    setOtp(next);
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  }

  function submitOtp(event: React.FormEvent) {
    event.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setOtpError("Enter the full 6-digit code we sent you.");
      return;
    }
    if (code === "000000") {
      setOtpError("That code didn't match. Try again.");
      return;
    }
    setOtpError("");
    simulate(() => {
      go("profile");
      toast("Phone verified", "Now let's set up your creator profile.");
    });
  }

  function submitForgot(event: React.FormEvent) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!emailPattern.test(value)) {
      setIdentifierError("Please enter a valid email address.");
      return;
    }
    setIdentifierError("");
    setEmail(value);
    simulate(() => go("inbox"));
  }

  function submitReset(event: React.FormEvent) {
    event.preventDefault();
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password)) {
      setPasswordError("Password must be 8+ characters and include a letter, a number, and a symbol.");
      return;
    }
    setPasswordError("");
    setAttempts(0);
    setAccountPassword(password);
    simulate(() => {
      setEmail(demoAccount.email);
      setPassword("");
      go("password");
      toast("Password updated", "Log in with your new password.");
    });
  }

  function checkUsername(value: string) {
    const clean = value.toLowerCase().replace(/[^a-z0-9._]/g, "");
    setUsername(clean);
    if (clean.length < 3) {
      setUsernameError("Username needs at least 3 characters.");
    } else if (takenUsernames.includes(clean)) {
      setUsernameError("That username is already taken.");
    } else {
      setUsernameError("");
    }
  }

  function onPhotoPicked(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("That file isn't an image. Upload a JPG or PNG photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result));
      setCropFileName(file.name);
      setCropFileSize(file.size);
      setCropZoom(1.4);
      setCropX(50);
      setCropY(50);
      setCropError("");
    };
    reader.onerror = () => setPhotoError("We couldn't read that file. Try another photo.");
    reader.readAsDataURL(file);
  }

  function applyCrop() {
    if (!cropSrc) return;
    // Large photos occasionally fail on a flaky connection; a retry succeeds.
    const key = `${cropFileName}-${cropFileSize}`;
    const tried = cropAttempts.current[key] ?? 0;
    if (cropFileSize > 2 * 1024 * 1024 && tried === 0) {
      cropAttempts.current[key] = 1;
      setCropError("Check your connection and try again.");
      return;
    }
    setBusy(true);
    setTimeout(() => {
      setPhoto(cropSrc);
      setCropSrc(null);
      setCropError("");
      setPhotoError("");
      setBusy(false);
      toast("Photo updated", "Looking sharp. This shows on your public page.");
    }, 600);
  }

  function submitProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!photo) {
      setPhotoError("A profile photo is required.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (usernameError || username.length < 3) {
      if (!usernameError) setUsernameError("Pick a username for your link.");
      return;
    }
    if (!name.trim()) {
      toast("Add your name", "Fans should know who they're booking.", "error");
      return;
    }
    simulate(() => go("website"));
  }

  function publish() {
    try {
      localStorage.setItem(
        "creators-profile",
        JSON.stringify({ name, username, themeId, fontChoice })
      );
    } catch {
      // storage unavailable; the demo still works in-memory
    }
    simulate(() => {
      go("done");
      toast("Your page is live", `creators.app/${username} is ready to share.`);
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`https://creators.app/${username}`);
      toast("Link copied", `creators.app/${username}`);
    } catch {
      toast("Copy this link", `creators.app/${username}`, "info");
    }
  }

  const stepFor: Partial<Record<Screen, number>> = {
    identifier: 1,
    password: 1,
    create: 1,
    otp: 1,
    profile: 2,
    website: 3,
  };

  function authShell(children: React.ReactNode, back?: () => void, wide = false) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        {/* Blurred dummy landing behind the card, as in the frames */}
        <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-8 py-6 opacity-70 blur-[3px]">
            <span className="h-8 w-28 rounded bg-neutral-300" />
            <span className="hidden gap-8 text-sm text-neutral-500 md:flex">
              <span>Nav 1</span>
              <span>Nav 2</span>
              <span>Nav 3</span>
              <span>Nav 4</span>
            </span>
            <span className="flex gap-3">
              <span className="rounded-full px-4 py-2 text-sm">Sign In</span>
              <span className="rounded-full bg-ink px-4 py-2 text-sm text-cream">
                Join as a Creator
              </span>
            </span>
          </div>
          <div className="mx-auto mt-16 max-w-3xl px-5 text-center opacity-60 blur-[3px]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
              Placeholder eyebrow text
            </p>
            <p className="mt-4 text-5xl font-bold tracking-tight text-neutral-700">
              Lo-Fi Dummy Headline Goes Here
            </p>
            <p className="mx-auto mt-4 max-w-xl text-neutral-500">
              Placeholder supporting copy for the dummy landing page.
            </p>
            <div className="mx-auto mt-10 grid h-64 max-w-2xl place-items-center rounded-3xl bg-neutral-200 text-sm font-semibold tracking-widest text-neutral-400">
              IMAGE PLACEHOLDER
            </div>
          </div>
          <div className="absolute inset-0 bg-cream/55" />
        </div>

        <button
          onClick={() => setHelpOpen(true)}
          className="absolute right-5 top-5 z-10 rounded-full bg-white/80 px-3.5 py-1.5 text-sm font-medium text-muted shadow-soft backdrop-blur hover:text-ink"
        >
          Demo guide
        </button>

        <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
          <div
            key={screen}
            className={`animate-pop w-full ${wide ? "max-w-xl" : "max-w-md"} rounded-[1.75rem] border border-line bg-white p-7 shadow-card sm:p-9`}
          >
            {back && (
              <button
                onClick={back}
                aria-label="Back"
                className="mb-4 grid h-9 w-9 place-items-center rounded-full bg-sand text-lg text-neutral-600 transition hover:text-ink"
              >
                ←
              </button>
            )}
            {children}
          </div>
        </main>
      </div>
    );
  }

  function identityPill(value: string) {
    return (
      <div className="mb-6 flex items-center justify-between rounded-full bg-[#EEF0E9] py-2.5 pl-5 pr-2.5">
        <span className="truncate text-sm font-medium">{value}</span>
        <button
          type="button"
          onClick={() => go("identifier")}
          className="shrink-0 rounded-full bg-white px-3.5 py-1 text-[13px] font-semibold shadow-soft hover:text-grape"
        >
          Edit
        </button>
      </div>
    );
  }

  const paleDisabled =
    "disabled:bg-[#EEF0E9] disabled:text-neutral-400 disabled:opacity-100";

  function socialButtons() {
    return (
      <div className="mt-5">
        <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-muted">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() =>
              toast("Google sign-in", "Visual only in this demo — use email or phone.", "info")
            }
            className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#EEF0E9] py-3 text-sm font-semibold transition hover:bg-[#E4E7DC]"
          >
            <span className="font-bold text-[#4285F4]">G</span> Sign in with Google
          </button>
          <button
            type="button"
            onClick={() =>
              toast("Apple sign-in", "Visual only in this demo — use email or phone.", "info")
            }
            className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#EEF0E9] py-3 text-sm font-semibold transition hover:bg-[#E4E7DC]"
          >
            <span aria-hidden className="text-base leading-none"></span> Sign in with Apple
          </button>
        </div>
      </div>
    );
  }

  function passwordField(placeholder: string) {
    return (
      <div className="relative">
        <TextInput
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setPasswordError("");
          }}
          placeholder={placeholder}
          autoComplete={screen === "password" ? "current-password" : "new-password"}
          error={Boolean(passwordError)}
          className="pr-16"
          autoFocus
        />
        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted hover:text-ink"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
    );
  }

  function renderAuth() {
    if (screen === "identifier") {
      return authShell(
        <>
          <div className="text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-dashed border-neutral-300 bg-[repeating-conic-gradient(#e5e5e5_0%_25%,#ffffff_0%_50%)] bg-[length:12px_12px]">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-cream">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M15.5 10.5 21 7v10l-5.5-3.5M4 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
            <h1 className="mt-5 text-2xl font-bold tracking-tight">Welcome to Creators.app</h1>
            <p className="mt-1.5 text-sm text-muted">Please sign in or sign up below.</p>
          </div>
          <form onSubmit={submitIdentifier} className="mt-7 space-y-4" noValidate>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-medium">
                  {method === "email" ? "Email" : "Mobile Number"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMethod(method === "email" ? "phone" : "email");
                    setIdentifierError("");
                  }}
                  className="text-[13px] font-semibold text-grape hover:underline"
                >
                  {method === "email" ? "⇄ Use Mobile Number" : "⇄ Use Email"}
                </button>
              </div>
              {method === "email" ? (
                <Field error={identifierError || undefined}>
                  <TextInput
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setIdentifierError("");
                    }}
                    placeholder="you@email.com"
                    autoComplete="email"
                    error={Boolean(identifierError)}
                    autoFocus
                  />
                </Field>
              ) : (
                <Field error={identifierError || undefined}>
                  <TextInput
                    type="tel"
                    inputMode="numeric"
                    value={phone ? `+91 ${phone}` : ""}
                    onChange={(event) => {
                      setPhone(
                        event.target.value
                          .replace(/\D/g, "")
                          .replace(/^91(?=\d{10}$)/, "")
                          .slice(0, 10)
                      );
                      setIdentifierError("");
                    }}
                    placeholder="+91 00000 00000"
                    autoComplete="tel"
                    error={Boolean(identifierError)}
                    autoFocus
                  />
                </Field>
              )}
            </div>
            <Button
              type="submit"
              loading={busy}
              disabled={method === "email" ? !email.trim() : phone.length < 10}
              className={`w-full py-3.5 ${paleDisabled}`}
            >
              {method === "email" ? "Continue with Email" : "Send Code"}
            </Button>
          </form>
          {method === "email" && socialButtons()}
          <p className="mt-6 rounded-2xl bg-sand px-4 py-3 text-[13px] leading-relaxed text-neutral-600">
            <strong className="text-ink">Demo:</strong> {demoAccount.email} is an existing account
            (password <code className="font-semibold">{demoAccount.password}</code>). Any other
            email starts a new account. Any phone number works.
          </p>
        </>,
        () => go("landing")
      );
    }

    if (screen === "password") {
      return authShell(
        <>
          {identityPill(email)}
          <h1 className="text-2xl font-bold tracking-tight">Enter your password</h1>
          <p className="mt-1.5 text-sm text-muted">Welcome back!</p>
          <form onSubmit={submitPassword} className="mt-6 space-y-3" noValidate>
            <Field error={passwordError || undefined}>
              {passwordField("Enter your password")}
            </Field>
            <div className="text-right">
              <button
                type="button"
                className="text-sm font-bold hover:underline"
                onClick={() => {
                  setPasswordError("");
                  setIdentifierError("");
                  go("forgot");
                }}
              >
                Forgot password?
              </button>
            </div>
            <Button
              type="submit"
              loading={busy}
              disabled={!password}
              className={`w-full py-3.5 ${paleDisabled}`}
            >
              Log In
            </Button>
          </form>
        </>,
        () => go("identifier")
      );
    }

    if (screen === "create") {
      return authShell(
        <>
          {identityPill(email)}
          <h1 className="text-2xl font-bold tracking-tight">Create a password</h1>
          <p className="mt-1.5 text-sm text-muted">
            You&apos;re creating a new Creators.app account.
          </p>
          <form onSubmit={submitCreatePassword} className="mt-6 space-y-4" noValidate>
            <Field
              error={passwordError || undefined}
              hint={
                !passwordError
                  ? "Use 8+ characters with a mix of letters, numbers & symbols."
                  : undefined
              }
            >
              {passwordField("Enter your password")}
              <StrengthMeter password={password} />
            </Field>
            <Button
              type="submit"
              loading={busy}
              disabled={!password}
              className={`w-full py-3.5 ${paleDisabled}`}
            >
              Create Account
            </Button>
          </form>
        </>,
        () => go("identifier")
      );
    }

    if (screen === "otp") {
      const mm = String(Math.floor(resendIn / 60)).padStart(2, "0");
      const ss = String(resendIn % 60).padStart(2, "0");
      return authShell(
        <>
          {identityPill(`+91 ${phone}`)}
          <h1 className="text-2xl font-bold tracking-tight">Enter verification code</h1>
          <p className="mt-1.5 text-sm text-muted">
            We sent a 6-digit code to +91 {phone}.
          </p>
          <form onSubmit={submitOtp} className="mt-6 space-y-4" noValidate>
            <Field error={otpError || undefined}>
              <div className="flex gap-2.5" onPaste={pasteOtp}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    value={digit}
                    onChange={(event) => setOtpDigit(index, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Backspace" && !otp[index] && index > 0) {
                        otpRefs.current[index - 1]?.focus();
                      }
                    }}
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`Digit ${index + 1}`}
                    className={`h-14 w-full rounded-2xl border bg-white text-center text-xl font-bold outline-none transition focus:ring-4 ${
                      otpError
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-line focus:border-ink focus:ring-neutral-100"
                    }`}
                  />
                ))}
              </div>
            </Field>
            <p className="text-center text-sm text-muted">
              Don&apos;t get a code?{" "}
              {resendIn > 0 ? (
                <span>
                  Resend in {mm}:{ss}
                </span>
              ) : (
                <button
                  type="button"
                  className="font-semibold text-grape hover:underline"
                  onClick={() => {
                    setResendIn(30);
                    setOtp(Array(6).fill(""));
                    setOtpError("");
                    toast("New code sent", `Check +91 ${phone} again.`, "info");
                  }}
                >
                  Resend
                </button>
              )}
            </p>
            <Button
              type="submit"
              loading={busy}
              disabled={otp.join("").length < 6}
              className={`w-full py-3.5 ${paleDisabled}`}
            >
              Verify
            </Button>
          </form>
          <p className="mt-6 rounded-2xl bg-sand px-4 py-3 text-[13px] leading-relaxed text-neutral-600">
            <strong className="text-ink">Demo:</strong> any 6-digit code works — try{" "}
            <code className="font-semibold">123456</code>.{" "}
            <code className="font-semibold">000000</code> shows the wrong-code error.
          </p>
        </>,
        () => go("identifier")
      );
    }

    if (screen === "forgot") {
      return authShell(
        <>
          {identityPill(email)}
          <h1 className="text-2xl font-bold tracking-tight">Reset your password</h1>
          <p className="mt-1.5 text-sm text-muted">
            We&apos;ll send a reset link to the email above.
          </p>
          <form onSubmit={submitForgot} className="mt-6" noValidate>
            <Button type="submit" loading={busy} className="w-full py-3.5">
              Send Reset Link
            </Button>
          </form>
        </>,
        () => go("password")
      );
    }

    if (screen === "inbox") {
      return authShell(
        <>
          {identityPill(email)}
          <h1 className="text-2xl font-bold tracking-tight">Check your inbox</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            We&apos;ve sent a password reset link to {email}.
          </p>
          <Button className="mt-6 w-full py-3.5" onClick={() => go("password")}>
            Back to Log In
          </Button>
          <p className="mt-4 text-center text-sm text-muted">
            Didn&apos;t get it?{" "}
            <button
              className="font-semibold text-grape hover:underline"
              onClick={() => toast("Reset link resent", `Sent again to ${email}.`, "info")}
            >
              Resend link
            </button>
          </p>
          <button
            className="mt-6 w-full rounded-2xl bg-sand px-4 py-3 text-[13px] font-medium text-neutral-600 hover:text-ink"
            onClick={() => {
              setPassword("");
              setPasswordError("");
              go("reset");
            }}
          >
            Demo: open the reset link →
          </button>
        </>,
        () => go("forgot")
      );
    }

    if (screen === "reset") {
      return authShell(
        <>
          {identityPill(email)}
          <h1 className="text-2xl font-bold tracking-tight">Set a new password</h1>
          <p className="mt-1.5 text-sm text-muted">
            Use 8+ characters with a mix of letters, numbers &amp; symbols.
          </p>
          <form onSubmit={submitReset} className="mt-6 space-y-4" noValidate>
            <Field error={passwordError || undefined}>
              {passwordField("Enter your new password")}
              <StrengthMeter password={password} />
            </Field>
            <Button
              type="submit"
              loading={busy}
              disabled={!password}
              className={`w-full py-3.5 ${paleDisabled}`}
            >
              Update Password
            </Button>
          </form>
        </>
      );
    }

    return null;
  }

  function renderProfile() {
    const [firstName, ...rest] = name.split(" ");
    const lastName = rest.join(" ");
    const suggestions = ["aanya_k", "itsaanya", "aanya.kapoor"];
    return authShell(
      <>
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">Complete your profile</h1>
          <p className="mt-1.5 text-sm text-muted">This is how fans will see you.</p>
        </div>
        <form onSubmit={submitProfile} className="mt-7 space-y-5" noValidate>
          <div className="text-center">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative mx-auto block"
              aria-label="Upload profile photo"
            >
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo}
                  alt="Your profile"
                  className="h-24 w-24 rounded-full object-cover"
                />
              ) : (
                <span
                  className={`grid h-24 w-24 place-items-center rounded-full bg-sand text-3xl text-muted ${
                    photoError ? "ring-2 ring-red-500 ring-offset-2" : ""
                  }`}
                >
                  👤
                </span>
              )}
              <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-ink text-sm font-bold text-cream ring-2 ring-white">
                +
              </span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2.5 text-sm font-semibold text-grape hover:underline"
            >
              {photo ? "Replace Photo" : "Upload Photo"}
            </button>
            {!photo && (
              <button
                type="button"
                onClick={() => {
                  const initials = name
                    .split(" ")
                    .map((part) => part[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();
                  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='300' height='300' fill='#7C3AED'/><text x='50%' y='54%' font-family='Arial,sans-serif' font-size='110' font-weight='bold' fill='#fff' text-anchor='middle' dominant-baseline='middle'>${initials}</text></svg>`;
                  setPhoto(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
                  setPhotoError("");
                }}
                className="ml-3 mt-2.5 text-sm font-medium text-muted hover:text-ink hover:underline"
              >
                Use demo photo
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={onPhotoPicked}
            />
            {photoError && (
              <p className="mt-2 text-[13px] font-medium text-red-600">⚠ {photoError}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <Field label="First Name">
              <TextInput
                value={firstName}
                onChange={(event) => setName(`${event.target.value} ${lastName}`.trimStart())}
                placeholder="First name"
                autoComplete="given-name"
              />
            </Field>
            <Field label="Last Name">
              <TextInput
                value={lastName}
                onChange={(event) => setName(`${firstName} ${event.target.value}`.trimEnd())}
                placeholder="Last name"
                autoComplete="family-name"
              />
            </Field>
          </div>

          <Field
            label="Choose a username"
            error={usernameError || undefined}
            hint={!usernameError ? `creators.app/${username || "username"}` : undefined}
          >
            <TextInput
              value={username}
              onChange={(event) => checkUsername(event.target.value)}
              placeholder="username"
              error={Boolean(usernameError)}
              autoComplete="username"
            />
            {usernameError === "That username is already taken." && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[13px] text-muted">Try:</span>
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => checkUsername(suggestion)}
                    className="rounded-full bg-sand px-3 py-1 text-[13px] font-semibold hover:bg-[#EEF0E9]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {usernameError && (
              <p className="mt-2 text-[13px] text-muted">creators.app/{username || "username"}</p>
            )}
          </Field>

          <Button
            type="submit"
            variant="purple"
            loading={busy}
            disabled={!firstName.trim() || !username}
            className={`w-full py-3.5 ${paleDisabled}`}
          >
            Continue
          </Button>
        </form>
      </>,
      () => go("identifier"),
      true
    );
  }

  function renderWebsite() {
    return (
      <div className="min-h-screen">
        <button
          onClick={() => setHelpOpen(true)}
          className="absolute right-5 top-5 z-10 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-muted shadow-soft hover:text-ink"
        >
          Demo guide
        </button>
        <main className="animate-rise mx-auto max-w-6xl px-5 pb-16 pt-12 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Here&apos;s your website
            </h1>
            <p className="mt-2 text-[15px] text-muted">
              Preview and customize the look — you can always change this later.
            </p>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
            {/* Browser preview */}
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
              <div className="flex items-center gap-3 border-b border-line bg-sand/70 px-5 py-3">
                <span className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                </span>
                <span className="mx-auto rounded-full bg-white px-4 py-1 text-[13px] font-medium text-neutral-600">
                  creators.app/{username}
                </span>
                <button
                  onClick={copyLink}
                  className="text-[13px] font-semibold text-grape hover:underline"
                >
                  Copy
                </button>
              </div>
              <div style={{ background: theme.bg, fontFamily: `${fontChoice}, Inter, sans-serif` }}>
                <div className="flex items-center justify-between px-6 py-4">
                  <span className="flex gap-5 text-sm font-medium">
                    <span>Home</span>
                    <span className="text-muted">Exclusive</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-sm font-medium">Log in</span>
                    <span
                      className="rounded-full px-4 py-1.5 text-sm font-semibold text-white"
                      style={{ background: theme.accent }}
                    >
                      Join
                    </span>
                  </span>
                </div>
                <div className="relative h-44 bg-gradient-to-br from-amber-300 via-orange-400 to-violet-600">
                  <span className="absolute bottom-4 left-6 text-4xl" aria-hidden>
                    🧘
                  </span>
                </div>
                <div className="px-6 pb-7">
                  <div className="-mt-10">
                    <span className="inline-block rounded-full ring-4 ring-white">
                      <Avatar name={name} photo={photo} size={80} />
                    </span>
                  </div>
                  <h2 className="mt-3 flex items-center gap-1.5 text-2xl font-bold tracking-tight">
                    {name}
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full text-[11px] text-white"
                      style={{ background: theme.accent }}
                      aria-label="Verified"
                    >
                      ✓
                    </span>
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {category} · ★ {creator.rating} · {creator.callsDone} calls done
                  </p>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-neutral-700">{bio}</p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      className="rounded-full px-6 py-2.5 text-sm font-semibold text-white"
                      style={{ background: theme.accent }}
                      onClick={() =>
                        toast("That's your public page", "Fans book and pay from here.", "info")
                      }
                    >
                      Join Now
                    </button>
                    <button
                      className="rounded-full border border-line bg-white px-6 py-2.5 text-sm font-semibold"
                      onClick={() =>
                        toast("Connect", "Fans can book a 1:1 call with you from here.", "info")
                      }
                    >
                      Connect
                    </button>
                  </div>

                  <h3 className="mt-8 font-bold">Highlights</h3>
                  <div
                    className="mt-3 rounded-2xl p-5 text-white"
                    style={{ background: theme.accent }}
                  >
                    <Pill tone="amber">Live Q&amp;A</Pill>
                    <p className="mt-2.5 font-semibold">Building a Slow Morning Routine</p>
                    <p className="mt-1 text-sm text-white/75">
                      Bring your questions — {name.split(" ")[0]} answers live every Sunday.
                    </p>
                  </div>

                  <h3 className="mt-8 font-bold">Subscriptions</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {[
                      ["Open studio", "₹199"],
                      ["Inner Circle", "₹999"],
                    ].map(([title, price]) => (
                      <div key={title} className="rounded-2xl border border-line bg-white p-4">
                        <p className="font-semibold">{title}</p>
                        <p className="mt-0.5 text-sm text-muted">{price}/month</p>
                        <button
                          className="mt-3.5 w-full rounded-full py-2 text-sm font-semibold text-white"
                          style={{ background: theme.accent }}
                          onClick={() =>
                            toast(title, "Subscriptions are visual only in this demo.", "info")
                          }
                        >
                          Subscribe
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Customize panel */}
            <div className="space-y-5">
              <Card className="p-6">
                <h2 className="text-lg font-bold tracking-tight">Make it yours</h2>
                <p className="mt-1 text-sm text-muted">
                  Pick a look for your site. You can change this anytime.
                </p>
                <p className="mb-2.5 mt-6 text-sm font-medium">Color</p>
                <div className="flex gap-3">
                  {themes.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setThemeId(option.id)}
                      aria-label={option.name}
                      title={option.name}
                      className={`h-11 w-11 rounded-full transition ${
                        themeId === option.id
                          ? "ring-2 ring-ink ring-offset-2 ring-offset-white"
                          : "hover:scale-105"
                      }`}
                      style={{ background: option.accent }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-[13px] text-muted">{theme.name}</p>

                <p className="mb-2.5 mt-6 text-sm font-medium">Font</p>
                <div className="space-y-2">
                  {fontOptions.map((font) => (
                    <button
                      key={font}
                      type="button"
                      onClick={() => setFontChoice(font)}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        fontChoice === font
                          ? "border-ink bg-white"
                          : "border-transparent bg-[#EEF0E9] hover:border-line"
                      }`}
                      style={{ fontFamily: `${font}, Inter, sans-serif` }}
                    >
                      <span className="text-lg font-semibold">Aa</span>
                      <span className="text-sm font-medium">{font}</span>
                      {fontChoice === font && <span className="ml-auto text-green-600">✓</span>}
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <ul className="space-y-3 text-sm">
                  {[
                    "Post exclusive content for your subscribers",
                    "Sell memberships & one-off unlocks",
                    "Replace every other bio link with this one",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-green-100 text-[11px] font-bold text-green-700">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>

              <div className="space-y-2.5">
                <Button variant="purple" loading={busy} onClick={publish} className="w-full py-3.5">
                  Complete Building the Website
                </Button>
                <Button
                  variant="outline"
                  className="w-full py-3.5"
                  onClick={() => {
                    publish();
                  }}
                >
                  Skip to Dashboard
                </Button>
                <button
                  onClick={() => go("profile")}
                  className="w-full pt-1 text-center text-sm font-medium text-muted hover:text-ink"
                >
                  ← Back to profile
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  function renderDone() {
    const nav = ["Overview", "Bookings", "Availability", "Pricing", "Settings"];
    return (
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-sand p-5 md:flex">
          <Logo />
          <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
            <Avatar name={name} photo={photo} size={42} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{name}</p>
              <p className="truncate text-xs text-muted">creators.app/{username}</p>
            </div>
          </div>
          <nav className="mt-6 space-y-1">
            {nav.map((item) => (
              <button
                key={item}
                onClick={() => requestTab(item)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  dashTab === item ? "bg-ink text-cream" : "text-neutral-700 hover:bg-white"
                }`}
              >
                {item}
                {item === "Bookings" && pendingRequests > 0 && (
                  <Pill tone="amber">{pendingRequests} new</Pill>
                )}
              </button>
            ))}
          </nav>
          <button
            onClick={() => setSignOutOpen(true)}
            className="mt-auto rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-neutral-600 hover:bg-white hover:text-ink"
          >
            Log out
          </button>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-6 lg:px-10 lg:py-8">
          <div className="mb-5 flex items-center justify-between md:hidden">
            <Logo />
            <button onClick={() => setSignOutOpen(true)} className="text-sm font-medium text-muted">
              Log out
            </button>
          </div>
          <nav className="mb-6 flex gap-1.5 overflow-x-auto pb-1 md:hidden" aria-label="Dashboard">
            {nav.map((item) => (
              <button
                key={item}
                onClick={() => requestTab(item)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                  dashTab === item ? "bg-ink text-cream" : "bg-white text-neutral-600"
                }`}
              >
                {item}
                {item === "Bookings" && pendingRequests > 0 ? ` (${pendingRequests})` : ""}
              </button>
            ))}
          </nav>

          <div
            className={`mx-auto ${
              dashTab === "Bookings" || dashTab === "Availability" ? "max-w-6xl" : "max-w-3xl"
            }`}
          >
            {dashTab === "Overview" && (
              <div className="animate-rise">
                <Pill tone="green">✓ Page live</Pill>
                <h1 className="mt-4 text-3xl font-bold tracking-tight">
                  You&apos;re live, {name.split(" ")[0]} 🎉
                </h1>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">
                  Share your link in your bio and stories. When a fan or brand books, it lands in
                  Bookings and we&apos;ll nudge you to respond.
                </p>

                <Card className="mt-7 flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <p className="text-sm font-semibold">creators.app/{username}</p>
                    <p className="text-[13px] text-muted">Your public booking page</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={copyLink}>Copy link</Button>
                    <Button onClick={() => go("website")}>Edit page</Button>
                  </div>
                </Card>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {[
                    ["Bookings", String(pendingRequests), "waiting for your response"],
                    ["This week", "₹7,495", "expected earnings"],
                    ["Profile views", "1,284", "in the last 7 days"],
                  ].map(([label, value, sub]) => (
                    <Card key={label} className="p-5">
                      <p className="text-[13px] font-medium text-muted">{label}</p>
                      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
                      <p className="text-[13px] text-muted">{sub}</p>
                    </Card>
                  ))}
                </div>

                <Card className="mt-5 flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <h2 className="font-bold">Next up</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {pendingRequests > 0
                        ? `${pendingRequests} booking request${pendingRequests === 1 ? "" : "s"} need${pendingRequests === 1 ? "s" : ""} a response before they expire.`
                        : "No requests waiting. Check your upcoming calls or share your link."}
                    </p>
                  </div>
                  <Button onClick={() => requestTab("Bookings")}>Open Bookings</Button>
                </Card>
              </div>
            )}

            {dashTab === "Bookings" && (
              <Bookings
                bookings={bookings}
                setBookings={setBookings}
                notify={toast}
                username={username}
                onGoTab={requestTab}
                onCopyLink={copyLink}
              />
            )}

            {dashTab === "Availability" && (
              <Availability
                notify={toast}
                bookedCalls={bookings
                  .filter((b) => b.status === "confirmed")
                  .map((b) => ({ name: b.name, startsAt: b.startsAt }))}
                onDirtyChange={setAvailabilityDirty}
              />
            )}

            {(dashTab === "Pricing" || dashTab === "Settings") && (
              <div className="animate-rise">
                <h1 className="text-3xl font-bold tracking-tight">{dashTab}</h1>
                <Card className="mt-6 border-dashed p-8 text-center">
                  <p className="font-bold">
                    {dashTab === "Pricing" ? "Pricing isn't designed yet" : "Settings aren't designed yet"}
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                    {dashTab === "Pricing"
                      ? "The Figma has no pricing frame, so this is a placeholder. Current prices: 15 min ₹499 · 30 min ₹999 · Brand consultation ₹2,499."
                      : "The Figma has no settings frame, so this is a placeholder. Payouts, notifications and account security would live here."}
                  </p>
                  <Button variant="outline" className="mt-5" onClick={() => requestTab("Bookings")}>
                    Back to Bookings
                  </Button>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      {screen === "landing" && (
        <Landing
          onStart={() => go("identifier")}
          onLogin={() => go("identifier")}
          openHelp={() => setHelpOpen(true)}
        />
      )}
      {["identifier", "password", "create", "otp", "forgot", "inbox", "reset"].includes(screen) &&
        renderAuth()}
      {screen === "profile" && renderProfile()}
      {screen === "website" && renderWebsite()}
      {screen === "done" && renderDone()}

      <Modal
        open={Boolean(cropSrc)}
        onClose={() => setCropSrc(null)}
        title="Crop your photo"
        wide
      >
        {cropSrc && (
          <div>
            <p className="-mt-2 mb-5 text-sm text-muted">
              For best results, use a PNG or JPG at least 300×300px.
            </p>
            <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-full bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cropSrc}
                alt="Crop preview"
                className="absolute inset-0 h-full w-full object-cover"
                style={{
                  transform: `scale(${cropZoom})`,
                  objectPosition: `${cropX}% ${cropY}%`,
                }}
              />
            </div>
            <div className="mt-6 space-y-4">
              <label className="block text-sm font-medium">
                Zoom
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={cropZoom}
                  onChange={(event) => setCropZoom(Number(event.target.value))}
                  className="mt-1.5 w-full"
                />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block text-sm font-medium">
                  Move left / right
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={cropX}
                    onChange={(event) => setCropX(Number(event.target.value))}
                    className="mt-1.5 w-full"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Move up / down
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={cropY}
                    onChange={(event) => setCropY(Number(event.target.value))}
                    className="mt-1.5 w-full"
                  />
                </label>
              </div>
            </div>
            {cropError && (
              <div className="mt-5 rounded-2xl bg-[#EEF0E9] px-4 py-4 text-center">
                <p className="text-sm font-bold">⚠ Upload failed</p>
                <p className="mt-1 text-sm text-muted">{cropError}</p>
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setCropSrc(null)}>
                Cancel
              </Button>
              <Button className="flex-1" loading={busy} onClick={applyCrop}>
                {cropError ? "Try Again" : "Save Photo"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(pendingTab)}
        onClose={() => setPendingTab(null)}
        title="Leave without saving?"
      >
        <p className="text-sm leading-relaxed text-muted">
          Your availability changes haven&apos;t been saved yet. If you leave now, they&apos;ll be
          lost.
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setPendingTab(null)}>
            Keep editing
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              if (pendingTab) setDashTab(pendingTab);
              setPendingTab(null);
              setAvailabilityDirty(false);
            }}
          >
            Leave anyway
          </Button>
        </div>
      </Modal>

      <Modal open={signOutOpen} onClose={() => setSignOutOpen(false)} title="Log out?">
        <p className="text-sm leading-relaxed text-muted">
          You&apos;ll need your email or phone number to get back in. Your page stays live either
          way.
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setSignOutOpen(false)}>
            Stay logged in
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              setSignOutOpen(false);
              setPassword("");
              go("landing");
              toast("Logged out", "See you soon.", "info");
            }}
          >
            Log out
          </Button>
        </div>
      </Modal>

      <Drawer open={helpOpen} onClose={() => setHelpOpen(false)} title="Demo guide">
        <div className="space-y-5 text-sm leading-relaxed text-neutral-700">
          <p>
            This is a frontend demo with simulated auth — no real accounts, emails or SMS are sent.
            Everything runs in your browser.
          </p>
          <Card className="p-4">
            <p className="font-bold">Existing account (log in)</p>
            <p className="mt-1 text-muted">
              Email <code className="font-semibold text-ink">{demoAccount.email}</code>
              <br />
              Password <code className="font-semibold text-ink">{demoAccount.password}</code>
            </p>
          </Card>
          <Card className="p-4">
            <p className="font-bold">New account</p>
            <p className="mt-1 text-muted">
              Enter any other valid email and set a password, or use any Indian mobile number —
              any 6-digit OTP works (except 000000, which shows the error state).
            </p>
          </Card>
          <Card className="p-4">
            <p className="font-bold">Dashboard</p>
            <p className="mt-1 text-muted">
              After publishing, open <strong className="text-ink">Bookings</strong>: accept or
              decline the fan/brand requests (declining shows the refund toast with Undo), join the
              live call, and check the bell for the 10-minute and live reminders.{" "}
              <strong className="text-ink">Availability</strong> has the weekly hours editor,
              copy-hours, unavailable days and unsaved-changes guards.
            </p>
          </Card>
          <div>
            <p className="font-bold">Error states to try</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted">
              <li>Invalid email format on the first screen</li>
              <li>Wrong password for the demo account</li>
              <li>Weak password like “abc” when creating an account</li>
              <li>OTP 000000</li>
              <li>Username “admin”, “karina” or “maya” (already taken)</li>
              <li>Continue on profile setup without a photo</li>
              <li>A photo larger than 5 MB</li>
              <li>A photo between 2–5 MB — first crop upload fails, retry succeeds</li>
            </ul>
          </div>
          <p className="text-muted">
            Google and Apple buttons are visual only. Profile details are saved in your browser
            (localStorage) so a refresh keeps your page setup.
          </p>
        </div>
      </Drawer>

      <Toasts toasts={toasts} dismiss={(id) => setToasts((current) => current.filter((t) => t.id !== id))} />
    </>
  );
}
