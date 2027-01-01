"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Category } from "@/app/_types/Category";
import type { Post } from "@/app/_types/Post";

type ApiError = { error?: string };

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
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
    const fetchData = async () => {
      try {
        const [postResponse, categoriesResponse] = await Promise.all([
          fetch(`/api/posts/${id}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        const postResult = (await postResponse.json()) as Post | ApiError;
        const categoriesResult = (await categoriesResponse.json()) as Category[] | ApiError;
        if (!postResponse.ok) {
          throw new Error("error" in postResult ? postResult.error : "投稿を取得できませんでした。");
        }
        if (!categoriesResponse.ok) {
          throw new Error("error" in categoriesResult ? categoriesResult.error : "カテゴリを取得できませんでした。");
        }

        const post = postResult as Post;
        setTitle(post.title);
        setContent(post.content);
        setCoverImageURL(post.coverImageURL);
        setCategoryIds(post.categories.map((category) => category.id));
        setCategories(categoriesResult as Category[]);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "投稿を取得できませんでした。");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchData();
  }, [id]);

  const toggleCategory = (categoryId: string) => {
    setCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((selectedId) => selectedId !== categoryId)
        : [...current, categoryId],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content, coverImageURL: coverImageURL.trim(), categoryIds }),
      });
      const result = (await response.json()) as ApiError;
      if (!response.ok) {
        throw new Error(result.error ?? `投稿を更新できませんでした (${response.status})`);
      }
      setSuccess("投稿を更新しました。");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "投稿を更新できませんでした。");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <p className="text-slate-500" role="status">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        投稿を読み込み中...
      </p>
    );
  }

  return (
    <main className="pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">投稿の編集</h1>
        <Link href="/admin/posts" className="text-indigo-700 underline">投稿一覧へ戻る</Link>
      </div>

      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
      {success && <p className="mb-4 rounded-md bg-green-50 p-3 text-green-700" role="status">{success}</p>}

      {!error && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label htmlFor="title" className="block font-bold">タイトル</label>
            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={100}
              required
              className="w-full rounded-md border-2 px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="content" className="block font-bold">本文</label>
            <textarea
              id="content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={12}
              className="w-full resize-y rounded-md border-2 px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="coverImageURL" className="block font-bold">カバーイメージ URL</label>
            <input
              id="coverImageURL"
              type="url"
              value={coverImageURL}
              onChange={(event) => setCoverImageURL(event.target.value)}
              className="w-full rounded-md border-2 px-3 py-2"
              placeholder="画像を設定しない場合は空欄"
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="font-bold">タグ</legend>
            {categories.length ? (
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const checked = categoryIds.includes(category.id);
                  return (
                    <label
                      key={category.id}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5",
                        checked ? "border-indigo-600 bg-indigo-50 text-indigo-800" : "border-slate-300",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(category.id)}
                        className="accent-indigo-600"
                      />
                      {category.name}
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500">登録済みカテゴリはありません。</p>
            )}
          </fieldset>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || title.trim().length === 0}
              className="rounded-md bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "保存中..." : "変更を保存"}
            </button>
          </div>
        </form>
      )}
    </main>
  );
};

export default Page;
