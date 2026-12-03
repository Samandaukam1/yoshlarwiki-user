import type { VipStatus } from "./vip";
import { supabase } from "./supabase/server";
import type { Database } from "./supabase/database.types";

export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Region = Database["public"]["Tables"]["regions"]["Row"];

export type PublicStats = {
  candidates: number;
  categories: number;
  regions: number;
  achievements: number;
  approved_applications: number;
};

export type CandidateCard = VipStatus & {
  id: string;
  slug: string;
  full_name: string;
  title: string | null;
  portrait_url: string | null;
  portrait_alt: string | null;
  birth_place: string | null;
  specialization: string | null;
  direction: string | null;
  is_featured: boolean;
  view_count: number;
  region: { name: string; slug: string } | null;
  category: { name: string; slug: string; icon: string } | null;
};

export type SearchResult = {
  total: number;
  limit: number;
  offset: number;
  items: CandidateCard[];
};

export type CandidateProfile =
  Database["public"]["Tables"]["candidates"]["Row"] & {
    is_vip?: boolean;
    vip_until?: string | null;
    theme_color?: string | null;
    profile_bg_url?: string | null;
    region: Region | null;
    primary_category: Category | null;
    categories: Category[];
    social_links: Database["public"]["Tables"]["candidate_social_links"]["Row"][];
    education: Database["public"]["Tables"]["candidate_education"]["Row"][];
    experience: Database["public"]["Tables"]["candidate_experience"]["Row"][];
    achievements: Database["public"]["Tables"]["candidate_achievements"]["Row"][];
    projects: Database["public"]["Tables"]["candidate_projects"]["Row"][];
    media: Database["public"]["Tables"]["candidate_media"]["Row"][];
  };

const EMPTY_STATS: PublicStats = {
  candidates: 0,
  categories: 0,
  regions: 0,
  achievements: 0,
  approved_applications: 0,
};

export async function getStats(): Promise<PublicStats> {
  const { data, error } = await supabase.rpc("get_public_stats");
  if (error || !data) return EMPTY_STATS;
  return { ...EMPTY_STATS, ...(data as unknown as PublicStats) };
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  return data ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return data ?? null;
}

export async function getRegions(): Promise<Region[]> {
  const { data } = await supabase
    .from("regions")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  return data ?? [];
}

export type SearchParams = {
  query?: string | null;
  category?: string | null;
  region?: string | null;
  limit?: number;
  offset?: number;
  sort?: "recent" | "name" | "popular";
};

export async function searchCandidates(
  params: SearchParams = {},
): Promise<SearchResult> {
  const limit = params.limit ?? 12;
  const offset = params.offset ?? 0;

  const { data, error } = await supabase.rpc("search_candidates", {
    p_query: params.query || undefined,
    p_category: params.category || undefined,
    p_region: params.region || undefined,
    p_limit: limit,
    p_offset: offset,
    p_sort: params.sort ?? "recent",
  });

  if (error || !data) {
    return { total: 0, limit, offset, items: [] };
  }
  const result = data as unknown as SearchResult;
  return { ...result, items: await withVipStatus(result.items) };
}

/**
 * Bosh sahifa karuseli uchun: portreti bor, e'lon qilingan haqiqiy yoshlar.
 * (Ilgari bu yerda `hero_portraits` jadvalidagi sun'iy rasmlar ishlatilardi.)
 */
export async function getMarqueeCandidates(): Promise<CandidateCard[]> {
  const result = await searchCandidates({ limit: 48, sort: "recent" });
  return result.items.filter((item) => Boolean(item.portrait_url));
}

/**
 * Profilning ko'rishlar bo'yicha o'rni (1 — eng ko'p ko'rilgan).
 * Teng ko'rishlar bir xil o'rinni egallaydi (1, 2, 2, 4 …) — reyting
 * sahifasidagi raqamlash bilan bir xil.
 */
export async function getCandidateRank(viewCount: number): Promise<number | null> {
  const { count, error } = await supabase
    .from("candidates")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .gt("view_count", viewCount);
  if (error || count === null) return null;
  return count + 1;
}

export async function quickSearch(query: string) {
  const { data, error } = await supabase.rpc("quick_search", {
    p_query: query,
    p_limit: 6,
  });
  if (error || !data) {
    return { candidates: [], categories: [] };
  }
  const result = data as unknown as {
    candidates: {
      slug: string;
      full_name: string;
      title: string | null;
      portrait_url: string | null;
    }[];
    categories: { slug: string; name: string; icon: string }[];
  };
  return { ...result, candidates: await withVipStatus(result.candidates) };
}

/** RPC search results omit VIP columns; enrich in one public, RLS-filtered query. */
async function withVipStatus<T extends { slug: string }>(items: T[]): Promise<(T & VipStatus)[]> {
  if (!items.length) return [];
  const { data, error } = await supabase.from("candidates")
    .select("slug,is_vip,vip_until").in("slug", items.map(item => item.slug)).eq("status", "published");
  if (error) return items.map(item => ({ ...item, is_vip: false, vip_until: null }));
  const statuses = new Map((data as unknown as ({slug:string} & VipStatus)[]).map(row => [row.slug,row]));
  return items.map(item => ({ ...item, is_vip: statuses.get(item.slug)?.is_vip ?? false, vip_until: statuses.get(item.slug)?.vip_until ?? null }));
}

export async function getCandidateBySlug(
  slug: string,
): Promise<CandidateProfile | null> {
  const { data, error } = await supabase
    .from("candidates")
    .select(
      `*,
       region:regions(*),
       primary_category:categories!candidates_primary_category_id_fkey(*),
       candidate_categories(category:categories(*)),
       social_links:candidate_social_links(*),
       education:candidate_education(*),
       experience:candidate_experience(*),
       achievements:candidate_achievements(*),
       projects:candidate_projects(*),
       media:candidate_media(*)`,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;

  const row = data as Record<string, unknown>;
  const linked = (row.candidate_categories ?? []) as { category: Category }[];

  const bySortOrder = <T extends { sort_order: number }>(list: T[]) =>
    [...list].sort((a, b) => a.sort_order - b.sort_order);

  return {
    ...(row as unknown as CandidateProfile),
    categories: linked.map((entry) => entry.category).filter(Boolean),
    social_links: bySortOrder((row.social_links ?? []) as never[]),
    education: bySortOrder((row.education ?? []) as never[]),
    experience: bySortOrder((row.experience ?? []) as never[]),
    achievements: bySortOrder((row.achievements ?? []) as never[]),
    projects: bySortOrder((row.projects ?? []) as never[]),
    media: bySortOrder((row.media ?? []) as never[]),
  };
}

export async function getPublishedSlugs(): Promise<
  { slug: string; updated_at: string }[]
> {
  const { data } = await supabase
    .from("candidates")
    .select("slug, updated_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  return data ?? [];
}

export async function getPublicSetting<T = Record<string, unknown>>(
  key: string,
): Promise<T | null> {
  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  return (data?.value as T) ?? null;
}

/**
 * Har bir kategoriyadagi nashr etilgan profillar soni.
 * Qidiruv filtri bilan bir xil mantiq: nomzodning asosiy kategoriyasi
 * VA qo'shimcha bog'langan kategoriyalari hisobga olinadi (bir nomzod bir
 * kategoriyada bir marta sanaladi).
 */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const [{ data: primary }, { data: linked }] = await Promise.all([
    supabase
      .from("candidates")
      .select("id, primary_category:categories!candidates_primary_category_id_fkey(slug)")
      .eq("status", "published"),
    supabase
      .from("candidate_categories")
      .select("candidate_id, categories!inner(slug), candidates!inner(status)")
      .eq("candidates.status", "published"),
  ]);

  const members = new Map<string, Set<string>>();
  const add = (slug: string | undefined | null, candidateId: string) => {
    if (!slug) return;
    let set = members.get(slug);
    if (!set) members.set(slug, (set = new Set()));
    set.add(candidateId);
  };

  for (const row of (primary ?? []) as unknown as {
    id: string;
    primary_category: { slug: string } | null;
  }[]) {
    add(row.primary_category?.slug, row.id);
  }
  for (const row of (linked ?? []) as unknown as {
    candidate_id: string;
    categories: { slug: string } | null;
  }[]) {
    add(row.categories?.slug, row.candidate_id);
  }

  return Object.fromEntries([...members].map(([slug, set]) => [slug, set.size]));
}
