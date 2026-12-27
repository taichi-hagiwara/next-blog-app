"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type Category = {
  id: string;
  name: string;
};

type ApiError = {
  error?: string;
};

const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState("");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        const result = (await response.json()) as Category[] | ApiError;
        if (!response.ok) {
          throw new Error("error" in result ? result.error : undefined);
        }
        setCategories(result as Category[]);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "タグを取得できませんでした。");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchCategories();
  }, []);

  const toggleCategory = (id: string) => {
    setCategoryIds((selected) =>
      selected.includes(id)
        ? selected.filter((categoryId) => categoryId !== id)
        : [...selected, id],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content, coverImageURL: coverImageURL.trim(), categoryIds }),
      });
      const result = (await response.json()) as ApiError & { id?: string };
      if (!response.ok) {
        throw new Error(result.error ?? `投稿を作成できませんでした (${response.status})`);
      }

      setTitle("");
      setContent("");
      setCoverImageURL("");
      setCategoryIds([]);
      setSuccess("投稿を作成しました。");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "投稿の作成に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const titleError =
    title.trim().length > 100 ? "タイトルは100文字以内で入力してください。" : "";

  return (
    <main className="pb-8">
      <h1 className="mb-2 text-2xl font-bold">新規投稿</h1>
      

      {isLoading ? (
        <div className="text-gray-500" role="status">
          <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
          タグを読み込み中...
        </div>
      ) : (
        <>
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

          {isSubmitting && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="rounded-lg bg-white px-6 py-4 text-slate-700 shadow-lg">
                <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
                投稿を作成しています...
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label htmlFor="title" className="block font-bold">タイトル</label>
              <input
                id="title"
                name="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                autoComplete="off"
                required
                className="w-full rounded-md border-2 px-3 py-2"
                placeholder="タイトルを記入してください"
              />
              {titleError && (
                <p className="flex items-center gap-1 text-sm font-bold text-red-600">
                  <FontAwesomeIcon icon={faTriangleExclamation} />
                  {titleError}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="content" className="block font-bold">本文</label>
              <textarea
                id="content"
                name="content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={12}
                className="w-full resize-y rounded-md border-2 px-3 py-2"
                placeholder="本文を記入してください"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="coverImageURL" className="block font-bold">カバーイメージ URL</label>
              <input
                id="coverImageURL"
                name="coverImageURL"
                type="url"
                value={coverImageURL}
                onChange={(event) => setCoverImageURL(event.target.value)}
                className="w-full rounded-md border-2 px-3 py-2"
                placeholder="カバーイメージのURLを記入してください"
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="font-bold">タグ</legend>
              {categories.length === 0 ? (
                <p className="text-sm text-slate-600">
                  登録済みタグはありません。<Link className="text-indigo-700 underline" href="/admin/categories/new">タグを作成</Link>してください。
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const selected = categoryIds.includes(category.id);
                    return (
                      <label
                        key={category.id}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5",
                          selected
                            ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                            : "border-slate-300 hover:bg-slate-50",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleCategory(category.id)}
                          className="accent-indigo-600"
                        />
                        {category.name}
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || Boolean(titleError)}
                className={cn(
                  "rounded-md bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-700",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                投稿を作成
              </button>
            </div>
          </form>
        </>
      )}
    </main>
  );
};

export default Page;
