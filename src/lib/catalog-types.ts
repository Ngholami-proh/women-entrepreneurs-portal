export type CatalogTemplate = "classic" | "gallery" | "editorial";
export type CatalogInfo = {
  id: number; title: string; slug: string; description: string; coverTitle: string; coverSubtitle: string;
  coverImage: string; backTitle: string; backDescription: string; backImage: string; template: string; isActive: boolean;
};
export type CatalogArtist = {
  id: number; firstName: string; lastName: string; slug: string; businessName: string; categoryName: string;
  regionName: string; avatarUrl: string; phone: string; workPhone: string; instagram: string;
  description: string; shortDescription: string; images: { imageUrl: string; caption: string }[];
};
export type CatalogPageData = {
  id: string; kind: "cover" | "artist" | "back" | "blank"; pageNumber: number; artist?: CatalogArtist;
  artistPageId?: number; part?: number; parts?: number; template: string; featured?: boolean;
};
export type CatalogDocument = { catalog: CatalogInfo; pages: CatalogPageData[]; artists: CatalogArtist[] };
export const templateNames: Record<string,string> = { classic: "کلاسیک چاپی", gallery: "گالری تصاویر", editorial: "سرمقاله هنری" };
export const fa = (n: number) => n.toLocaleString("fa-IR");
export function normalizePersian(s: string) { return s.replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/\u200c/g," ").trim().toLowerCase(); }
