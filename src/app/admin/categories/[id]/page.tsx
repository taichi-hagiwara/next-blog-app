"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type Category = {
  id: string;
  name: string;
};

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        if (!response.ok) throw new Error(`指定されたIDのカテゴリは存在しません (${response.status})`);

        const data = (await response.json()) as Category[];
        setCategories(data);
        const current = data.find((category) => category.id === id);
        if (!current) {
          setError("指定されたカテゴリが見つかりませんでした。");
        } else {
          setName(current.name);
        }
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "カテゴリを取得できませんでした。");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchCategories();
  }, [id]);

  const nameError =
    name.trim().length < 2 || name.trim().length > 16
      ? "カテゴリ名は2文字以上16文字以内で入力してください。"
      : categories.some(
            (category) => category.id !== id && category.name === name.trim(),
          )
        ? "同じ名前のカテゴリがすでにあります。"
        : "";

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (nameError) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? `更新に失敗しました (${response.status})`);

      setName(name.trim());
      setSuccess("カテゴリ名を更新しました。");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "カテゴリ名の更新に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`「${name}」を削除します。よろしいですか？`)) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? `削除に失敗しました (${response.status})`);

      router.push("/admin/categories/new");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "カテゴリの削除に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-gray-500" role="status">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">カテゴリの編集・削除</h1>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-red-700" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="mb-4 rounded-md bg-green-50 p-3 text-green-700" role="status">
          {success}
        </p>
      )}

      {categories.some((category) => category.id === id) && (
        <>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="name" className="block font-bold">カテゴリ名</label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError(null);
                  setSuccess(null);
                }}
                autoComplete="off"
                required
                maxLength={16}
                className="w-full rounded-md border-2 px-3 py-2"
              />
              {nameError && (
                <p className="flex items-center gap-1 text-sm font-bold text-red-600">
                  <FontAwesomeIcon icon={faTriangleExclamation} />
                  {nameError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <Link
                href="/admin/categories/new"
                className="rounded-md border border-slate-400 px-4 py-2 hover:bg-slate-50"
              >
                カテゴリ一覧へ戻る
              </Link>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className={cn(
                    "rounded-md bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  {isSubmitting ? "処理中..." : "カテゴリを削除"}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || Boolean(nameError)}
                  className={cn(
                    "rounded-md bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  {isSubmitting ? "処理中..." : "変更を保存"}
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </main>
  );
};

export default Page;
