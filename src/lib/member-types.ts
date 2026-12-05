export type Article = {
  author_name?: string;
  author_portrait_url?: string | null;
  author_slug?: string | null;
  id: number;
  author_id: string;
  title: string;
  summary: string;
  body: string;
  image_url: string | null;
  status: string;
  rejection_reason: string | null;
  view_count: number;
  published_at: string | null;
  created_at: string;
  like_count?: number;
};
export type MemberDashboard = {
  profile: {
    id: string;
    full_name: string;
    slug: string;
    portrait_url: string | null;
    post_image_url: string | null;
    view_count: number;
    is_vip: boolean;
    vip_until: string | null;
    vip_started_at: string | null;
    last_self_edit_at: string | null;
  };
  account: { login: string; started_at: string; expires_at: string };
  articles: Article[];
  notifications: {
    id: number;
    title: string;
    href: string | null;
    read_at: string | null;
    created_at: string;
  }[];
  favorites: {
    profiles: { id: string; slug: string; full_name: string }[];
    articles: { id: number; title: string }[];
  };
  certificates: { code: string; type: string; is_revoked: boolean }[];
  contact: string | null;
  stats: { likes: number; rank: number; articles: number };
};
