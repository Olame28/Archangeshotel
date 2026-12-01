import { PrismaClient } from "@prisma/client";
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
} from "../src/data/content";
import { DEFAULT_THEMES } from "../src/lib/theme-config";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed de la base de données...");

  // Contenu textuel
  if ((await prisma.content.count()) === 0) {
    await prisma.content.createMany({
      data: Object.entries(DEFAULT_CONTENT).map(([key, value]) => ({
        key,
        value,
        category: key.split(".")[0],
        label: key,
      })),
    });
    console.log("  ✓ Content");
  }

  // Chambres
  if ((await prisma.room.count()) === 0) {
    for (const [i, room] of ROOMS.entries()) {
      await prisma.room.create({
        data: {
          name: room.name,
          type: i === 0 ? "standard" : i === 1 ? "deluxe" : "vip",
          price: room.price,
          description: room.description,
          image: room.image,
          amenities: room.amenities.join(", "),
          order: i,
        },
      });
    }
    console.log("  ✓ Rooms");
  }

  // Salles
  if ((await prisma.hall.count()) === 0) {
    for (const [i, hall] of RECEPTION_HALLS.entries()) {
      await prisma.hall.create({
        data: {
          name: hall.name,
          capacity: hall.capacity,
          price: 0,
          description: hall.description,
          image: hall.images[0],
          images: JSON.stringify(hall.images),
          video: hall.video || null,
          features: hall.features.join(", "),
          order: i,
        },
      });
    }
    console.log("  ✓ Halls");
  }

  // Menu
  if ((await prisma.menuItem.count()) === 0) {
    const catMap: Record<string, string> = {
      "Plats Principaux": "main",
      Accompagnements: "side",
      Entrées: "starter",
    };
    for (const [i, item] of RESTAURANT_MENU.entries()) {
      await prisma.menuItem.create({
        data: {
          name: item.name,
          description: item.description,
          price: item.price,
          category: catMap[item.category] || "main",
          image: item.image,
          icon: item.icon,
          featured: false,
          order: i,
        },
      });
    }
    console.log("  ✓ Menu");
  }

  // Événements
  if ((await prisma.event.count()) === 0) {
    for (const [i, event] of EVENTS.entries()) {
      await prisma.event.create({
        data: {
          title: event.title,
          description: event.description,
          date: (() => {
            if (!event.date) return null;
            const d = new Date(event.date);
            return Number.isNaN(d.getTime()) ? null : d;
          })(),
          image: event.image,
          link: event.link || null,
          isVideo: event.isVideo || false,
          type: event.type || "past",
          photos: JSON.stringify(event.photos || []),
          featured: true,
          order: i,
        },
      });
    }
    console.log("  ✓ Events");
  }

  // Images
  if ((await prisma.image.count()) === 0) {
    const imageData: { filename: string; url: string; category: string; alt: string; order: number }[] = [];
    HERO_IMAGES.forEach((url, i) =>
      imageData.push({ filename: `hero-${i}`, url, category: "hero", alt: `Hero ${i + 1}`, order: i })
    );
    GALLERY_IMAGES.forEach((url, i) =>
      imageData.push({ filename: `gallery-${i}`, url, category: "gallery", alt: `Galerie ${i + 1}`, order: i })
    );
    RESTAURANT_IMAGES.forEach((url, i) =>
      imageData.push({ filename: `restaurant-${i}`, url, category: "restaurant", alt: `Restaurant ${i + 1}`, order: i })
    );
    imageData.push({ filename: "lake-kivu", url: "/images/lake-kivu.jpg", category: "lake", alt: "Lac Kivu", order: 0 });
    imageData.push({ filename: "excursion", url: "/images/canon-rapide.jpg", category: "excursion", alt: "Canon rapide", order: 0 });
    await prisma.image.createMany({ data: imageData });
    console.log("  ✓ Images");
  }

  // Services
  if ((await prisma.service.count()) === 0) {
    for (const [i, s] of SERVICES.entries()) {
      await prisma.service.create({
        data: { icon: s.icon, title: s.title, description: s.description, order: i },
      });
    }
    console.log("  ✓ Services");
  }

  // Moyens de paiement
  if ((await prisma.paymentMethod.count()) === 0) {
    await prisma.paymentMethod.createMany({
      data: PAYMENT_METHODS.map((p, i) => ({
        id: p.id,
        name: p.name,
        provider: p.provider || null,
        icon: p.icon,
        colorFrom: p.colors.from,
        colorTo: p.colors.to,
        available: p.available,
        description: p.description,
        order: i,
      })),
    });
    console.log("  ✓ Payment methods");
  }

  // Thèmes
  if ((await prisma.theme.count()) === 0) {
    for (const [i, t] of DEFAULT_THEMES.entries()) {
      await prisma.theme.create({
        data: {
          name: t.name,
          primaryColor: t.primaryColor,
          secondaryColor: t.secondaryColor,
          accentColor: t.accentColor,
          backgroundColor: t.backgroundColor,
          textColor: t.textColor,
          layoutVariant: t.layoutVariant,
          fontHeading: t.fontHeading,
          fontBody: t.fontBody,
          headerStyle: t.headerStyle,
          heroStyle: t.heroStyle,
          cardStyle: t.cardStyle,
          sectionSpacing: t.sectionSpacing,
          animationStyle: t.animationStyle,
          borderRadius: t.borderRadius,
          sectionOrder: JSON.stringify(t.sectionOrder),
          effects: JSON.stringify(t.effects),
          active: i === 0,
        },
      });
    }
    console.log("  ✓ Themes");
  }

  console.log("✅ Seed terminé.");
}

main()
  .catch((e) => {
    console.error("❌ Erreur seed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
