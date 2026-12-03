"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BedDouble, UtensilsCrossed, Calendar, Image as ImageIcon,
  Palette, FileText, CheckCircle2, Plus, Edit2, Trash2, Video,
  Sparkles, RefreshCw, Eye, EyeOff, Save, X, Upload, CreditCard, Type,
  XCircle, Zap, Users, Globe, Search,
} from "lucide-react";
import { DashboardShell, type DashNavItem } from "@/components/dashboard/DashboardShell";

/* ─── Types ─── */
type ContentItem = { id: string; key: string; value: string; category: string; label?: string };
type Room = { id: number; name: string; type: string; price: number; description?: string; image?: string; amenities?: string; order?: number };
type Hall = { id: number; name: string; capacity: number; price: number; description?: string; image?: string; images?: string; video?: string; features?: string; order?: number };
type MenuItem = { id: string; name: string; description?: string; price: number; category: string; image?: string; icon?: string; featured: boolean; order: number };
type Event = { id: string; title: string; description?: string; date?: string; image?: string; link?: string; isVideo?: boolean; type?: string; featured: boolean; order: number };
type ImageItem = { id: string; filename: string; url: string; category: string; alt?: string; order: number };
type Theme = { id: string; name: string; primaryColor: string; secondaryColor: string; accentColor: string; backgroundColor: string; textColor: string; layoutVariant: string; heroStyle: string; headerStyle: string; cardStyle: string; fontHeading: string; fontBody: string; active: boolean };
type VideoItem = { id: string; title: string; url: string; category: string; thumbnail?: string; order: number };
type Service = { id: number; icon: string; title: string; description: string; order: number };
type PaymentMethodItem = { id: string; name: string; provider?: string; icon: string; colorFrom: string; colorTo: string; available: boolean; description: string; order: number };

type Tab = "overview" | "textes" | "medias" | "chambres" | "salles" | "restaurant" | "evenements" | "videos" | "services" | "paiements" | "themes";

const NAV: DashNavItem[] = [
  { id: "overview", icon: LayoutDashboard, label: "Vue d'ensemble", desc: "Statistiques" },
  { id: "textes", icon: Type, label: "Textes", desc: "Contenu du site" },
  { id: "medias", icon: ImageIcon, label: "Médias", desc: "Images" },
  { id: "chambres", icon: BedDouble, label: "Chambres", desc: "Hébergement" },
  { id: "salles", icon: Users, label: "Salles", desc: "Événements" },
  { id: "restaurant", icon: UtensilsCrossed, label: "Restaurant", desc: "Menu & plats" },
  { id: "evenements", icon: Calendar, label: "Événements", desc: "Agenda" },
  { id: "videos", icon: Video, label: "Vidéos", desc: "YouTube, Vimeo" },
  { id: "services", icon: Sparkles, label: "Services", desc: "Prestations" },
  { id: "paiements", icon: CreditCard, label: "Paiements", desc: "Moyens affichés" },
  { id: "themes", icon: Palette, label: "Thèmes", desc: "Design du site" },
];

const NAV_GROUPS = [
  { title: "Pilotage", ids: ["overview"] },
  { title: "Contenu", ids: ["textes", "medias"] },
  { title: "Établissement", ids: ["chambres", "salles", "restaurant", "services", "evenements", "videos"] },
  { title: "Système", ids: ["paiements", "themes"] },
];

const CONTENT_SECTIONS = [
  { id: "site", label: "Site & Contact" },
  { id: "hero", label: "Accueil / Hero" },
  { id: "rooms", label: "Chambres" },
  { id: "gallery", label: "Galerie" },
  { id: "restaurant", label: "Restaurant" },
  { id: "menu", label: "Menu" },
  { id: "photoshoot", label: "Prises de vues" },
  { id: "lake", label: "Lac Kivu" },
  { id: "excursion", label: "Excursion" },
  { id: "services", label: "Services" },
  { id: "footer", label: "Footer" },
  { id: "booking", label: "Réservation" },
];

const IMAGE_CATEGORIES = [
  { id: "all", label: "Toutes" },
  { id: "hero", label: "Carrousel accueil" },
  { id: "gallery", label: "Galerie" },
  { id: "restaurant", label: "Restaurant" },
  { id: "rooms", label: "Chambres" },
  { id: "halls", label: "Salles" },
  { id: "events", label: "Événements" },
  { id: "lake", label: "Lac Kivu" },
  { id: "excursion", label: "Excursion" },
  { id: "activities", label: "Activités" },
];

const ENDPOINT_MAP: Record<string, string> = {
  chambres: "rooms",
  salles: "halls",
  restaurant: "menu",
  evenements: "events",
  videos: "videos",
  services: "services",
  paiements: "payment-methods",
};

export default function GestionApp() {
  const [auth, setAuth] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [content, setContent] = useState<ContentItem[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>([]);

  const [contentFilter, setContentFilter] = useState("all");
  const [imageFilter, setImageFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ type: string; item?: Record<string, unknown> | null } | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});

  const notify = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const api = useCallback(async (path: string, opts?: RequestInit) => {
    const res = await fetch(`/api/gestion/${path}`, opts);
    if (res.status === 401) { setAuth(false); throw new Error("Session expirée"); }
    return res;
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [c, r, h, m, e, i, t, v, s, p] = await Promise.all([
        api("content"), api("rooms"), api("halls"), api("menu"),
        api("events"), api("images"), api("themes"), api("videos"), api("services"),
        api("payment-methods"),
      ]);
      if (c.ok) setContent((await c.json()).content || []);
      if (r.ok) setRooms((await r.json()).rooms || []);
      if (h.ok) setHalls((await h.json()).halls || []);
      if (m.ok) setMenuItems((await m.json()).menuItems || []);
      if (e.ok) setEvents((await e.json()).events || []);
      if (i.ok) setImages((await i.json()).images || []);
      if (t.ok) setThemes((await t.json()).themes || []);
      if (v.ok) setVideos((await v.json()).videos || []);
      if (s.ok) setServices((await s.json()).services || []);
      if (p.ok) setPaymentMethods((await p.json()).items || []);
    } catch {
      notify("error", "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetch("/api/gestion/login").then((r) => r.json()).then((d) => {
      setAuth(d.authenticated);
      if (d.authenticated) loadAll();
    });
  }, [loadAll]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/gestion/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) { setAuth(true); loadAll(); notify("success", "Connexion réussie"); }
    else notify("error", "Mot de passe incorrect");
    setLoading(false);
  };

  const logout = async () => {
    await fetch("/api/gestion/logout", { method: "POST" });
    setAuth(false);
  };

  const saveItem = async () => {
    if (!modal) return;
    setSaving(true);
    const ep = ENDPOINT_MAP[modal.type] || modal.type;
    const method = modal.item?.id || modal.item?.key ? "PATCH" : "POST";
    try {
      const res = await api(ep, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setModal(null); setForm({}); loadAll();
        notify("success", "Enregistré avec succès");
      } else notify("error", "Erreur lors de l'enregistrement");
    } catch { notify("error", "Erreur réseau"); }
    setSaving(false);
  };

  const deleteItem = async (endpoint: string, id: string | number, param = "id") => {
    if (!confirm("Supprimer cet élément ?")) return;
    const res = await api(`${endpoint}?${param}=${id}`, { method: "DELETE" });
    if (res.ok) { loadAll(); notify("success", "Supprimé"); }
    else notify("error", "Erreur suppression");
  };

  const activateTheme = async (id: string) => {
    const res = await api("themes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, activate: true, active: true }),
    });
    if (res.ok) { loadAll(); notify("success", "Thème activé — le site est mis à jour !"); }
  };

  const uploadImage = async (file: File, category: string) => {
    setSaving(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    fd.append("alt", file.name);
    fd.append("order", "0");
    const res = await api("images", { method: "POST", body: fd });
    if (res.ok) { loadAll(); notify("success", "Image uploadée"); }
    else notify("error", "Erreur upload");
    setSaving(false);
  };

  const saveContentInline = async (item: ContentItem, value: string) => {
    await api("content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, key: item.key, value, category: item.category }),
    });
    notify("success", "Texte mis à jour");
    loadAll();
  };

  const filteredContent = content.filter((item) => {
    const matchCat = contentFilter === "all" || item.category === contentFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || item.key.toLowerCase().includes(q) || item.value.toLowerCase().includes(q) || (item.label || "").toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const filteredImages = images.filter((img) => {
    const matchCat = imageFilter === "all" || img.category === imageFilter;
    const q = search.toLowerCase();
    return matchCat && (!q || img.url.toLowerCase().includes(q) || (img.alt || "").toLowerCase().includes(q));
  });

  /* ─── Login ─── */
  if (auth === null) return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)]">
      <RefreshCw className="h-8 w-8 animate-spin text-[var(--gold-light)]" />
    </div>
  );

  if (!auth) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--theme-secondary)] p-4">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[var(--gold)]/10 blur-[120px]" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold)] text-[var(--theme-secondary)]"><LayoutDashboard className="h-7 w-7" /></div>
            <h1 className="font-serif text-2xl text-white">Archanges CMS</h1>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-[var(--gold-light)]/70">Gestion du site</p>
          </div>
          <form onSubmit={login} className="space-y-4">
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" className="h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 pr-12 text-white placeholder:text-white/30 focus:border-[var(--gold)] focus:outline-none" />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-[var(--gold)] font-bold text-[var(--theme-secondary)] transition hover:brightness-110 disabled:opacity-50">
              {loading ? "Connexion…" : "Accéder au CMS"}
            </button>
          </form>
          <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-white/30">
            Espace réservé — Archanges Hôtel
          </p>
        </motion.div>
      </div>
    );
  }

  const activeNav = NAV.find((n) => n.id === tab)!;
  const crudTabs: Tab[] = ["chambres", "salles", "restaurant", "evenements", "videos", "services", "paiements"];
  const crudData =
    tab === "chambres" ? rooms :
    tab === "salles" ? halls :
    tab === "restaurant" ? menuItems :
    tab === "evenements" ? events :
    tab === "videos" ? videos :
    tab === "services" ? services :
    tab === "paiements" ? paymentMethods : [];

  /* ═══════════ DASHBOARD ═══════════ */
  return (
    <DashboardShell
      brand="Archanges"
      subtitle="CMS · Gestion du site"
      nav={NAV}
      groups={NAV_GROUPS}
      active={tab}
      onNavigate={(id) => setTab(id as Tab)}
      onLogout={logout}
      title={activeNav.label}
      description={activeNav.desc}
      actions={
        <button
          onClick={loadAll}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--theme-text)]/15 text-[var(--theme-text)]/60 transition hover:border-[var(--gold)]/50 hover:text-[var(--gold-muted)]"
          title="Actualiser"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      }
    >
      {/* ─── Vue d'ensemble ─── */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Textes", count: content.length, icon: FileText, color: "bg-[var(--gold)]/15 text-[var(--gold-muted)]" },
              { label: "Images", count: images.length, icon: ImageIcon, color: "bg-blue-500/15 text-blue-600" },
              { label: "Chambres", count: rooms.length, icon: BedDouble, color: "bg-emerald-500/15 text-emerald-600" },
              { label: "Salles", count: halls.length, icon: Users, color: "bg-purple-500/15 text-purple-600" },
              { label: "Plats du menu", count: menuItems.length, icon: UtensilsCrossed, color: "bg-orange-500/15 text-orange-600" },
              { label: "Événements", count: events.length, icon: Calendar, color: "bg-cyan-500/15 text-cyan-600" },
              { label: "Services", count: services.length, icon: Sparkles, color: "bg-pink-500/15 text-pink-600" },
              { label: "Moyens de paiement", count: paymentMethods.length, icon: CreditCard, color: "bg-[var(--gold)]/15 text-[var(--gold-muted)]" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-[var(--theme-text)]/10 bg-white p-5 shadow-sm">
                <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-4.5 w-4.5" /></div>
                <p className="font-serif text-2xl text-[var(--theme-text)]">{s.count}</p>
                <p className="text-xs text-[var(--theme-text)]/50">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-[var(--gold)]/30 bg-[var(--gold)]/10 p-6">
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-muted)]" />
            <div>
              <h3 className="font-serif text-lg text-[var(--theme-text)]">CMS connecté au site public</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--theme-text)]/60">
                Toutes vos modifications (textes, images, chambres, menu, thèmes) sont visibles
                immédiatement sur archangeshotel.com après enregistrement.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── Textes ─── */}
      {tab === "textes" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text)]/30" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un texte…" className="h-9 w-full rounded-xl border border-[var(--theme-text)]/15 bg-white pl-9 pr-3 text-sm focus:border-[var(--gold)] focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => setContentFilter("all")} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${contentFilter === "all" ? "bg-[var(--theme-secondary)] text-[var(--gold-light)]" : "border border-[var(--theme-text)]/15 bg-white text-[var(--theme-text)]/60"}`}>Tout</button>
              {CONTENT_SECTIONS.map((s) => (
                <button key={s.id} onClick={() => setContentFilter(s.id)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${contentFilter === s.id ? "bg-[var(--theme-secondary)] text-[var(--gold-light)]" : "border border-[var(--theme-text)]/15 bg-white text-[var(--theme-text)]/60"}`}>{s.label}</button>
              ))}
            </div>
            <button onClick={() => { setModal({ type: "textes" }); setForm({ key: "", value: "", category: contentFilter === "all" ? "site" : contentFilter, label: "" }); }} className="ml-auto flex items-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-2 text-sm font-bold text-[var(--theme-secondary)] transition hover:brightness-110">
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>

          <div className="space-y-3">
            {filteredContent.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[var(--theme-text)]/10 bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--gold)]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--gold-muted)]">{item.category}</span>
                    <code className="text-[11px] text-[var(--theme-text)]/40">{item.key}</code>
                    {item.label && <span className="text-[11px] text-[var(--theme-text)]/45">— {item.label}</span>}
                  </div>
                  <button onClick={() => deleteItem("content", item.id)} className="rounded-lg p-1.5 text-red-400 transition hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
                <textarea
                  defaultValue={item.value}
                  rows={item.value.length > 100 ? 3 : 1}
                  onBlur={(e) => { if (e.target.value !== item.value) saveContentInline(item, e.target.value); }}
                  className="w-full resize-none rounded-xl border border-[var(--theme-text)]/15 px-3 py-2 text-sm text-[var(--theme-text)] focus:border-[var(--gold)] focus:outline-none"
                />
              </div>
            ))}
            {filteredContent.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--theme-text)]/20 p-12 text-center text-sm text-[var(--theme-text)]/40">
                Aucun texte ne correspond à la recherche.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Médias ─── */}
      {tab === "medias" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text)]/30" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une image…" className="h-9 w-full rounded-xl border border-[var(--theme-text)]/15 bg-white pl-9 pr-3 text-sm focus:border-[var(--gold)] focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {IMAGE_CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => setImageFilter(c.id)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${imageFilter === c.id ? "bg-[var(--theme-secondary)] text-[var(--gold-light)]" : "border border-[var(--theme-text)]/15 bg-white text-[var(--theme-text)]/60"}`}>{c.label}</button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-[var(--theme-text)]/25 bg-white p-6 transition hover:border-[var(--gold)]/60">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--gold)]/15 text-[var(--gold-muted)]"><Upload className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[var(--theme-text)]">Uploader une image</p>
              <p className="text-xs text-[var(--theme-text)]/45">PNG, JPG, WebP — max 10 Mo · catégorie : {imageFilter === "all" ? "galerie" : IMAGE_CATEGORIES.find((c) => c.id === imageFilter)?.label}</p>
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f, imageFilter === "all" ? "gallery" : imageFilter); e.target.value = ""; }} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredImages.map((img) => (
              <div key={img.id} className="group overflow-hidden rounded-2xl border border-[var(--theme-text)]/10 bg-white shadow-sm">
                <div className="relative aspect-video bg-[var(--theme-text)]/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt || ""} className="h-full w-full object-cover" />
                  <button onClick={() => deleteItem("images", img.id)} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/90 text-white opacity-0 shadow-lg transition group-hover:opacity-100"><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold-muted)]">{img.category}</span>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--theme-text)]/45">{img.url}</p>
                </div>
              </div>
            ))}
          </div>
          {filteredImages.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--theme-text)]/20 p-12 text-center text-sm text-[var(--theme-text)]/40">Aucune image.</div>
          )}
        </div>
      )}

      {/* ─── Thèmes ─── */}
      {tab === "themes" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme) => (
            <div key={theme.id} className={`overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition ${theme.active ? "border-[var(--gold)] ring-2 ring-[var(--gold)]/30" : "border-[var(--theme-text)]/10"}`}>
              <div className="flex h-20">
                {[theme.primaryColor, theme.secondaryColor, theme.accentColor, theme.backgroundColor].map((c, i) => (
                  <div key={i} className="flex-1" style={{ backgroundColor: c }} />
                ))}
              </div>
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-serif text-lg text-[var(--theme-text)]">{theme.name}</h3>
                  {theme.active && <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700"><CheckCircle2 className="h-3 w-3" /> Actif</span>}
                </div>
                <p className="text-xs text-[var(--theme-text)]/50">Layout : <strong>{theme.layoutVariant}</strong> · Hero : <strong>{theme.heroStyle}</strong></p>
                <p className="mt-1 text-[11px] text-[var(--theme-text)]/40">{theme.fontHeading} / {theme.fontBody}</p>
                {!theme.active && (
                  <button onClick={() => activateTheme(theme.id)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--gold)] py-2.5 text-sm font-bold text-[var(--theme-secondary)] transition hover:brightness-110">
                    <Zap className="h-4 w-4" /> Activer ce thème
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Panneaux CRUD ─── */}
      {crudTabs.includes(tab) && (
        <CrudPanel
          data={crudData as Record<string, unknown>[]}
          onAdd={() => { setModal({ type: tab }); setForm({}); }}
          onEdit={(item) => { setModal({ type: tab, item }); setForm(item); }}
          onDelete={(id) => deleteItem(ENDPOINT_MAP[tab], id)}
        />
      )}

      {/* ─── Modal ─── */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setModal(null)}>
            <motion.div initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 12 }} className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-serif text-xl text-[var(--theme-text)]">{modal.item ? "Modifier" : "Ajouter"} — {NAV.find((n) => n.id === modal.type)?.label}</h2>
                <button onClick={() => setModal(null)} className="rounded-lg p-1.5 text-[var(--theme-text)]/40 transition hover:bg-[var(--theme-text)]/5 hover:text-[var(--theme-text)]"><X className="h-5 w-5" /></button>
              </div>
              <ItemForm type={modal.type} form={form} setForm={setForm} />
              <div className="mt-6 flex gap-3">
                <button onClick={saveItem} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--gold)] py-3 font-bold text-[var(--theme-secondary)] transition hover:brightness-110 disabled:opacity-50">
                  {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer
                </button>
                <button onClick={() => setModal(null)} className="flex-1 rounded-xl border border-[var(--theme-text)]/15 py-3 font-semibold text-[var(--theme-text)]/60 transition hover:bg-[var(--theme-text)]/5">Annuler</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Toast ─── */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-2xl ${toast.type === "success" ? "bg-emerald-600" : "bg-red-600"}`}>
            {toast.type === "success" ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}

/* ─── CRUD Panel ─── */
function CrudPanel({ data, onAdd, onEdit, onDelete }: {
  data: Record<string, unknown>[];
  onAdd: () => void;
  onEdit: (item: Record<string, unknown>) => void;
  onDelete: (id: string | number) => void;
}) {
  const getLabel = (item: Record<string, unknown>) =>
    String(item.name || item.title || item.key || `#${item.id}`);

  return (
    <div className="space-y-4">
      <button onClick={onAdd} className="flex items-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-2.5 text-sm font-bold text-[var(--theme-secondary)] transition hover:brightness-110">
        <Plus className="h-4 w-4" /> Ajouter
      </button>

      {data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--theme-text)]/20 p-12 text-center text-sm text-[var(--theme-text)]/40">
          Aucun élément — cliquez sur « Ajouter ».
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((item) => {
            const id = item.id as string | number;
            const label = getLabel(item);
            return (
              <div key={String(id)} className="group rounded-2xl border border-[var(--theme-text)]/10 bg-white p-4 shadow-sm">
                {typeof item.image === "string" && item.image ? (
                  <div className="mb-3 aspect-video overflow-hidden rounded-xl bg-[var(--theme-text)]/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                  </div>
                ) : typeof item.colorFrom === "string" ? (
                  <div className="mb-3 flex h-14 items-center overflow-hidden rounded-xl">
                    <div className="h-full flex-1" style={{ background: `linear-gradient(135deg, ${item.colorFrom}, ${item.colorTo})` }} />
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 truncate font-semibold text-[var(--theme-text)]">{label}</h3>
                  {item.available === false && (
                    <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[9px] font-bold uppercase text-red-600">Inactif</span>
                  )}
                </div>
                {item.provider != null && item.provider !== "" && (
                  <p className="text-xs text-[var(--theme-text)]/45">{String(item.provider)}</p>
                )}
                {item.price !== undefined && (
                  <p className="mt-1 font-serif text-lg text-[var(--gold-muted)]">{String(item.price)} $</p>
                )}
                {item.capacity !== undefined && (
                  <p className="mt-1 text-xs text-[var(--theme-text)]/45">{String(item.capacity)} places</p>
                )}
                {item.description != null && item.description !== "" && (
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--theme-text)]/50">{String(item.description)}</p>
                )}
                {typeof item.url === "string" && item.url && (
                  <p className="mt-1 truncate text-[11px] text-blue-500">{item.url}</p>
                )}

                <div className="mt-3 flex gap-2">
                  <button onClick={() => onEdit(item)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--theme-text)]/8 py-2 text-xs font-semibold text-[var(--theme-text)] transition hover:bg-[var(--gold)]/20">
                    <Edit2 className="h-3 w-3" /> Modifier
                  </button>
                  <button onClick={() => onDelete(id)} className="flex items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-red-500 transition hover:bg-red-100" title="Supprimer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Dynamic Form ─── */
function ItemForm({ type, form, setForm }: { type: string; form: Record<string, unknown>; setForm: (f: Record<string, unknown>) => void }) {
  const set = (k: string, v: unknown) => setForm({ ...form, [k]: v });
  const inp = "w-full rounded-xl border border-[var(--theme-text)]/15 bg-white px-3 py-2.5 text-sm text-[var(--theme-text)] focus:border-[var(--gold)] focus:outline-none";
  const lbl = "mb-1 block text-[11px] font-bold uppercase tracking-wider text-[var(--theme-text)]/50";

  if (type === "textes") return (
    <div className="space-y-3">
      <div><label className={lbl}>Clé (unique)</label><input className={inp} value={String(form.key || "")} onChange={(e) => set("key", e.target.value)} placeholder="hero.title" /></div>
      <div><label className={lbl}>Catégorie</label><input className={inp} value={String(form.category || "")} onChange={(e) => set("category", e.target.value)} /></div>
      <div><label className={lbl}>Label (description)</label><input className={inp} value={String(form.label || "")} onChange={(e) => set("label", e.target.value)} /></div>
      <div><label className={lbl}>Contenu</label><textarea className={inp} rows={4} value={String(form.value || "")} onChange={(e) => set("value", e.target.value)} /></div>
    </div>
  );

  if (type === "chambres") return (
    <div className="space-y-3">
      <div><label className={lbl}>Nom</label><input className={inp} value={String(form.name || "")} onChange={(e) => set("name", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lbl}>Type</label><select className={inp} value={String(form.type || "")} onChange={(e) => set("type", e.target.value)}>
          <option value="standard">Standard</option><option value="deluxe">Deluxe</option><option value="vip">VIP</option>
        </select></div>
        <div><label className={lbl}>Prix ($/nuit)</label><input type="number" className={inp} value={String(form.price || "")} onChange={(e) => set("price", parseFloat(e.target.value))} /></div>
      </div>
      <div><label className={lbl}>Description</label><textarea className={inp} rows={3} value={String(form.description || "")} onChange={(e) => set("description", e.target.value)} /></div>
      <div><label className={lbl}>URL Image</label><input className={inp} value={String(form.image || "")} onChange={(e) => set("image", e.target.value)} placeholder="/uploads/... ou https://..." /></div>
      <div><label className={lbl}>Équipements (séparés par virgules)</label><input className={inp} value={String(form.amenities || "")} onChange={(e) => set("amenities", e.target.value)} /></div>
    </div>
  );

  if (type === "salles") return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lbl}>Nom</label><input className={inp} value={String(form.name || "")} onChange={(e) => set("name", e.target.value)} /></div>
        <div><label className={lbl}>Capacité</label><input type="number" className={inp} value={String(form.capacity || "")} onChange={(e) => set("capacity", parseInt(e.target.value))} /></div>
      </div>
      <div><label className={lbl}>Prix ($)</label><input type="number" className={inp} value={String(form.price || "")} onChange={(e) => set("price", parseFloat(e.target.value))} /></div>
      <div><label className={lbl}>Description</label><textarea className={inp} rows={2} value={String(form.description || "")} onChange={(e) => set("description", e.target.value)} /></div>
      <div><label className={lbl}>Image principale</label><input className={inp} value={String(form.image || "")} onChange={(e) => set("image", e.target.value)} /></div>
      <div><label className={lbl}>Images (URLs séparées par virgule)</label><input className={inp} value={String(form.images || "")} onChange={(e) => set("images", e.target.value)} /></div>
      <div><label className={lbl}>Vidéo (URL)</label><input className={inp} value={String(form.video || "")} onChange={(e) => set("video", e.target.value)} /></div>
      <div><label className={lbl}>Équipements (séparés par virgules)</label><input className={inp} value={String(form.features || "")} onChange={(e) => set("features", e.target.value)} /></div>
    </div>
  );

  if (type === "restaurant") return (
    <div className="space-y-3">
      <div><label className={lbl}>Nom du plat</label><input className={inp} value={String(form.name || "")} onChange={(e) => set("name", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lbl}>Catégorie</label><select className={inp} value={String(form.category || "")} onChange={(e) => set("category", e.target.value)}>
          <option value="starter">Entrée</option><option value="main">Plat</option><option value="dessert">Dessert</option><option value="drink">Boisson</option>
        </select></div>
        <div><label className={lbl}>Prix ($)</label><input type="number" className={inp} value={String(form.price || "")} onChange={(e) => set("price", parseFloat(e.target.value))} /></div>
      </div>
      <div><label className={lbl}>Description</label><textarea className={inp} rows={2} value={String(form.description || "")} onChange={(e) => set("description", e.target.value)} /></div>
      <div><label className={lbl}>Image URL</label><input className={inp} value={String(form.image || "")} onChange={(e) => set("image", e.target.value)} /></div>
    </div>
  );

  if (type === "evenements") return (
    <div className="space-y-3">
      <div><label className={lbl}>Titre</label><input className={inp} value={String(form.title || "")} onChange={(e) => set("title", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lbl}>Type</label><select className={inp} value={String(form.type || "past")} onChange={(e) => set("type", e.target.value)}>
          <option value="past">Passé</option><option value="upcoming">À venir</option>
        </select></div>
        <div><label className={lbl}>Date</label><input type="date" className={inp} value={form.date ? String(form.date).split("T")[0] : ""} onChange={(e) => set("date", e.target.value)} /></div>
      </div>
      <div><label className={lbl}>Description</label><textarea className={inp} rows={2} value={String(form.description || "")} onChange={(e) => set("description", e.target.value)} /></div>
      <div><label className={lbl}>Image URL</label><input className={inp} value={String(form.image || "")} onChange={(e) => set("image", e.target.value)} /></div>
      <div><label className={lbl}>Lien (YouTube…)</label><input className={inp} value={String(form.link || "")} onChange={(e) => set("link", e.target.value)} /></div>
      <label className="flex items-center gap-2 text-sm text-[var(--theme-text)]/70"><input type="checkbox" checked={Boolean(form.isVideo)} onChange={(e) => set("isVideo", e.target.checked)} className="accent-[var(--gold)]" /> Vidéo YouTube</label>
    </div>
  );

  if (type === "videos") return (
    <div className="space-y-3">
      <div><label className={lbl}>Titre</label><input className={inp} value={String(form.title || "")} onChange={(e) => set("title", e.target.value)} /></div>
      <div><label className={lbl}>URL</label><input className={inp} value={String(form.url || "")} onChange={(e) => set("url", e.target.value)} /></div>
      <div><label className={lbl}>Catégorie</label><select className={inp} value={String(form.category || "")} onChange={(e) => set("category", e.target.value)}>
        <option value="hotel">Hôtel</option><option value="restaurant">Restaurant</option><option value="events">Événements</option><option value="rooms">Chambres</option>
      </select></div>
      <div><label className={lbl}>Miniature URL</label><input className={inp} value={String(form.thumbnail || "")} onChange={(e) => set("thumbnail", e.target.value)} /></div>
    </div>
  );

  if (type === "services") return (
    <div className="space-y-3">
      <div><label className={lbl}>Icône (nom Lucide)</label><input className={inp} value={String(form.icon || "")} onChange={(e) => set("icon", e.target.value)} placeholder="Wifi, Car, Shield…" /></div>
      <div><label className={lbl}>Titre</label><input className={inp} value={String(form.title || "")} onChange={(e) => set("title", e.target.value)} /></div>
      <div><label className={lbl}>Description</label><textarea className={inp} rows={3} value={String(form.description || "")} onChange={(e) => set("description", e.target.value)} /></div>
    </div>
  );

  if (type === "paiements") return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lbl}>Nom</label><input className={inp} value={String(form.name || "")} onChange={(e) => set("name", e.target.value)} placeholder="M-Pesa, Visa…" /></div>
        <div><label className={lbl}>Opérateur</label><input className={inp} value={String(form.provider || "")} onChange={(e) => set("provider", e.target.value)} placeholder="Safaricom, Visa…" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lbl}>Couleur début</label><input type="color" className="h-10 w-full cursor-pointer rounded-xl border border-[var(--theme-text)]/15" value={String(form.colorFrom || "#0d1117")} onChange={(e) => set("colorFrom", e.target.value)} /></div>
        <div><label className={lbl}>Couleur fin</label><input type="color" className="h-10 w-full cursor-pointer rounded-xl border border-[var(--theme-text)]/15" value={String(form.colorTo || "#1a2230")} onChange={(e) => set("colorTo", e.target.value)} /></div>
      </div>
      <div><label className={lbl}>Description</label><textarea className={inp} rows={2} value={String(form.description || "")} onChange={(e) => set("description", e.target.value)} /></div>
      <label className="flex items-center gap-2 text-sm text-[var(--theme-text)]/70">
        <input type="checkbox" checked={form.available !== false} onChange={(e) => set("available", e.target.checked)} className="accent-[var(--gold)]" />
        Visible sur le site
      </label>
    </div>
  );

  return <p className="text-sm text-[var(--theme-text)]/40">Formulaire non disponible pour ce type.</p>;
}
