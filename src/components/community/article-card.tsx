import { formatMemberDate } from "@/lib/format";
import Link from "next/link";
import type { Article } from "@/lib/member-types";
export function ArticleCard({
  article,
  author,
}: {
  article: Article;
  author?: { full_name: string; portrait_url: string | null };
}) {
  author =
    author ||
    (article.author_name
      ? {
          full_name: article.author_name,
          portrait_url: article.author_portrait_url || null,
        }
      : undefined);
  return (
    <Link
      href={`/maqola/${article.id}`}
      className="yw-glass block overflow-hidden rounded-[20px]"
    >
      {article.image_url ? (
        <img
          src={article.image_url}
          alt=""
          className="aspect-video w-full object-cover"
        />
      ) : null}
      <div className="space-y-3 p-5">
        <h2 className="text-xl font-bold text-ink">{article.title}</h2>
        <p className="line-clamp-3 text-sm text-ink-2">{article.summary}</p>
        {author ? (
          <p className="flex items-center gap-2 text-sm">
            {author.portrait_url ? (
              <img
                src={author.portrait_url}
                alt=""
                className="size-7 rounded-full object-cover"
              />
            ) : null}
            {author.full_name}
          </p>
        ) : null}
        <p className="text-xs text-ink-3">
          {formatMemberDate(article.published_at)} · {article.view_count}{" "}
          koʻrish · {article.like_count ?? "—"} Like
        </p>
      </div>
    </Link>
  );
}
