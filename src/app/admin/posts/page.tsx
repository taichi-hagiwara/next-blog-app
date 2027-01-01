"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Post } from "@/app/_types/Post";
import type { Category } from "@/app/_types/Category";

type ApiError = { error?: string };

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsResponse, categoriesResponse] = await Promise.all([
          fetch("/api/posts", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        const postsResult = (await postsResponse.json()) as Post[] | ApiError;
        const categoriesResult = (await categoriesResponse.json()) as Category[] | ApiError;
        if (!postsResponse.ok) {
          throw new Error("error" in postsResult ? postsResult.error : "投稿を取得できませんでした。");
        }
        if (!categoriesResponse.ok) {
          throw new Error("error" in categoriesResult ? categoriesResult.error : "カテゴリを取得できませんでした。");
        }
        setPosts(postsResult as Post[]);
        setCategories(categoriesResult as Category[]);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "データを取得できませんでした。");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchData();
  }, []);

  const filteredPosts = (posts ?? []).filter(
    (post) =>
      selectedCategoryId === "all" ||
      post.categories.some((category) => category.id === selectedCategoryId),
  );

  const deletePost = async (post: Post) => {
    if (!window.confirm(`「${post.title}」を削除します。よろしいですか？`)) return;
    setDeletingId(post.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      const result = (await response.json()) as ApiError;
      if (!response.ok) throw new Error(result.error ?? `削除に失敗しました (${response.status})`);
      setPosts((current) => current?.filter((item) => item.id !== post.id) ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "投稿を削除できませんでした。");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">投稿一覧</h1>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700"
        >
          <FontAwesomeIcon icon={faPlus} />
          新規作成
        </Link>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label htmlFor="categoryFilter" className="font-semibold">タグで絞り込み</label>
        <select
          id="categoryFilter"
          value={selectedCategoryId}
          onChange={(event) => setSelectedCategoryId(event.target.value)}
          className="min-w-48 rounded-md border-2 border-slate-300 bg-white px-3 py-2"
        >
          <option value="all">すべての投稿</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        {!isLoading && <span className="text-sm text-slate-500">{filteredPosts.length} 件</span>}
      </div>

      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
      {isLoading ? (
        <p className="text-slate-500" role="status">
          <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
          投稿を読み込み中...
        </p>
      ) : filteredPosts.length ? (
        <ul className="space-y-3">
          {filteredPosts.map((post) => (
            <li key={post.id}>
              <article className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-300 bg-white p-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/posts/${post.id}`} className="font-bold text-indigo-800 hover:underline">
                    {post.title || "（タイトルなし）"}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {post.content.replace(/<[^>]*>/g, " ").trim() || "本文なし"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {post.categories.length ? post.categories.map((category) => (
                      <span key={category.id} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-800">
                        {category.name}
                      </span>
                    )) : <span className="text-xs text-slate-500">タグなし</span>}
                  </div>
                </div>
                <Link
                  href={`/admin/posts/${post.id}`}
                  className={cn(
                    "shrink-0 rounded-md bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700",
                  )}
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => void deletePost(post)}
                  disabled={deletingId === post.id}
                  className="shrink-0 rounded-md bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {deletingId === post.id ? "削除中..." : "削除"}
                </button>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md bg-slate-50 p-4 text-slate-600">
          {posts?.length ? "選択したタグの投稿はありません。" : "投稿はまだありません。"}
        </p>
      )}
    </main>
  );
};

export default Page;
