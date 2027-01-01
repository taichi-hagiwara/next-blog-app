"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Category } from "@/app/_types/Category";

type ApiError = { error?: string };

const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/categories", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as Category[] | ApiError;
        if (!response.ok) {
          throw new Error("error" in result ? result.error : `取得に失敗しました (${response.status})`);
        }
        return result as Category[];
      })
      .then((result) => {
        if (!isMounted) return;
        setCategories(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!isMounted) return;
        setCategories(null);
        setError(cause instanceof Error ? cause.message : "カテゴリを取得できませんでした。");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`「${category.name}」を削除します。よろしいですか？`)) return;

    setDeletingId(category.id);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as ApiError;
      if (!response.ok) {
        throw new Error(result.error ?? `削除に失敗しました (${response.status})`);
      }
      setCategories((current) => current?.filter((item) => item.id !== category.id) ?? []);
      setSuccess(`「${category.name}」を削除しました。`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "カテゴリを削除できませんでした。");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">カテゴリ一覧</h1>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700"
        >
          <FontAwesomeIcon icon={faPlus} />
          新規作成
        </Link>
      </div>

      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
      {success && <p className="mb-4 rounded-md bg-green-50 p-3 text-green-700" role="status">{success}</p>}

      {isLoading ? (
        <p className="text-slate-500" role="status">
          <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
          カテゴリを読み込み中...
        </p>
      ) : categories?.length ? (
        <ul className="space-y-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white p-4"
            >
              <span className="font-semibold">{category.name}</span>
              <div className="flex gap-2">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="rounded-md bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700"
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => void handleDelete(category)}
                  disabled={deletingId !== null}
                  className={cn(
                    "rounded-md bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  {deletingId === category.id ? "削除中..." : "削除"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md bg-slate-50 p-4 text-slate-600">
          カテゴリはまだありません。新規作成から追加できます。
        </p>
      )}
    </main>
  );
};

export default Page;
