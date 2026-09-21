import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { SectionBackground } from "@/components/ui/PageBackground";

export function AuthCard({
  imageSrc,
  imageAlt,
  children,
}: {
  imageSrc: string;
  imageAlt: string;
  children: React.ReactNode;
}) {
  return (
    <SectionBackground pattern={4} className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <Reveal className="max-w-5xl w-full bg-cream-surface rounded-md shadow-2xl border border-border/60 overflow-hidden flex flex-col lg:flex-row min-h-[640px]">
        <ParallaxImage
          src={imageSrc}
          alt={imageAlt}
          priority
          className="lg:w-[46%] w-full relative min-h-[280px] lg:min-h-full"
        />
        <div className="lg:w-[54%] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-10">
          <div className="mb-8">
            <Image src="/images/bookora-logo.png" alt="Bookora" width={772} height={485} className="h-12 w-auto" />
          </div>
          {children}
        </div>
      </Reveal>
    </SectionBackground>
  );
}
