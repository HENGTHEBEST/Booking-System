import Image from "next/image";
import Reveal from "./Reveal";

export default function CambodiaSection() {
  return (
    <Reveal className="relative aspect-[1672/941] w-full overflow-hidden">
      <Image
        src="/editorial/cambodia-full.webp"
        alt="For the way Cambodia experiences life — Phnom Penh at sunset"
        fill
        className="object-cover"
      />
    </Reveal>
  );
}
