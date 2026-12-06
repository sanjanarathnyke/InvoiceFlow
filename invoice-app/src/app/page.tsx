"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (API.getToken()) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="rounded-base border-2 border-border bg-background px-6 py-4 font-heading">
        Redirecting…
      </div>
    </div>
  );
}
