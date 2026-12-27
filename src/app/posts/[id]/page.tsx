"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import type { Post } from "@/app/_types/Post";

type ApiError = { error?: string };

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`, { cache: "no-store" });
        const result = (await response.json()) as Post | ApiError;
        if (!response.ok) {
          throw new Error("error" in result ? result.error : undefined);
        }
        setPost(result as Post);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "投稿記事を取得できませんでした。");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchPost();
  }, [id]);

  if (isLoading) {
    return (
      <div className="text-gray-500" role="status">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading...
      </div>
    );
  }

  if (error || !post) {
    return (
      <main>
        <p className="mb-4 text-red-700" role="alert">
          {error ?? "投稿記事が見つかりませんでした。"}
        </p>
        <Link href="/" className="text-indigo-700 underline">記事一覧へ戻る</Link>
      </main>
    );
  }

  return (
    <main className="pb-8">
      <Link href="/" className="mb-4 inline-block text-sm text-indigo-700 underline">
        ← 記事一覧へ戻る
      </Link>
      {post.coverImageURL && (
        // The API stores a URL without image dimensions; use a responsive image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.coverImageURL}
          alt=""
          className="mb-5 max-h-[28rem] w-full rounded-lg object-cover"
        />
      )}
      <h1 className="mb-2 text-3xl font-bold">{post.title || "（タイトルなし）"}</h1>
      <time dateTime={post.createdAt} className="mb-4 block text-sm text-slate-500">
        {new Date(post.createdAt).toLocaleDateString("ja-JP")}
      </time>
      {post.categories.length > 0 && (
        <ul className="mb-6 flex flex-wrap gap-2" aria-label="タグ">
          {post.categories.map((category) => (
            <li key={category.id} className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-800">
              {category.name}
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-3 whitespace-pre-wrap leading-7">
        {post.content.split(/<br\s*\/?\s*>/i).map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
    </main>
  );
};

export default Page;
