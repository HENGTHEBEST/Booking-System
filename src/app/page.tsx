import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const STEPS = [
  { title: "Set up your shop", body: "Add your services, staff, and hours in minutes." },
  { title: "Share your link", body: "Your business gets a page customers can book from directly." },
  { title: "Get booked", body: "Confirmations, reminders, and staff alerts happen automatically." },
];

export default function LandingPage() {
  return (
    <main className="flex flex-col">
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-5xl mb-4">Booking, without the back-and-forth</h1>
        <p className="text-muted text-lg mb-10">
          Aptly connects independent businesses with the customers who book them.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/signup"><Button>For businesses</Button></Link>
          <Link href="/customer/signup"><Button variant="secondary">Book an appointment</Button></Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-24 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {STEPS.map((step) => (
          <Card key={step.title}>
            <div className="font-medium mb-2">{step.title}</div>
            <div className="text-sm text-muted">{step.body}</div>
          </Card>
        ))}
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        © {new Date().getFullYear()} Aptly
      </footer>
    </main>
  );
}
