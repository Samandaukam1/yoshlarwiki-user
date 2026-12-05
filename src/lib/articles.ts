import { supabase } from "./supabase/server";
import type { Article } from "./member-types";
export async function getArticles(authorId?: string) {
  let query = supabase
    .from("articles")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(100);
  if (authorId) query = query.eq("author_id", authorId);
  const { data, error } = await query;
  if (error) return [];
  const rows = data as Article[];
  if (!rows.length) return rows;
  const { data: counts, error: countsError } = await supabase.rpc(
    "article_like_counts",
    { p_ids: rows.map((a) => a.id) },
  );
  if (countsError || !counts) return rows;
  return rows.map((a) => ({
    ...a,
    like_count: Number(
      (counts as Record<string, number> | null)?.[String(a.id)] ?? 0,
    ),
  }));
}
export async function getArticle(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  return error ? null : (data as Article | null);
}
export async function articleAuthors(ids: string[]) {
  if (!ids.length) return [];
  const { data } = await supabase
    .from("candidates")
    .select("id,slug,full_name,portrait_url,is_vip,vip_until")
    .in("id", [...new Set(ids)])
    .eq("status", "published");
  return data ?? [];
}
