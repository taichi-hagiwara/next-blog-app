"use client";

import React from "react";
import { useRouteGuard } from "@/app/_hooks/useRouteGuard";

interface Props {
  children: React.ReactNode;
}
const AdminLayout = ({ children }: Props) => {
  const { isLoading, isAuthorized } = useRouteGuard();

  if (isLoading) {
    return <div role="status">ログイン状態を確認しています...</div>;
  }
  if (!isAuthorized) {
    return <div role="status">ログイン画面へ移動しています...</div>;
  }

  return <>{children}</>;
};

export default AdminLayout;
