/**
 * Local, unbranded photography overrides for existing catalog packages.
 *
 * The production package records still reference legacy external image URLs.
 * These overrides apply only while a package still has its known legacy URL,
 * so a later Manager/Admin image update in MongoDB takes effect automatically.
 * Keep this map in sync when the database package image references are updated.
 */
type PackageImageOverride = {
  readonly legacyImage: string;
  readonly localImage: string;
};

const LEGACY_PEXELS_840216 =
  "https://images.pexels.com/photos/840216/pexels-photo-840216.jpeg?auto=compress&cs=tinysrgb&w=1260";
const LEGACY_PEXELS_36565532 =
  "https://images.pexels.com/photos/36565532/pexels-photo-36565532.jpeg?auto=compress&cs=tinysrgb&w=1260";
const LEGACY_PEXELS_7701619 =
  "https://images.pexels.com/photos/7701619/pexels-photo-7701619.jpeg?auto=compress&cs=tinysrgb&w=1260";
const LEGACY_PEXELS_36541740 =
  "https://images.pexels.com/photos/36541740/pexels-photo-36541740.jpeg?auto=compress&cs=tinysrgb&w=1260";
const LEGACY_WIKIMEDIA_ROHU =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Rohu_fish_curry.jpg";
const LEGACY_WIKIMEDIA_KACCHI_KEBAB =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Kacchi_Biryani_with_Jali_Kabab.jpg";
const LEGACY_WIKIMEDIA_KACCHI_BORHANI =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Kacchi_Biryani_and_Borhani.jpg";

export const PACKAGE_IMAGE_OVERRIDES: Readonly<
  Record<string, PackageImageOverride>
> = {
  "6b32e1d882528c513604ea23": {
    legacyImage: LEGACY_PEXELS_840216,
    localImage: "/images/spring-roll-biryani-social-buffet.webp",
  },
  "6b32e1d882528c513604ea22": {
    legacyImage: LEGACY_PEXELS_36565532,
    localImage: "/images/morog-polao-family-platter.webp",
  },
  "6b32e1d882528c513604ea21": {
    legacyImage: LEGACY_WIKIMEDIA_ROHU,
    localImage: "/images/rohu-fish-rice-platter.webp",
  },
  "6b32e1d882528c513604ea20": {
    legacyImage: LEGACY_PEXELS_7701619,
    localImage: "/images/executive-office-lunch.webp",
  },
  "6b32e1d882528c513604ea1f": {
    legacyImage: LEGACY_WIKIMEDIA_KACCHI_KEBAB,
    localImage: "/images/kacchi-jali-kebab-platter.webp",
  },
  "6b32e1d882528c513604ea1e": {
    legacyImage: LEGACY_PEXELS_36565532,
    localImage: "/images/kids-birthday-mini-feast.webp",
  },
  "6b32e1d882528c513604ea1d": {
    legacyImage: LEGACY_PEXELS_7701619,
    localImage: "/images/social-event-buffet.webp",
  },
  "6b32e1d882528c513604ea1c": {
    legacyImage: LEGACY_WIKIMEDIA_ROHU,
    localImage: "/images/traditional-bengali-feast.webp",
  },
  "6b32e1d882528c513604ea1b": {
    legacyImage: LEGACY_PEXELS_36565532,
    localImage: "/images/family-dawat-package.webp",
  },
  "6b32e1d882528c513604ea1a": {
    legacyImage: LEGACY_PEXELS_7701619,
    localImage: "/images/corporate-lunch-buffet.webp",
  },
  "6b32e1d882528c513604ea19": {
    legacyImage: LEGACY_WIKIMEDIA_KACCHI_BORHANI,
    localImage: "/images/wedding-kacchi-roast-package.webp",
  },
  "6b32e1d882528c513604ea18": {
    legacyImage: LEGACY_PEXELS_36541740,
    localImage: "/images/birthday-celebration-feast.webp",
  },
};

export function resolvePackageImage(
  packageId: string,
  imageUrl: string | null | undefined,
): string | null {
  if (!imageUrl) return null;
  const override = PACKAGE_IMAGE_OVERRIDES[packageId];
  return override?.legacyImage === imageUrl ? override.localImage : imageUrl;
}

export function resolvePackageImages(
  packageId: string,
  images: readonly string[],
): readonly string[] {
  return images.map((imageUrl) => resolvePackageImage(packageId, imageUrl) ?? imageUrl);
}
