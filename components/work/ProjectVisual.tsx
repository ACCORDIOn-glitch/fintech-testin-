import Image from "next/image";
import { cn } from "@/lib/utils";

export default function ProjectVisual({
  src,
  alt,
  className,
  ratio = "aspect-[16/10]",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  ratio?: string;
  eager?: boolean;
}) {
  return (
    <div
      className={cn(
        "frame-ticks group relative overflow-hidden border border-line bg-surface",
        className
      )}
    >
      <div className={cn("relative w-full", ratio)}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1100px"
          loading={eager ? "eager" : "lazy"}
          priority={eager}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100"
      />
    </div>
  );
}
