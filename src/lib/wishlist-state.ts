import type { WishlistItemDto } from "@/lib/domain-types";

export function isWishlistPackageSaved(
  items: readonly WishlistItemDto[],
  packageId: string,
): boolean {
  return items.some((item) => item.packageId === packageId);
}
