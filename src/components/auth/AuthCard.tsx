import Image from "next/image";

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
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-bg">
      <div className="max-w-5xl w-full bg-surface rounded-md shadow-2xl border border-border overflow-hidden flex flex-col lg:flex-row min-h-[640px]">
        <div className="lg:w-[46%] w-full relative min-h-[280px] lg:min-h-full">
          <Image src={imageSrc} alt={imageAlt} fill className="object-cover" priority />
        </div>
        <div className="lg:w-[54%] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-10">
          <div className="mb-8">
            <Image src="/images/bookora-logo.png" alt="Bookora" width={141} height={116} className="h-12 w-auto" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
