import { getArticles, articleAuthors } from "@/lib/articles";
import { ArticleCard } from "@/components/community/article-card";
export const dynamic = "force-dynamic";
export const metadata = { title: "Maqolalar" };
export default async function Articles() {
  const articles = await getArticles(),
    authors = await articleAuthors(articles.map((a) => a.author_id));
  return (
    <div className="yw-container py-10">
      <h1 className="mb-7 text-3xl font-bold text-ink">Maqolalar</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard
            key={a.id}
            article={a}
            author={authors.find((c) => c.id === a.author_id)}
          />
        ))}
      </div>
      {!articles.length ? <p>Hozircha nashr etilgan maqola yoʻq.</p> : null}
    </div>
  );
}
