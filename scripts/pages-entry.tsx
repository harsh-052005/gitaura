"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "@/components/Common";
import Single from "@/components/Report";
function Profile() {
  const user = useSearchParams().get("user") || "";
  return (
    <section>
      <Search />
      {user && <Single key={user} user={user} />}
    </section>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<p>Opening profile…</p>}>
      <Profile />
    </Suspense>
  );
}
