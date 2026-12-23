"use client";

import Image from "next/image";
import { company } from "@/config/company";
import { useSettings } from "@/lib/settings";

/** The H & Co. mark, or the logo uploaded in Settings on a white plate. */
export function BrandMark({ className, logo }: { className: string; logo?: string }) {
  const settings = useSettings();
  const src = logo ?? settings.logo;
  if (src)
    return (
      <span className={`relative block aspect-[2/1] shrink-0 bg-white ${className}`}>
        <Image src={src} alt={settings.companyName} fill unoptimized className="object-contain p-1.5" />
      </span>
    );
  return (
    <Image
      src={company.mark.src}
      alt={`${company.name} Commercial Real Estate`}
      width={company.mark.width}
      height={company.mark.height}
      sizes="112px"
      className={`w-auto shrink-0 ${className}`}
    />
  );
}
