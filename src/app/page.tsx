"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faSpinner } from "@fortawesome/free-solid-svg-icons";
import type { Category } from "@/app/_types/Category";
import type { Post } from "@/app/_types/Post";
import PostSummary from "@/app/_components/PostSummary";
import { useAuth } from "@/app/_hooks/useAuth";

type SortOrder = "newest" | "oldest" | "title-asc" | "title-desc";
type ApiError = { error?: string };

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [titleQuery, setTitleQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { session } = useAuth();

  useEffect(() => {
    let active = true;
    const fetchPageData = async () => {
      try {
        const [postsResponse, categoriesResponse] = await Promise.all([
          fetch("/api/posts", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        const postsResult = (await postsResponse.json()) as Post[] | ApiError;
        const categoriesResult = (await categoriesResponse.json()) as Category[] | ApiError;

        if (!postsResponse.ok) {
          throw new Error("error" in postsResult ? postsResult.error : "投稿記事を取得できませんでした。");
        }
        if (!categoriesResponse.ok) {
          throw new Error("error" in categoriesResult ? categoriesResult.error : "カテゴリを取得できませんでした。");
        }

        if (active) {
          setPosts(postsResult as Post[]);
          setCategories(categoriesResult as Category[]);
          setFetchError(null);
        }
      } catch (cause) {
        if (active) setFetchError(cause instanceof Error ? cause.message : "データを取得できませんでした。");
      }
    };

    void fetchPageData();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void fetchPageData();
    };
    window.addEventListener("focus", refreshWhenVisible);
    window.addEventListener("pageshow", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshWhenVisible);
      window.removeEventListener("pageshow", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  const deletePost = async (post: Post) => {
    if (!window.confirm(`「${post.title}」を削除します。よろしいですか？`)) return;
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE", cache: "no-store" });
      const result = (await response.json()) as ApiError;
      if (!response.ok) throw new Error(result.error ?? `削除に失敗しました (${response.status})`);
      setPosts((current) => current?.filter((item) => item.id !== post.id) ?? []);
    } catch (cause) {
      setFetchError(cause instanceof Error ? cause.message : "投稿を削除できませんでした。");
    }
  };

  const visiblePosts = useMemo(() => {
    const normalizedQuery = titleQuery.trim().toLocaleLowerCase("ja-JP");
    const filtered = (posts ?? []).filter((post) => {
      const matchesTitle = post.title.toLocaleLowerCase("ja-JP").includes(normalizedQuery);
      const matchesCategory =
        selectedCategoryId === "all" ||
        post.categories.some((category) => category.id === selectedCategoryId);
      return matchesTitle && matchesCategory;
    });

    return filtered.sort((a, b) => {
      if (sortOrder === "title-asc") return a.title.localeCompare(b.title, "ja");
      if (sortOrder === "title-desc") return b.title.localeCompare(a.title, "ja");
      const dateDifference = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? -dateDifference : dateDifference;
    });
  }, [posts, selectedCategoryId, sortOrder, titleQuery]);

  if (fetchError) {
    return <p className="rounded-md bg-red-50 p-4 text-red-700" role="alert">{fetchError}</p>;
  }

  if (!posts) {
    return (
      <p className="text-gray-500" role="status">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        投稿記事を読み込み中...
      </p>
    );
  }

  return (
    <main className="pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">投稿一覧</h1>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 font-bold text-white transition-colors hover:bg-indigo-700"
        >
          <FontAwesomeIcon icon={faPlus} />
          新規作成
        </Link>
      </div>

      <section
        aria-label="投稿の検索、カテゴリ絞り込み、並べ替え"
        className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
      >
        <h2 className="mb-3 font-bold">記事を探す</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1">
            <label htmlFor="category-filter" className="block text-sm font-semibold">カテゴリ</label>
            <select
              id="category-filter"
              value={selectedCategoryId}
              onChange={(event) => setSelectedCategoryId(event.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
            >
              <option value="all">すべてのカテゴリ</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="title-search" className="block text-sm font-semibold">タイトル検索</label>
            <input
              id="title-search"
              type="search"
              value={titleQuery}
              onChange={(event) => setTitleQuery(event.target.value)}
              placeholder="タイトルを入力"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="sort-order" className="block text-sm font-semibold">並べ替え</label>
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
            >
              <option value="newest">新しい順</option>
              <option value="oldest">古い順</option>
              <option value="title-asc">タイトル順（あ→ん）</option>
              <option value="title-desc">タイトル順（ん→あ）</option>
            </select>
          </div>
        </div>
      </section>

      <div className="mb-3 text-sm text-slate-600" aria-live="polite">
        {visiblePosts.length} 件の記事
      </div>
      {visiblePosts.length ? (
        <div className="space-y-3">
          {visiblePosts.map((post) => <PostSummary key={post.id} post={post} isAdmin={!!session} onDelete={deletePost} />)}
        </div>
      ) : (
        <p className="rounded-md bg-slate-50 p-4 text-slate-600">
          条件に一致する投稿はありません。
        </p>
      )}
    </main>
  );
};

export default Page;
