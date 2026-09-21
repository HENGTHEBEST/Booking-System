import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

const FEATURES = [
  {
    step: "01",
    title: "Configure services & hours",
    body: "Define session lengths, buffer times, and pricing. Set each staff member's own weekly hours, breaks, and days off.",
  },
  {
    step: "02",
    title: "Share your booking link",
    body: "Your business gets its own page in the Aptly marketplace where customers can find you and see what you offer.",
  },
  {
    step: "03",
    title: "Get booked, automatically",
    body: "Customers pick a staff member and a time, and get an email confirmation. Staff get an instant Telegram alert.",
  },
];

const VERTICALS = [
  {
    tag: "Grooming",
    title: "Barber & Salon",
    body: "Multi-chair scheduling with per-staff hours and buffer times between appointments.",
    image: "/images/demo/barbershop.png",
  },
  {
    tag: "Health",
    title: "Clinic",
    body: "Track cancellation policies and keep client history organized per visit.",
    image: "/images/demo/wellness-clinic.png",
  },
  {
    tag: "Studio",
    title: "Photography Studio",
    body: "Session-based bookings with staff-specific availability and portfolio-style shop pages.",
    image: "/images/demo/photo-studio.png",
  },
  {
    tag: "Advisory",
    title: "Consulting & Advisory",
    body: "Meeting-based scheduling for one-on-one client work.",
    image: "/images/demo/consulting-office.png",
  },
];

export default function LandingPage() {
  return (
    <main className="flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-bg/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto h-20 px-6 sm:px-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- next/image blocks SVG optimization by default */}
            <img src="/images/aptly-logo.svg" alt="Aptly" width={32} height={32} className="rounded" />
            <span className="font-display font-bold text-xl tracking-tight">Aptly</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted font-medium">
            <a href="#features" className="hover:text-ink transition-colors">How it works</a>
            <a href="#verticals" className="hover:text-ink transition-colors">Who it&apos;s for</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden sm:inline text-sm text-ink hover:text-muted font-medium transition-colors">Sign in</Link>
            <Link href="/signup">
              <Button>Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative py-16 lg:py-24 px-6 sm:px-10 border-b border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-8">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.12] animate-fade-up">
              Effortless appointments for independent businesses.
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl animate-fade-up stagger-1">
              Barbers, clinics, photographers, and consultants get a booking page customers can find on Aptly.
              Owners run their whole schedule from one dashboard.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 animate-fade-up stagger-2">
              <Link href="/signup">
                <Button>For businesses</Button>
              </Link>
              <Link href="/customer/signup">
                <Button variant="secondary">Book an appointment</Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 relative animate-fade-in stagger-2">
            <div className="relative rounded-md overflow-hidden shadow-2xl border border-border aspect-[4/3] bg-surface2">
              <Image src="/images/landing-hero.jpg" alt="A studio interior" fill className="object-cover" priority />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 sm:px-10 border-b border-border" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">How it works</span>
              <h2 className="font-display text-3xl sm:text-4xl mt-2">Set up once, get booked automatically.</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div
                key={f.step}
                className={clsx(
                  "p-8 rounded-md bg-surface border border-border flex flex-col justify-between hover-lift animate-fade-up",
                  `stagger-${i + 1}`
                )}
              >
                <div className="space-y-4">
                  <span className="font-display text-2xl text-muted font-light">{f.step}</span>
                  <h3 className="font-display text-xl font-medium">{f.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 sm:px-10 bg-surface2/50 border-b border-border" id="verticals">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">Who it&apos;s for</span>
              <h2 className="font-display text-3xl sm:text-4xl mt-2">Built for four business types.</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {VERTICALS.map((v, i) => (
              <div
                key={v.title}
                className={clsx(
                  "group rounded-md overflow-hidden bg-surface border border-border flex flex-col hover-lift animate-fade-up",
                  `stagger-${i + 1}`
                )}
              >
                <div className="relative h-36 overflow-hidden">
                  <Image
                    src={v.image}
                    alt={v.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="p-6">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-surface2 text-[10px] uppercase font-semibold mb-3">{v.tag}</span>
                  <h3 className="font-display text-lg font-medium mb-2">{v.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{v.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 sm:px-10 border-b border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">No double bookings</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.18]">
              Your calendar, kept honest.
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Every booking checks real-time availability before it&apos;s confirmed, so two customers can never land
              on the same staff member&apos;s time slot.
            </p>
            <div className="pt-4 space-y-4">
              <div className="flex items-start gap-3.5">
                <div>
                  <h4 className="font-medium text-sm">Zero double bookings</h4>
                  <p className="text-xs text-muted mt-0.5">A unique-time constraint per staff member makes overlapping bookings impossible, not just unlikely.</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div>
                  <h4 className="font-medium text-sm">Email confirmations, Telegram alerts</h4>
                  <p className="text-xs text-muted mt-0.5">Customers get email confirmations and reminders; staff get instant Telegram alerts for new bookings.</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div>
                  <h4 className="font-medium text-sm">Payment status you control</h4>
                  <p className="text-xs text-muted mt-0.5">Track unpaid, deposit paid, and paid in full — however you actually collect payment.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 bg-surface2 rounded-md p-6 sm:p-8 border border-border animate-fade-up stagger-2">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-5">
              <h4 className="font-medium text-xs uppercase tracking-wider">Today&apos;s schedule</h4>
            </div>
            <div className="space-y-3">
              <div className="p-3.5 rounded bg-surface border border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-muted">10:00 AM</span>
                  <p className="text-xs font-medium">Haircut with Julian V.</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-ink text-white">Confirmed</span>
              </div>
              <div className="p-3.5 rounded bg-surface border border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-muted">11:15 AM</span>
                  <p className="text-xs font-medium">Portrait Session with Claire D.</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-surface2 text-ink border border-border">Pending</span>
              </div>
              <div className="p-3.5 rounded bg-surface border border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-muted">3:00 PM</span>
                  <p className="text-xs font-medium">Consultation with Marcus S.</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-ink text-white">Confirmed</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink text-white py-20 px-6 sm:px-10">
        <div className="max-w-4xl mx-auto text-center space-y-6 animate-fade-up">
          <h2 className="font-display text-3xl sm:text-5xl leading-[1.12]">
            Set up your booking page today.
          </h2>
          <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto leading-relaxed">
            Ready in a few minutes. No setup fees.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/signup"
              className="rounded px-4 py-2 text-sm font-medium transition-all hover:scale-105 bg-white text-ink hover:bg-white/90"
            >
              For businesses
            </Link>
            <Link
              href="/customer/signup"
              className="rounded px-4 py-2 text-sm font-medium transition-all hover:scale-105 border border-white/30 text-white hover:bg-white/10"
            >
              Book an appointment
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-surface2/50 border-t border-border">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- next/image blocks SVG optimization by default */}
            <img src="/images/aptly-logo.svg" alt="Aptly" width={24} height={24} className="rounded" />
            <span className="font-semibold text-ink">Aptly</span>
          </div>
          <p>© {new Date().getFullYear()} Aptly. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
