import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import GdgLogo from "@/components/GdgLogo";
import { getAdmin } from "@/lib/admin";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin" };

// already signed in? go straight to the admin page
async function SkipIfSignedIn() {
  if (await getAdmin()) redirect("/admin");
  return null;
}

export default function AdminLoginPage() {
  return (
    <section className="container-page flex justify-center py-16 md:py-24">
      <Suspense fallback={null}>
        <SkipIfSignedIn />
      </Suspense>
      <div className="w-full max-w-sm rounded-[2rem] border-[3px] border-ink bg-white p-7 shadow-[0_6px_0_var(--color-ink)] md:p-9">
        <GdgLogo size={64} className="mx-auto" />
        <h1 className="mb-7 mt-4 text-center text-3xl font-bold text-ink">Admin</h1>
        <LoginForm />
      </div>
    </section>
  );
}
