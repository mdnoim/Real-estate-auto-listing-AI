import { cookies } from "next/headers";
import Image from "next/image";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { company } from "@/config/company";
import { DEMO_COOKIE } from "@/lib/session";

async function enterDemo() {
  "use server";
  (await cookies()).set(DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  redirect("/listings");
}

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-[minmax(0,1fr)_36rem]">
      <div className="relative h-[34svh] lg:h-auto">
        <Image
          src="/downtown-mobile.jpg"
          alt="Balconied brick storefronts in downtown Mobile with the RSA tower behind"
          fill
          preload
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="object-cover object-[60%_50%]"
        />
      </div>
      <div className="on-navy flex flex-1 flex-col justify-between bg-navy text-white gap-12 px-6 py-8 sm:px-12 lg:py-12 xl:px-16">
        <BrandMark className="h-20 self-start lg:h-28" />
        <div className="max-w-sm">
          <h1 className="text-4xl leading-[1.15] lg:text-5xl">Listing Studio</h1>
          <p className="mt-4 text-navy-text lg:text-base">
            Enter a property once and get the copy for every place you market it.
          </p>
          <form action={enterDemo} className="mt-8">
            <button className="btn btn-white w-full sm:w-auto sm:min-w-44">
              Enter demo
            </button>
          </form>
        </div>
        <p className="text-sm text-navy-text">
          For {company.name} agents. Listings you add stay in this browser.
        </p>
      </div>
    </main>
  );
}
