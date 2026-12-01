import { prisma } from "@/lib/prisma";
import {
  DEFAULT_THEMES,
  DEFAULT_SECTION_ORDER,
  parseTheme,
  type SiteTheme,
} from "@/lib/theme-config";
import {
  HERO_IMAGES,
  GALLERY_IMAGES,
  RESTAURANT_IMAGES,
  ROOMS,
  RECEPTION_HALLS,
  RESTAURANT_MENU,
  SERVICES,
  EVENTS,
  PAYMENT_METHODS,
  DEFAULT_CONTENT,
} from "@/data/content";

export type SiteRoom = {
  id: number;
  name: string;
  type: string;
  price: number;
  description: string;
  image: string;
  amenities: string[];
};

export type SiteHall = {
  id: number;
  name: string;
  capacity: number;
  price: number;
  description: string;
  image: string;
  images: string[];
  video?: string;
  features: string[];
};

export type SiteMenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  icon?: string;
  featured: boolean;
  order: number;
};

export type SiteEvent = {
  id: string;
  title: string;
  description: string;
  date?: string;
  image?: string;
  link?: string;
  isVideo: boolean;
  type: string;
  photos: string[];
  featured: boolean;
};

export type SiteImage = {
  id: string;
  url: string;
  category: string;
  alt?: string;
  order: number;
};

export type SiteVideo = {
  id: string;
  title: string;
  url: string;
  category: string;
  thumbnail?: string;
  order: number;
};

export type SiteService = {
  id: number;
  icon: string;
  title: string;
  description: string;
  order: number;
};

export type SitePaymentMethod = {
  id: string;
  name: string;
  provider?: string;
  icon: string;
  colorFrom: string;
  colorTo: string;
  available: boolean;
  description: string;
};

export type SiteData = {
  content: Record<string, string>;
  rooms: SiteRoom[];
  halls: SiteHall[];
  menuItems: SiteMenuItem[];
  events: SiteEvent[];
  images: SiteImage[];
  videos: SiteVideo[];
  services: SiteService[];
  paymentMethods: SitePaymentMethod[];
  theme: SiteTheme;
  heroImages: string[];
  galleryImages: string[];
  restaurantImages: string[];
};

function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return value.split(",").map((s) => s.trim()).filter(Boolean);
  }
}

export async function getSiteData(): Promise<SiteData> {
  const empty = {
    contentRows: [] as { key: string; value: string }[],
    rooms: [] as Awaited<ReturnType<typeof prisma.room.findMany>>,
    halls: [] as Awaited<ReturnType<typeof prisma.hall.findMany>>,
    menuItems: [] as Awaited<ReturnType<typeof prisma.menuItem.findMany>>,
    events: [] as Awaited<ReturnType<typeof prisma.event.findMany>>,
    images: [] as Awaited<ReturnType<typeof prisma.image.findMany>>,
    videos: [] as Awaited<ReturnType<typeof prisma.video.findMany>>,
    services: [] as Awaited<ReturnType<typeof prisma.service.findMany>>,
    paymentMethods: [] as Awaited<ReturnType<typeof prisma.paymentMethod.findMany>>,
    themes: [] as Awaited<ReturnType<typeof prisma.theme.findMany>>,
  };

  let data = empty;
  try {
    data = {
      contentRows: await prisma.content.findMany(),
      rooms: await prisma.room.findMany({ orderBy: { order: "asc" } }),
      halls: await prisma.hall.findMany({ orderBy: { order: "asc" } }),
      menuItems: await prisma.menuItem.findMany({ orderBy: { order: "asc" } }),
      events: await prisma.event.findMany({ orderBy: { order: "asc" } }),
      images: await prisma.image.findMany({ orderBy: { order: "asc" } }),
      videos: await prisma.video.findMany({ orderBy: { order: "asc" } }),
      services: await prisma.service.findMany({ orderBy: { order: "asc" } }),
      paymentMethods: await prisma.paymentMethod.findMany({ orderBy: { order: "asc" } }),
      themes: await prisma.theme.findMany({ orderBy: { createdAt: "asc" } }),
    };
  } catch (err) {
    console.error("[site-data] base de données injoignable, contenus de secours utilisés:", err);
  }

  const {
    contentRows,
    rooms,
    halls,
    menuItems,
    events,
    images,
    videos,
    services,
    paymentMethods,
    themes,
  } = data;

  const content: Record<string, string> = { ...DEFAULT_CONTENT };
  for (const row of contentRows) {
    content[row.key] = row.value;
  }

  const activeThemeRaw = themes.find((t) => t.active) || themes[0];
  const theme = activeThemeRaw
    ? parseTheme(activeThemeRaw as unknown as Record<string, unknown>)
    : parseTheme({ ...DEFAULT_THEMES[0], id: "default", active: true });

  const heroImages =
    images.filter((i) => i.category === "hero").map((i) => i.url).length > 0
      ? images.filter((i) => i.category === "hero").map((i) => i.url)
      : HERO_IMAGES;

  const galleryImages =
    images.filter((i) => i.category === "gallery").map((i) => i.url).length > 0
      ? images.filter((i) => i.category === "gallery").map((i) => i.url)
      : GALLERY_IMAGES;

  const restaurantImages =
    images.filter((i) => i.category === "restaurant").map((i) => i.url).length > 0
      ? images.filter((i) => i.category === "restaurant").map((i) => i.url)
      : RESTAURANT_IMAGES;

  // Contenus de secours si la base est vide (affichage garanti du site)
  const fallbackRooms: SiteRoom[] = ROOMS.map((r, i) => ({
    id: r.id ?? i + 1,
    name: r.name,
    type: i === 0 ? "standard" : i === 1 ? "deluxe" : "vip",
    price: r.price,
    description: r.description ?? "",
    image: r.image ?? "",
    amenities: r.amenities ?? [],
  }));

  const fallbackHalls: SiteHall[] = RECEPTION_HALLS.map((h, i) => ({
    id: h.id ?? i + 1,
    name: h.name,
    capacity: h.capacity,
    price: 0,
    description: h.description ?? "",
    image: h.images?.[0] ?? "",
    images: h.images ?? [],
    video: h.video || undefined,
    features: h.features ?? [],
  }));

  const catMap: Record<string, string> = {
    "Plats Principaux": "main",
    Accompagnements: "side",
    Entrées: "starter",
  };
  const fallbackMenu: SiteMenuItem[] = RESTAURANT_MENU.map((m, i) => ({
    id: String(m.id ?? i + 1),
    name: m.name,
    description: m.description ?? "",
    price: m.price,
    category: catMap[m.category] || "main",
    image: m.image || undefined,
    icon: m.icon || undefined,
    featured: false,
    order: i,
  }));

  const fallbackEvents: SiteEvent[] = EVENTS.map((ev, i) => {
    const d = ev.date ? new Date(ev.date) : null;
    return {
      id: String(ev.id ?? i + 1),
      title: ev.title,
      description: ev.description ?? "",
      date:
        d && !Number.isNaN(d.getTime())
          ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
          : undefined,
      image: ev.image || undefined,
      link: ev.link || undefined,
      isVideo: ev.isVideo || false,
      type: ev.type || "past",
      photos: ev.photos ?? [],
      featured: false,
    };
  });

  const fallbackServices: SiteService[] = SERVICES.map((s, i) => ({
    id: s.id ?? i + 1,
    icon: s.icon,
    title: s.title,
    description: s.description,
    order: i,
  }));

  const fallbackPayments: SitePaymentMethod[] = PAYMENT_METHODS.map((p) => ({
    id: p.id,
    name: p.name,
    provider: p.provider || undefined,
    icon: p.icon,
    colorFrom: p.colors.from,
    colorTo: p.colors.to,
    available: p.available,
    description: p.description,
  }));

  return {
    content,
    rooms: rooms.length
      ? rooms.map((r) => ({
          id: r.id,
          name: r.name,
          type: r.type,
          price: r.price,
          description: r.description || "",
          image: r.image || "",
          amenities: r.amenities ? r.amenities.split(",").map((a) => a.trim()) : [],
        }))
      : fallbackRooms,
    halls: halls.length
      ? halls.map((h) => ({
          id: h.id,
          name: h.name,
          capacity: h.capacity,
          price: h.price,
          description: h.description || "",
          image: h.image || "",
          images: parseJsonArray(h.images).length > 0 ? parseJsonArray(h.images) : h.image ? [h.image] : [],
          video: h.video || undefined,
          features: h.features ? h.features.split(",").map((f) => f.trim()) : [],
        }))
      : fallbackHalls,
    menuItems: menuItems.length
      ? menuItems.map((m) => ({
          id: m.id,
          name: m.name,
          description: m.description || "",
          price: m.price,
          category: m.category,
          image: m.image || undefined,
          icon: m.icon || undefined,
          featured: m.featured,
          order: m.order,
        }))
      : fallbackMenu,
    events: events.length
      ? events.map((e) => ({
          id: e.id,
          title: e.title,
          description: e.description || "",
          date: e.date
            ? new Date(e.date).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : undefined,
          image: e.image || undefined,
          link: e.link || undefined,
          isVideo: e.isVideo,
          type: e.type,
          photos: parseJsonArray(e.photos),
          featured: e.featured,
        }))
      : fallbackEvents,
    images: images.map((i) => ({
      id: i.id,
      url: i.url,
      category: i.category,
      alt: i.alt || undefined,
      order: i.order,
    })),
    videos: videos.map((v) => ({
      id: v.id,
      title: v.title,
      url: v.url,
      category: v.category,
      thumbnail: v.thumbnail || undefined,
      order: v.order,
    })),
    services: services.length
      ? services.map((s) => ({
          id: s.id,
          icon: s.icon,
          title: s.title,
          description: s.description,
          order: s.order,
        }))
      : fallbackServices,
    paymentMethods: paymentMethods.length
      ? paymentMethods.map((p) => ({
          id: p.id,
          name: p.name,
          provider: p.provider || undefined,
          icon: p.icon,
          colorFrom: p.colorFrom,
          colorTo: p.colorTo,
          available: p.available,
          description: p.description,
        }))
      : fallbackPayments,
    theme,
    heroImages,
    galleryImages,
    restaurantImages,
  };
}

export function getContentValue(content: Record<string, string>, key: string, fallback = ""): string {
  return content[key] ?? fallback;
}

export { DEFAULT_SECTION_ORDER };
