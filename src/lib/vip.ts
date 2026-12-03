export type VipStatus = { is_vip?: boolean; vip_until?: string | null };

/** VIP status is independent of the selected profile theme. */
export function hasActiveVip(candidate: VipStatus, now = Date.now()): boolean {
  return candidate.is_vip === true && !!candidate.vip_until && new Date(candidate.vip_until).getTime() > now;
}
