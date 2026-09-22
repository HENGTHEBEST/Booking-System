"use client";

import { useState } from "react";
import Image from "next/image";

const DATES = ["Thu 24", "Fri 25", "Sat 26", "Sun 27"];
const TIMES = ["4:00 PM", "5:30 PM", "7:00 PM"];

export default function PhoneMockup() {
  const [selectedDate, setSelectedDate] = useState(1);
  const [selectedTime, setSelectedTime] = useState(1);

  return (
    <div className="relative w-full max-w-[280px] overflow-hidden rounded-[2.4rem] border-[10px] border-stone-900 bg-white shadow-2xl">
      <div className="absolute left-1/2 top-2.5 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-stone-900" />

      <div className="flex items-center justify-between px-5 pb-3 pt-7 text-xs text-stone-900">
        <span>‹</span>
        <span className="font-serif tracking-[0.1em]">BOOKORA</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
      </div>

      <div className="relative mx-3 h-60 overflow-hidden rounded-xl">
        <Image
          src="/categories/grooming.webp"
          alt="Atelier Noir"
          fill
          className="object-cover"
        />
      </div>

      <div className="p-4">
        <p className="text-sm font-medium text-stone-900">
          Signature Haircut &amp; Rinse
        </p>
        <p className="text-xs text-stone-500">45 min · $55</p>

        <div className="mt-4 grid grid-cols-4 gap-1">
          {DATES.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(i)}
              className={`rounded-md py-1.5 text-center text-[9px] transition-colors ${
                selectedDate === i
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 text-stone-500 hover:border-stone-400"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1">
          {TIMES.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTime(i)}
              className={`rounded-md py-1.5 text-center text-[9px] transition-colors ${
                selectedTime === i
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 text-stone-500 hover:border-stone-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="mt-4 w-full rounded-lg bg-stone-900 py-2.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 active:scale-[0.98]"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
