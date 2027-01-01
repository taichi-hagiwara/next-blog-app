"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/_hooks/useAuth";

type UseRouteGuardOptions = {
  redirectTo?: string;
};

export const useRouteGuard = ({ redirectTo = "/login" }: UseRouteGuardOptions = {}) => {
  const router = useRouter();
  const { isLoading, session } = useAuth();

  useEffect(() => {
    if (!isLoading && !session) {
      router.replace(redirectTo);
    }
  }, [isLoading, redirectTo, router, session]);

  return {
    isLoading,
    isAuthorized: session !== null,
  };
};
