import Link from "next/link";
import type { ReactNode } from "react";

const STEPS = [
  { key: "details", label: "Details" },
  { key: "photos", label: "Photo check" },
  { key: "copy", label: "Copy" },
] as const;

/**
 * Navy band at the top of each listing screen: the steps, then the title.
 * On desktop the cover photo hangs over its lower edge (see `overBand`).
 */
export function Band({
  current,
  id,
  wide = false,
  children,
}: {
  current: (typeof STEPS)[number]["key"];
  id?: string;
  /** Copy screen: narrow photo column, wide text column. */
  wide?: boolean;
  children: ReactNode;
}) {
  const column = wide
    ? "lg:col-span-8 lg:col-start-5"
    : "lg:col-span-6 lg:col-start-7";
  return (
    <div className="on-navy bg-navy text-white">
      <div className="mx-auto max-w-[84rem] px-5 sm:px-8">
        <Steps current={current} id={id} />
        <div className="grid gap-x-12 lg:h-52 lg:grid-cols-12">
          <div className={`py-8 lg:pt-10 lg:pb-0 ${column}`}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export const pageGrid =
  "mx-auto grid grid-cols-1 max-w-[84rem] gap-x-12 gap-y-8 px-5 pt-5 sm:px-8 lg:grid-cols-12 lg:pt-0";
/** Pulls the photo column up into the band, level with the title. */
export const overBand = "relative lg:-mt-42";

/** Where you are in a listing. Links work once the listing is saved. */
function Steps({
  current,
  id,
}: {
  current: (typeof STEPS)[number]["key"];
  id?: string;
}) {
  return (
    <nav aria-label="Listing steps" className="border-y border-navy-line">
      <ol className="flex gap-7">
        {STEPS.map(({ key, label }) => {
          const active = key === current;
          const style = `-mb-px block border-b py-4 text-sm ${
            active ? "border-white font-medium text-white" : "border-transparent"
          }`;
          const href =
            key === "details" ? `/listings/${id}` : `/listings/${id}/${key}`;
          return (
            <li key={key}>
              {id && !active ? (
                <Link href={href} className={`${style} text-navy-text transition-colors hover:border-navy-text hover:text-white`}>
                  {label}
                </Link>
              ) : (
                <span
                  aria-current={active ? "step" : undefined}
                  className={`${style} ${active ? "" : "text-navy-text"}`}
                >
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
