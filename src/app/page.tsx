import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { SectionBackground } from "@/components/ui/PageBackground";

const FEATURES = [
  {
    step: "01",
    title: "Configure services & hours",
    body: "Define session lengths, buffer times, and pricing. Set each staff member's own weekly hours, breaks, and days off.",
  },
  {
    step: "02",
    title: "Share your booking link",
    body: "Your business gets its own page in the Bookora marketplace where customers can find you and see what you offer.",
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

const SCHEDULE_ROWS = [
  { time: "10:00 AM", label: "Haircut with Julian V.", status: "Confirmed", filled: true },
  { time: "11:15 AM", label: "Portrait Session with Claire D.", status: "Pending", filled: false },
  { time: "3:00 PM", label: "Consultation with Marcus S.", status: "Confirmed", filled: true },
];

export default function LandingPage() {
  return (
    <main className="flex flex-col overflow-x-clip">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-bg/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto h-20 px-6 sm:px-10 flex items-center justify-between">
          <Image src="/images/bookora-logo.png" alt="Bookora" width={772} height={485} className="h-10 w-auto" priority />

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
            <AnimatedText
              as="h1"
              className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.12]"
              text="Effortless appointments for independent businesses."
            />
            <Reveal delay={0.3}>
              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                Barbers, clinics, photographers, and consultants get a booking page customers can find on Bookora.
                Owners run their whole schedule from one dashboard.
              </p>
            </Reveal>
            <Reveal delay={0.4}>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/signup">
                  <Button>For businesses</Button>
                </Link>
                <Link href="/customer/signup">
                  <Button variant="secondary">Book an appointment</Button>
                </Link>
              </div>
            </Reveal>
          </div>
          <ParallaxImage
            src="/images/landing-hero.jpg"
            alt="A studio interior"
            priority
            className="lg:col-span-6 relative rounded-md overflow-hidden shadow-2xl border border-border aspect-[4/3] bg-surface2"
          />
        </div>
      </section>

      <SectionBackground pattern={1} className="flex flex-col">
        <section className="py-20 px-6 sm:px-10 border-b border-border/60" id="features">
          <div className="max-w-7xl mx-auto">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">How it works</span>
                <h2 className="font-display text-3xl sm:text-4xl mt-2">Set up once, get booked automatically.</h2>
              </div>
            </Reveal>
            <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURES.map((f) => (
                <StaggerItem key={f.step} className="p-8 rounded-md bg-cream-surface/90 backdrop-blur-sm border border-border/60 flex flex-col justify-between hover-lift shadow-sm">
                  <div className="space-y-4">
                    <span className="font-display text-2xl text-muted font-light">{f.step}</span>
                    <h3 className="font-display text-xl font-medium">{f.title}</h3>
                    <p className="text-sm text-muted leading-relaxed">{f.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>

        <section className="py-20 px-6 sm:px-10 border-b border-border/60" id="verticals">
          <div className="max-w-7xl mx-auto">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">Who it&apos;s for</span>
                <h2 className="font-display text-3xl sm:text-4xl mt-2">Built for four business types.</h2>
              </div>
            </Reveal>
            <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {VERTICALS.map((v) => (
                <StaggerItem key={v.title} className="group rounded-md overflow-hidden bg-cream-surface/90 backdrop-blur-sm border border-border/60 flex flex-col hover-lift shadow-sm">
                  <div className="relative h-36 overflow-hidden">
                    <Image
                      src={v.image}
                      alt={v.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="p-6">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-cream text-[10px] uppercase font-semibold mb-3">{v.tag}</span>
                    <h3 className="font-display text-lg font-medium mb-2">{v.title}</h3>
                    <p className="text-xs text-muted leading-relaxed">{v.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>

        <section className="py-20 px-6 sm:px-10 border-b border-border/60">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">No double bookings</span>
              <AnimatedText
                as="h2"
                className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.18]"
                text="Your calendar, kept honest."
              />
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
            </Reveal>
            <Reveal delay={0.15} className="lg:col-span-6 bg-cream-surface/90 backdrop-blur-sm rounded-md p-6 sm:p-8 border border-border/60 shadow-sm">
              <div className="flex items-center justify-between border-b border-border/60 pb-4 mb-5">
                <h4 className="font-medium text-xs uppercase tracking-wider">Today&apos;s schedule</h4>
              </div>
              <StaggerGroup className="space-y-3">
                {SCHEDULE_ROWS.map((row) => (
                  <StaggerItem
                    key={row.time}
                    className="p-3.5 rounded bg-cream/70 border border-border/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs text-muted">{row.time}</span>
                      <p className="text-xs font-medium">{row.label}</p>
                    </div>
                    <span
                      className={
                        row.filled
                          ? "px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-ink text-white"
                          : "px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-cream text-ink border border-border/60"
                      }
                    >
                      {row.status}
                    </span>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </Reveal>
          </div>
        </section>

        <section className="bg-ink text-white py-20 px-6 sm:px-10">
          <Reveal className="max-w-4xl mx-auto text-center space-y-6">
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
          </Reveal>
        </section>
      </SectionBackground>

      <footer className="bg-surface2/50 border-t border-border">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted">
          <Image src="/images/bookora-logo.png" alt="Bookora" width={772} height={485} className="h-7 w-auto" />
          <p>© {new Date().getFullYear()} Bookora. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
