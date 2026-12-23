import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { MainNav } from "@/components/main-nav";
import { SaveWarning } from "@/components/save-warning";
import { DEMO_COOKIE } from "@/lib/session";

export default async function StudioLayout({ children }: LayoutProps<"/">) {
  if (!(await cookies()).has(DEMO_COOKIE)) redirect("/");

  return (
    <>
      <header className="on-navy bg-navy text-white">
        <div className="mx-auto flex h-18 max-w-[84rem] items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/listings" aria-label="Listing Studio, all listings" className="flex items-center gap-4">
            <BrandMark className="h-11" />
            <span className="hidden font-serif text-xl sm:block">Listing Studio</span>
          </Link>
          <MainNav />
        </div>
      </header>
      <SaveWarning />
      <main className="pb-24">{children}</main>
    </>
  );
}
