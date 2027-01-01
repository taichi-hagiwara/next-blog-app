import Link from "next/link";
import type { Post } from "@/app/_types/Post";

type Props = {
  post: Post;
  isAdmin?: boolean;
  onDelete?: (post: Post) => Promise<void>;
};

const PostSummary: React.FC<Props> = ({ post, isAdmin = false, onDelete }) => {
  const excerpt = post.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/posts/${post.id}`} className="block">
        {post.coverImageURL && (
          // The API provides a URL without dimensions, so render it responsively.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImageURL}
            alt=""
            className="h-48 w-full object-cover"
            loading="lazy"
          />
        )}
        <div className="space-y-2 p-4">
          <h2 className="text-lg font-bold text-slate-900">{post.title || "（タイトルなし）"}</h2>
          {excerpt && <p className="line-clamp-3 text-sm text-slate-600">{excerpt}</p>}
          {post.categories.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="カテゴリ">
              {post.categories.map((category) => (
                <li key={category.id} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-800">
                  {category.name}
                </li>
              ))}
            </ul>
          )}
          <time dateTime={post.createdAt} className="block text-xs text-slate-500">
            {new Date(post.createdAt).toLocaleDateString("ja-JP")}
          </time>
        </div>
      </Link>
      {isAdmin && (
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-4 py-3">
          <Link
            href={`/admin/posts/${post.id}`}
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700"
          >
            編集
          </Link>
          <button
            type="button"
            onClick={() => onDelete?.(post)}
            className="rounded-md bg-red-600 px-3 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            削除
          </button>
        </div>
      )}
    </article>
  );
};

export default PostSummary;
