"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authManager } from "@/lib/auth";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const { isAuthenticated } = authManager.getState();
    if (isAuthenticated) {
      router.push("/");
    } else {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}
