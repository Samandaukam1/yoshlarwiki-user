import { formatMemberDate } from "@/lib/format";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, articleAuthors } from "@/lib/articles";
import { RichText } from "@/components/community/rich-text";
import { LikeButton, ArticleView } from "@/components/community/like";
import { ShareArticle } from "@/components/community/share";
import { VipBadge } from "@/components/candidate/vip-badge";
import { hasActiveVip } from "@/lib/vip";
export const dynamic = "force-dynamic";
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if(!/^[1-9]\d{0,14}$/.test(id))notFound();
  const a = await getArticle(Number(id));
  if (!a) notFound();
  const author = (await articleAuthors([a.author_id]))[0] || (a.author_name ? {full_name:a.author_name,portrait_url:a.author_portrait_url||null,slug:a.author_slug||"",is_vip:false,vip_until:null} : null);
  return (
    <article className="yw-container max-w-4xl py-10">
      <ArticleView id={a.id} />
      <h1 className="text-3xl font-bold leading-tight text-ink sm:text-5xl">
        {a.title}
      </h1>
      <div className="my-5 flex flex-wrap items-center gap-3 text-sm">
        {author ? (
          <Link
            href={`/yoshlar/${author.slug}`}
            className="flex items-center gap-2"
          >
            {author.portrait_url ? (
              <img
                src={author.portrait_url}
                alt=""
                className="size-10 rounded-full object-cover"
              />
            ) : null}
            {author.full_name}
            {hasActiveVip(author) ? <VipBadge /> : null}
          </Link>
        ) : (
          <span>{a.author_name || "Muallif"}</span>
        )}
        <span>
          {formatMemberDate(a.published_at)} · {a.view_count} koʻrish
        </span>
      </div>
      {a.image_url ? (
        <img
          src={a.image_url}
          alt={a.title}
          className="mb-8 w-full rounded-[20px]"
        />
      ) : null}
      <RichText text={a.body} />
      <div className="mt-8 flex flex-wrap gap-3">
        <LikeButton target="article" id={a.id} />
        <ShareArticle />
      </div>
    </article>
  );
}

export async function generateMetadata({params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!/^[1-9]\d{0,14}$/.test(id))return {title:"Maqola topilmadi"};
 const article=await getArticle(Number(id));if(!article)return {title:"Maqola topilmadi"};
 return {title:article.title,description:article.summary,alternates:{canonical:`https://yoshlarwiki.uz/maqola/${id}`},openGraph:{title:article.title,description:article.summary,...(article.image_url?{images:[article.image_url]}:{})}};
}
