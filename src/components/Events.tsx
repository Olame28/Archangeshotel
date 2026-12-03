"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, History, ChevronLeft, ChevronRight, Play, X, Images, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";
import { useLanguage } from "@/context/LanguageContext";
import { youtubeVideoIdFromUrl } from "@/lib/youtube";

const EASE = [0.22, 1, 0.36, 1] as const;

type HotelEvent = {
  id: string;
  title: string;
  description?: string;
  date?: string;
  image?: string;
  link?: string;
  isVideo?: boolean;
  type?: string;
  photos?: string[];
  photoCount?: number;
};

function youtubeIdFromEvent(event: HotelEvent): string | null {
  if (event.link) {
    const id = youtubeVideoIdFromUrl(event.link);
    if (id) return id;
  }
  const thumb = typeof event.image === "string" ? event.image : "";
  const m = thumb.match(/\/vi\/([^/]+)\//);
  return m && /^[\w-]{11}$/.test(m[1]) ? m[1] : null;
}

export function Events() {
  const { t } = useLanguage();
  const { events: siteEvents } = useSiteData();
  const EVENTS: HotelEvent[] = siteEvents.map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    date: e.date,
    image: e.image,
    link: e.link,
    isVideo: e.isVideo,
    type: e.type,
    photos: e.photos.length ? e.photos : e.image ? [e.image] : [],
  }));
  const [viewer, setViewer] = useState<HotelEvent | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const upcomingEvents = EVENTS.filter((e) => e.type === "upcoming");
  const pastEvents = EVENTS.filter((e) => e.type === "past");

  const openViewer = (event: HotelEvent) => {
    setPhotoIndex(0);
    setViewer(event);
  };

  const closeViewer = useCallback(() => {
    setViewer(null);
  }, []);

  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [viewer, closeViewer]);

  const viewerPhotos = viewer?.photos?.length ? viewer.photos : viewer ? [viewer.image] : [];
  const videoId = viewer ? youtubeIdFromEvent(viewer) : null;
  const isEmbedVideo = Boolean(viewer?.isVideo && videoId);

  const goPrevPhoto = () => {
    setPhotoIndex((i) => (i <= 0 ? viewerPhotos.length - 1 : i - 1));
  };
  const goNextPhoto = () => {
    setPhotoIndex((i) => (i >= viewerPhotos.length - 1 ? 0 : i + 1));
  };

  return (
    <section id="evenements" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-bg)] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-16 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow text-[var(--theme-primary)]">{t("events.kicker")}</span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,6vw,4.5rem)] font-light leading-[1.02] text-[var(--theme-text)]">
                {t("events.title")}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--theme-text)]/55">
              {t("events.subtitle")}
            </p>
          </div>
        </Reveal>

        {upcomingEvents.length > 0 && (
          <div className="mb-20">
            <div className="mb-10 flex items-center gap-4">
              <Calendar className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.5} />
              <h3 className="font-serif text-2xl italic text-[var(--theme-text)]">{t("events.upcoming")}</h3>
              <span className="h-px flex-1 bg-[var(--theme-text)]/10" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {upcomingEvents.map((event, idx) => (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: idx * 0.1, ease: EASE }}
                  className="group grid gap-0 overflow-hidden rounded-3xl border hairline bg-white/60 sm:grid-cols-[220px_1fr]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden sm:aspect-auto">
                    <Image
                      src={event.image || "/images/hotel/hotel-1.jpg"}
                      alt={event.title}
                      fill
                      className="object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                      sizes="220px"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-6 sm:p-8">
                    <span className="font-serif text-lg italic text-[var(--gold)]">{event.date}</span>
                    <h4 className="mt-2 font-serif text-2xl font-medium text-[var(--theme-text)]">{event.title}</h4>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--theme-text)]/60">{event.description}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        )}

        {pastEvents.length > 0 && (
          <div>
            <div className="mb-10 flex items-center gap-4">
              <History className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.5} />
              <h3 className="font-serif text-2xl italic text-[var(--theme-text)]">{t("events.past_section")}</h3>
              <span className="h-px flex-1 bg-[var(--theme-text)]/10" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pastEvents.map((event, idx) => {
                const hasVideo = Boolean(event.isVideo && youtubeIdFromEvent(event));
                const label = hasVideo ? t("events.open_video") : t("events.open_album");
                return (
                  <motion.button
                    key={event.id}
                    type="button"
                    onClick={() => openViewer(event)}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: (idx % 3) * 0.1, ease: EASE }}
                    className="group relative block w-full overflow-hidden rounded-3xl text-left"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={event.image || "/images/hotel/hotel-1.jpg"}
                        alt={event.title}
                        fill
                        className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                      {hasVideo && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          </span>
                        </span>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--navy)]">
                            {event.date}
                          </span>
                          <span className="rounded-full border border-white/25 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm">
                            {hasVideo ? t("events.badge_video") : t("events.badge_album")}
                          </span>
                        </div>
                        <h4 className="font-serif text-xl font-medium leading-snug text-white">{event.title}</h4>
                        <div className="mt-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          {hasVideo ? <Play className="h-3 w-3" /> : <Images className="h-3 w-3" />}
                          {label}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {EVENTS.length === 0 && (
          <p className="py-16 text-center font-serif text-2xl italic text-[var(--theme-text)]/50">
            {t("events.empty") !== "events.empty" ? t("events.empty") : "Nos prochains événements seront annoncés ici."}
          </p>
        )}
      </div>

      {/* ── Visionneuse ── */}
      <AnimatePresence>
        {viewer && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-viewer-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6"
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              aria-label={t("events.close")}
              onClick={closeViewer}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="relative flex max-h-[min(92vh,900px)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[var(--theme-secondary)] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
                <div className="min-w-0">
                  <p className="font-serif text-base italic text-[var(--gold-light)]">{viewer.date}</p>
                  <h2 id="event-viewer-title" className="mt-1 font-serif text-xl text-white sm:text-2xl">
                    {viewer.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeViewer}
                  className="shrink-0 rounded-full border border-white/15 p-2 text-white transition hover:bg-white/10"
                  aria-label={t("events.close")}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {isEmbedVideo && videoId ? (
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      title={viewer.title}
                      src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="relative aspect-[16/10] w-full bg-black sm:aspect-[16/9]">
                    <Image
                      src={viewerPhotos[photoIndex] ?? viewer.image ?? "/images/hotel/hotel-1.jpg"}
                      alt={viewer.title}
                      fill
                      className="object-contain"
                      sizes="(max-width: 896px) 100vw, 896px"
                    />
                    {viewerPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={goPrevPhoto}
                          className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80"
                          aria-label={t("events.prev")}
                        >
                          <ChevronLeft className="h-6 w-6" />
                        </button>
                        <button
                          type="button"
                          onClick={goNextPhoto}
                          className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80"
                          aria-label={t("events.next")}
                        >
                          <ChevronRight className="h-6 w-6" />
                        </button>
                        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                          {viewerPhotos.map((_, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setPhotoIndex(i)}
                              className={`h-2 rounded-full transition-all ${i === photoIndex ? "w-6 bg-[var(--gold)]" : "w-2 bg-white/35"}`}
                              aria-label={`${i + 1}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="border-t border-white/10 px-5 py-5 sm:px-6">
                  <p className="text-sm leading-relaxed text-white/75">{viewer.description}</p>
                  {viewer.link && (
                    <p className="mt-4 text-xs text-white/40">{t("events.external_note")}</p>
                  )}
                  {viewer.link && (
                    <a
                      href={viewer.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)] transition hover:text-white"
                    >
                      {t("events.open_youtube_tab")}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
