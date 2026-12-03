"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  User,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  BedDouble,
  UtensilsCrossed,
  Megaphone,
  Camera,
  Sailboat,
  Search,
  Settings,
  Printer,
  Send,
  DollarSign,
  Reply,
  ShieldCheck,
  Trash2,
  Download,
  CreditCard,
  MessageSquare,
  Eye,
  EyeOff,
  RefreshCw,
  Globe,
  FileText,
  Banknote,
  ArrowUpRight,
} from "lucide-react";
import { DashboardShell, type DashNavItem } from "@/components/dashboard/DashboardShell";

type Reservation = {
  id: string;
  type: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  checkin: string;
  checkout: string;
  status: string;
  guests: number;
  message: string;
  createdAt: string;
  repliedAt?: string;
  room?: { name: string; price: number };
  hall?: { name: string; price: number; capacity?: number };
  countryOfOrigin?: string;
  nationality?: string;
  idDocument?: string;
  cityOfProvenance?: string;
  stayPurpose?: string;
  paymentMode?: string;
  paymentStatus?: string;
  totalAmount?: number | null;
  companyName?: string;
  companyContact?: string;
  adminNotes?: string;
};

type Room = { id: number; name: string; price: number; type: string };
type Hall = { id: number; name: string; price: number; capacity: number };
type Tab = "reservations" | "pricing" | "analytics" | "settings";

const NAV: DashNavItem[] = [
  { id: "reservations", icon: Calendar, label: "Réservations", desc: "Demandes clients" },
  { id: "pricing", icon: DollarSign, label: "Tarifs", desc: "Chambres & salles" },
  { id: "analytics", icon: Banknote, label: "Rapports", desc: "Statistiques" },
  { id: "settings", icon: Settings, label: "Réglages", desc: "Accès & liens" },
];

const TYPE_META: Record<string, { label: string; icon: typeof BedDouble; chip: string }> = {
  room: { label: "Chambre", icon: BedDouble, chip: "bg-blue-500/15 text-blue-700" },
  restaurant: { label: "Restaurant", icon: UtensilsCrossed, chip: "bg-orange-500/15 text-orange-700" },
  event: { label: "Salle", icon: Megaphone, chip: "bg-purple-500/15 text-purple-700" },
  photoshoot: { label: "Shoot", icon: Camera, chip: "bg-pink-500/15 text-pink-700" },
  excursion: { label: "Excursion", icon: Sailboat, chip: "bg-cyan-500/15 text-cyan-700" },
};

const STATUS_META: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "À traiter", cls: "bg-[var(--gold)]/20 text-[var(--gold-muted)]" },
  CONFIRMED: { label: "Confirmé", cls: "bg-emerald-500/15 text-emerald-700" },
  CANCELLED: { label: "Annulé", cls: "bg-red-500/15 text-red-700" },
};

const fmtDate = (d: string) => (d ? new Date(d).toLocaleDateString("fr-FR") : "—");
const fmtDateLong = (d: string) =>
  d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—";

function nightsBetween(a: string, b: string) {
  if (!a || !b) return 0;
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return ms > 0 ? Math.round(ms / 86400000) : 0;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("reservations");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [replyModal, setReplyModal] = useState<{ open: boolean; res?: Reservation }>({ open: false });
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [detailsModal, setDetailsModal] = useState<{ open: boolean; res?: Reservation }>({ open: false });

  const loadData = async () => {
    setLoading(true);
    try {
      const [resRes, settingsRes] = await Promise.all([
        fetch("/api/admin/reservations"),
        fetch("/api/admin/settings"),
      ]);
      const resData = await resRes.json();
      const settingsData = await settingsRes.json();
      if (resData.success) setReservations(resData.reservations);
      if (settingsData.success) {
        setRooms(settingsData.rooms);
        setHalls(settingsData.halls);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/login");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
          loadData();
        }
      } catch {
        // pas de session valide
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      setIsAuthenticated(false);
      setReservations([]);
      setRooms([]);
      setHalls([]);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setIsAuthenticated(true);
        loadData();
      } else alert("Accès refusé — vérifiez le mot de passe");
    } catch {
      alert("Erreur de connexion");
    }
  };

  const updateReservationStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/reservations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) loadData();
    } catch {
      alert("Erreur de mise à jour");
    }
  };

  const deleteReservation = async (id: string) => {
    if (!confirm("Supprimer définitivement cette réservation ? Action irréversible.")) return;
    try {
      const res = await fetch(`/api/admin/reservations?id=${id}`, { method: "DELETE" });
      if (res.ok) loadData();
      else alert("Erreur de suppression");
    } catch {
      alert("Erreur de suppression");
    }
  };

  const updatePrice = async (type: "room" | "hall", id: number, newPrice: string) => {
    const price = parseFloat(newPrice);
    if (isNaN(price)) return;
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, price }),
      });
      if (res.ok) loadData();
    } catch {
      alert("Erreur prix");
    }
  };

  const copyPaymentLink = async (res: Reservation) => {
    try {
      const r = await fetch(`/api/admin/payment-link?id=${res.id}`);
      const j = await r.json();
      if (j.success) {
        await navigator.clipboard.writeText(j.url);
        alert(j.paid ? "Lien copié — réservation déjà payée" : "Lien de paiement copié ! Envoyez-le au client.");
      } else {
        alert(j.message || "Erreur lors de la génération du lien");
      }
    } catch {
      alert("Erreur réseau");
    }
  };

  const handleSendReply = async () => {
    if (!replyModal.res || !replyMessage) return;
    setSendingReply(true);
    try {
      const res = await fetch("/api/admin/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reservationId: replyModal.res.id,
          to: replyModal.res.email,
          subject: `Votre réservation chez Archanges Hôtel`,
          message: replyMessage,
        }),
      });
      if (res.ok) {
        setReplyModal({ open: false });
        setReplyMessage("");
        loadData();
        alert("Réponse envoyée !");
      } else {
        alert("Erreur lors de l'envoi");
      }
    } catch {
      alert("Erreur envoi");
    } finally {
      setSendingReply(false);
    }
  };

  const exportCSV = () => {
    const headers = ["ID", "Type", "Nom", "Prénom", "Email", "Téléphone", "Pays", "Nationalité", "Statut", "Paiement", "Montant", "Date création", "Check-in", "Check-out", "Personnes", "Message"];
    const rows = filteredReservations.map((r) => [
      r.id,
      r.type,
      r.lastName,
      r.firstName,
      r.email,
      r.phone,
      r.countryOfOrigin || "",
      r.nationality || "",
      r.status,
      r.paymentStatus || "unpaid",
      r.totalAmount || "",
      new Date(r.createdAt).toLocaleDateString("fr-FR"),
      new Date(r.checkin).toLocaleDateString("fr-FR"),
      new Date(r.checkout).toLocaleDateString("fr-FR"),
      r.guests,
      (r.message || "").replace(/,/g, " ").replace(/\n/g, " "),
    ]);
    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `reservations-archanges-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  const filteredReservations = reservations.filter((res) => {
    const matchesFilter = filter === "all" || res.type === filter;
    const matchesStatus = statusFilter === "all" || res.status === statusFilter;
    const searchStr = `${res.firstName} ${res.lastName} ${res.email} ${res.phone}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
    let matchesDateRange = true;
    if (dateFrom) matchesDateRange = matchesDateRange && new Date(res.createdAt) >= new Date(dateFrom);
    if (dateTo) matchesDateRange = matchesDateRange && new Date(res.createdAt) <= new Date(dateTo + "T23:59:59");
    return matchesFilter && matchesStatus && matchesSearch && matchesDateRange;
  });

  const stats = useMemo(() => {
    const confirmed = reservations.filter((r) => r.status === "CONFIRMED");
    const revenue = confirmed.reduce((sum, r) => {
      if (r.type === "room" && r.room) {
        const nights = nightsBetween(r.checkin, r.checkout) || 1;
        return sum + r.room.price * nights;
      }
      if (r.type === "event" && r.hall) return sum + r.hall.price;
      return sum;
    }, 0);
    const paid = reservations.filter((r) => r.paymentStatus === "paid").length;
    const monthCounts: Record<string, number> = {};
    reservations.forEach((r) => {
      const m = new Date(r.createdAt).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      monthCounts[m] = (monthCounts[m] || 0) + 1;
    });
    const bestMonth = Object.entries(monthCounts).sort((a, b) => b[1] - a[1])[0];
    return {
      total: reservations.length,
      pending: reservations.filter((r) => r.status === "PENDING").length,
      confirmed: confirmed.length,
      cancelled: reservations.filter((r) => r.status === "CANCELLED").length,
      paid,
      revenue,
      bestMonth: bestMonth ? bestMonth[0] : "—",
      byType: {
        room: reservations.filter((r) => r.type === "room").length,
        restaurant: reservations.filter((r) => r.type === "restaurant").length,
        event: reservations.filter((r) => r.type === "event").length,
        photoshoot: reservations.filter((r) => r.type === "photoshoot").length,
        excursion: reservations.filter((r) => r.type === "excursion").length,
      },
    };
  }, [reservations]);

  /* ─── Login ─── */
  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)]">
        <RefreshCw className="h-8 w-8 animate-spin text-[var(--gold-light)]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--theme-secondary)] p-4">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[var(--gold)]/10 blur-[120px]" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold)] text-[var(--theme-secondary)]"><ShieldCheck className="h-7 w-7" /></div>
            <h1 className="font-serif text-2xl text-white">Direction</h1>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-[var(--gold-light)]/70">Accès privilégié</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe administrateur" className="h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 pr-12 text-white placeholder:text-white/30 focus:border-[var(--gold)] focus:outline-none" required />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <button type="submit" className="h-12 w-full rounded-xl bg-[var(--gold)] font-bold uppercase tracking-[0.15em] text-[var(--theme-secondary)] transition hover:brightness-110">
              Déverrouiller
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  /* ═══════════ DASHBOARD ═══════════ */
  const activeNav = NAV.find((n) => n.id === activeTab)!;

  return (
    <DashboardShell
      brand="Archanges"
      subtitle="Admin · Réservations"
      nav={NAV}
      active={activeTab}
      onNavigate={(id) => setActiveTab(id as Tab)}
      onLogout={handleLogout}
      title={activeNav.label}
      description={activeNav.desc}
      actions={
        <>
          <button onClick={loadData} className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--theme-text)]/15 text-[var(--theme-text)]/60 transition hover:border-[var(--gold)]/50 hover:text-[var(--gold-muted)]" title="Actualiser">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button onClick={() => window.print()} className="hidden h-9 items-center gap-2 rounded-xl border border-[var(--theme-text)]/15 px-3.5 text-xs font-bold uppercase tracking-wider text-[var(--theme-text)]/70 transition hover:border-[var(--gold)]/50 sm:flex">
            <Printer className="h-4 w-4" /> Imprimer
          </button>
          <button onClick={exportCSV} className="hidden h-9 items-center gap-2 rounded-xl border border-[var(--theme-text)]/15 px-3.5 text-xs font-bold uppercase tracking-wider text-[var(--theme-text)]/70 transition hover:border-[var(--gold)]/50 sm:flex">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </>
      }
    >
      {activeTab === "reservations" && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total", value: stats.total, sub: "réservations", cls: "bg-[var(--theme-secondary)] text-white" },
              { label: "En attente", value: stats.pending, sub: "à traiter", cls: "bg-amber-500 text-white" },
              { label: "Confirmées", value: stats.confirmed, sub: "validées", cls: "bg-emerald-600 text-white" },
              { label: "Payées en ligne", value: stats.paid, sub: "via CinetPay", cls: "bg-[var(--gold)] text-[var(--theme-secondary)]" },
            ].map((s) => (
              <div key={s.label} className={`rounded-2xl p-5 shadow-sm ${s.cls}`}>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{s.label}</p>
                <p className="mt-1.5 font-serif text-3xl font-light">{s.value}</p>
                <p className="mt-0.5 text-[11px] opacity-60">{s.sub}</p>
              </div>
            ))}
          </div>

          {/* Filtres */}
          <div className="space-y-3 rounded-2xl border border-[var(--theme-text)]/10 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text)]/30" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Nom, email, téléphone…" className="h-9 w-full rounded-xl border border-[var(--theme-text)]/15 bg-white pl-9 pr-3 text-sm focus:border-[var(--gold)] focus:outline-none" />
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: "all", label: "Tous" },
                  { id: "room", label: "Chambres" },
                  { id: "restaurant", label: "Tables" },
                  { id: "event", label: "Salles" },
                  { id: "photoshoot", label: "Shoot" },
                  { id: "excursion", label: "Excursion" },
                ].map((t) => (
                  <button key={t.id} onClick={() => setFilter(t.id)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${filter === t.id ? "bg-[var(--theme-secondary)] text-[var(--gold-light)]" : "border border-[var(--theme-text)]/15 bg-white text-[var(--theme-text)]/60"}`}>{t.label}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--theme-text)]/10 pt-3">
              <div className="flex flex-wrap gap-1">
                {[
                  { id: "all", label: "Tous statuts" },
                  { id: "PENDING", label: "En attente" },
                  { id: "CONFIRMED", label: "Confirmés" },
                  { id: "CANCELLED", label: "Annulés" },
                ].map((s) => (
                  <button key={s.id} onClick={() => setStatusFilter(s.id)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${statusFilter === s.id ? "bg-[var(--theme-secondary)] text-[var(--gold-light)]" : "border border-[var(--theme-text)]/15 bg-white text-[var(--theme-text)]/60"}`}>{s.label}</button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9 rounded-xl border border-[var(--theme-text)]/15 bg-white px-3 text-xs focus:border-[var(--gold)] focus:outline-none" />
                <span className="text-[var(--theme-text)]/30">→</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9 rounded-xl border border-[var(--theme-text)]/15 bg-white px-3 text-xs focus:border-[var(--gold)] focus:outline-none" />
                {(dateFrom || dateTo || searchTerm || filter !== "all" || statusFilter !== "all") && (
                  <button onClick={() => { setDateFrom(""); setDateTo(""); setSearchTerm(""); setFilter("all"); setStatusFilter("all"); }} className="text-[11px] font-bold text-red-500 hover:underline">Réinitialiser</button>
                )}
              </div>
            </div>
          </div>

          {/* Liste */}
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredReservations.map((res) => {
                const meta = TYPE_META[res.type] || TYPE_META.room;
                const TypeIcon = meta.icon;
                const st = STATUS_META[res.status] || STATUS_META.PENDING;
                const serviceLabel = res.type === "room" ? res.room?.name : res.type === "event" ? res.hall?.name : res.type === "restaurant" ? "Restaurant" : res.type === "excursion" ? "Excursion Lac Kivu" : "Shooting";
                const nights = res.type === "room" ? nightsBetween(res.checkin, res.checkout) : 0;
                return (
                  <motion.div key={res.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    onClick={() => setDetailsModal({ open: true, res })}
                    className="group cursor-pointer rounded-3xl border border-[var(--theme-text)]/10 bg-white p-5 shadow-sm transition-all hover:border-[var(--gold)]/40 hover:shadow-lg sm:p-6"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                      {/* Icône + client */}
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${meta.chip}`}>
                          <TypeIcon className="h-6 w-6" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate font-serif text-lg text-[var(--theme-text)]">{res.firstName} {res.lastName}</h3>
                            <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${st.cls}`}>{st.label}</span>
                            {res.paymentStatus === "paid" && (
                              <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700"><CheckCircle2 className="h-3 w-3" /> Payé</span>
                            )}
                            {res.status === "CONFIRMED" && res.paymentStatus !== "paid" && res.totalAmount ? (
                              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700">Impayé</span>
                            ) : null}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--theme-text)]/50">
                            <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{res.email}</span>
                            <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{res.phone}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{fmtDate(res.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Service + dates */}
                      <div className="grid shrink-0 grid-cols-2 gap-3 text-xs sm:grid-cols-3 lg:w-80">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--theme-text)]/40">Service</p>
                          <p className="mt-0.5 truncate font-semibold text-[var(--theme-text)]">{serviceLabel}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--theme-text)]/40">Dates</p>
                          <p className="mt-0.5 font-semibold text-[var(--theme-text)]">{fmtDate(res.checkin)} → {fmtDate(res.checkout)}</p>
                          {nights > 0 && <p className="text-[10px] text-[var(--theme-text)]/45">{nights} nuit{nights > 1 ? "s" : ""}</p>}
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--theme-text)]/40">Convives</p>
                          <p className="mt-0.5 font-semibold text-[var(--theme-text)]">{res.guests}</p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex shrink-0 flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => { setReplyModal({ open: true, res }); setReplyMessage(""); }} className="flex h-9 items-center gap-1.5 rounded-xl bg-[var(--theme-secondary)] px-3.5 text-[11px] font-bold uppercase tracking-wider text-[var(--gold-light)] transition hover:brightness-125" title="Répondre par email">
                          <Reply className="h-3.5 w-3.5" /> Répondre
                        </button>
                        {res.status === "CONFIRMED" && res.paymentStatus !== "paid" && (
                          <button onClick={() => copyPaymentLink(res)} className="flex h-9 items-center gap-1.5 rounded-xl bg-[var(--gold)] px-3.5 text-[11px] font-bold uppercase tracking-wider text-[var(--theme-secondary)] transition hover:brightness-110" title="Copier le lien de paiement">
                            <CreditCard className="h-3.5 w-3.5" /> Lien
                          </button>
                        )}
                        {res.status !== "CONFIRMED" && res.status !== "CANCELLED" && (
                          <button onClick={() => updateReservationStatus(res.id, "CONFIRMED")} className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500" title="Confirmer">
                            <CheckCircle2 className="h-3.5 w-3.5" /> OK
                          </button>
                        )}
                        {res.status !== "CANCELLED" && (
                          <button onClick={() => updateReservationStatus(res.id, "CANCELLED")} className="flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 text-[11px] font-bold uppercase tracking-wider text-red-600 transition hover:bg-red-100" title="Annuler">
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button onClick={() => deleteReservation(res.id)} className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-white text-red-400 transition hover:bg-red-50 hover:text-red-600" title="Supprimer">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {res.message && (
                      <p className="mt-4 rounded-xl border-l-2 border-[var(--gold)] bg-[var(--theme-text)]/[0.03] px-4 py-2.5 text-sm italic text-[var(--theme-text)]/60">
                        « {res.message} »
                      </p>
                    )}
                    {res.repliedAt && (
                      <p className="mt-3 flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        <MessageSquare className="h-3 w-3" /> Répondu le {fmtDate(res.repliedAt)}
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {filteredReservations.length === 0 && (
              <div className="rounded-3xl border border-dashed border-[var(--theme-text)]/20 bg-white p-16 text-center">
                <Calendar className="mx-auto h-10 w-10 text-[var(--theme-text)]/20" />
                <p className="mt-4 font-serif text-lg text-[var(--theme-text)]/60">Aucune réservation trouvée</p>
                <p className="mt-1 text-sm text-[var(--theme-text)]/40">Essayez de modifier les filtres.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "pricing" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-[var(--theme-text)]/10 bg-white p-6 shadow-sm">
            <h3 className="mb-5 flex items-center gap-3 font-serif text-xl text-[var(--theme-text)]"><BedDouble className="h-5 w-5 text-[var(--gold-muted)]" /> Tarifs chambres</h3>
            <div className="space-y-3">
              {rooms.map((room) => (
                <div key={room.id} className="flex items-center justify-between rounded-2xl border border-[var(--theme-text)]/10 p-4">
                  <div>
                    <p className="text-sm font-bold text-[var(--theme-text)]">{room.name}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text)]/40">par nuit</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--theme-text)]/40">$</span>
                    <input type="number" defaultValue={room.price} onBlur={(e) => updatePrice("room", room.id, e.target.value)} className="w-24 rounded-xl bg-[var(--theme-text)]/5 p-2 text-right font-serif text-lg font-bold text-[var(--theme-text)] focus:bg-[var(--gold)]/15 focus:outline-none" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--theme-text)]/10 bg-white p-6 shadow-sm">
            <h3 className="mb-5 flex items-center gap-3 font-serif text-xl text-[var(--theme-text)]"><Megaphone className="h-5 w-5 text-[var(--gold-muted)]" /> Tarifs salles</h3>
            <div className="space-y-3">
              {halls.map((hall) => (
                <div key={hall.id} className="flex items-center justify-between rounded-2xl border border-[var(--theme-text)]/10 p-4">
                  <div>
                    <p className="text-sm font-bold text-[var(--theme-text)]">{hall.name}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text)]/40">{hall.capacity} places · par jour</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--theme-text)]/40">$</span>
                    <input type="number" defaultValue={hall.price} onBlur={(e) => updatePrice("hall", hall.id, e.target.value)} className="w-24 rounded-xl bg-[var(--theme-text)]/5 p-2 text-right font-serif text-lg font-bold text-[var(--theme-text)] focus:bg-[var(--gold)]/15 focus:outline-none" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Revenus estimés", value: `$${stats.revenue.toLocaleString()}`, sub: "réservations confirmées", cls: "bg-[var(--theme-secondary)] text-white" },
              { label: "Taux de confirmation", value: `${reservations.length ? Math.round((stats.confirmed / reservations.length) * 100) : 0}%`, sub: "sur le total", cls: "bg-emerald-600 text-white" },
              { label: "Meilleur mois", value: stats.bestMonth, sub: "plus de réservations", cls: "bg-[var(--gold)] text-[var(--theme-secondary)]" },
              { label: "Payées en ligne", value: stats.paid, sub: "transactions confirmées", cls: "bg-purple-600 text-white" },
            ].map((s) => (
              <div key={s.label} className={`rounded-2xl p-5 shadow-sm ${s.cls}`}>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{s.label}</p>
                <p className="mt-1.5 font-serif text-2xl font-light">{s.value}</p>
                <p className="mt-0.5 text-[11px] opacity-60">{s.sub}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-[var(--theme-text)]/10 bg-white p-6 shadow-sm">
            <h3 className="mb-6 font-serif text-xl text-[var(--theme-text)]">Performance par type</h3>
            <div className="space-y-4">
              {Object.entries(TYPE_META).map(([key, meta]) => {
                const total = stats.byType[key as keyof typeof stats.byType] || 0;
                const confirmedCount = reservations.filter((r) => r.type === key && r.status === "CONFIRMED").length;
                const pct = total > 0 ? Math.round((confirmedCount / total) * 100) : 0;
                const colors: Record<string, string> = { room: "bg-blue-500", restaurant: "bg-orange-500", event: "bg-purple-500", photoshoot: "bg-pink-500", excursion: "bg-cyan-500" };
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[var(--theme-text)]">{meta.label}</span>
                      <span className="text-xs text-[var(--theme-text)]/50">{confirmedCount}/{total} confirmées · {pct}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-[var(--theme-text)]/8">
                      <div className={`h-full ${colors[key]} transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: Globe, title: "Site public", desc: "Voir archangeshotel.com tel que les clients", href: "https://www.archangeshotel.com", external: true },
            { icon: FileText, title: "CMS — Contenu", desc: "Gérer textes, images, chambres, menu, thèmes", href: "/gestion", external: false },
            { icon: CreditCard, title: "Paiement en ligne", desc: "Activé via CinetPay — clés dans les variables d'environnement Vercel", href: null, external: false },
            { icon: User, title: "Support", desc: "Contact développeur : @dieumedev.28 sur WhatsApp", href: "https://wa.me/243980161910", external: true },
          ].map((card) => {
            const Icon = card.icon;
            const inner = (
              <div className="flex h-full items-start gap-4 rounded-3xl border border-[var(--theme-text)]/10 bg-white p-6 shadow-sm transition hover:border-[var(--gold)]/40 hover:shadow-md">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold)]/15 text-[var(--gold-muted)]"><Icon className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg text-[var(--theme-text)]">{card.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--theme-text)]/55">{card.desc}</p>
                  {card.href && <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--gold-muted)]">Ouvrir <ArrowUpRight className="h-3 w-3" /></span>}
                </div>
              </div>
            );
            return card.href ? (
              <a key={card.title} href={card.href} target={card.external ? "_blank" : undefined} rel={card.external ? "noopener noreferrer" : undefined}>{inner}</a>
            ) : (
              <div key={card.title}>{inner}</div>
            );
          })}
        </div>
      )}

      {/* ─── Modal Réponse ─── */}
      <AnimatePresence>
        {replyModal.open && replyModal.res && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setReplyModal({ open: false })} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 16 }} className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl text-[var(--theme-text)]">Répondre à {replyModal.res.firstName}</h2>
                  <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[var(--gold-muted)]">{replyModal.res.email}</p>
                </div>
                <button onClick={() => setReplyModal({ open: false })} className="rounded-lg p-1.5 text-[var(--theme-text)]/40 transition hover:bg-[var(--theme-text)]/5"><XCircle className="h-5 w-5" /></button>
              </div>

              <div className="space-y-4">
                <textarea value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} rows={10} className="w-full resize-none rounded-2xl border border-[var(--theme-text)]/15 bg-[var(--theme-text)]/[0.02] p-4 text-sm leading-relaxed text-[var(--theme-text)] focus:border-[var(--gold)] focus:outline-none" placeholder="Rédigez votre réponse ici…" />

                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-text)]/40">Modèles de réponse</p>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setReplyMessage(`Cher(e) ${replyModal.res?.firstName},\n\nNous avons le plaisir de vous confirmer la disponibilité pour votre séjour aux dates demandées.\n\nDans l'attente de vous accueillir,\n\nLa Direction.`)} className="rounded-xl bg-[var(--gold)]/15 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[var(--gold-muted)] transition hover:bg-[var(--gold)]/25">Modèle standard</button>
                    <button onClick={() => setReplyMessage(`Cher(e) ${replyModal.res?.firstName},\n\nNous avons le plaisir de vous confirmer votre réservation aux Archanges Hôtel.\n\n📋 DÉTAILS DE LA RÉSERVATION\n• Service : ${replyModal.res?.type === "room" ? replyModal.res?.room?.name : replyModal.res?.type === "event" ? replyModal.res?.hall?.name : replyModal.res?.type === "excursion" ? "Excursion Lac Kivu" : replyModal.res?.type}\n• Dates : du ${fmtDateLong(replyModal.res?.checkin || "")} au ${fmtDateLong(replyModal.res?.checkout || "")}\n• Personnes : ${replyModal.res?.guests}\n\n💳 OPTIONS DE PAIEMENT\nPour finaliser votre réservation :\n\n✅ ESPÈCES : À l'accueil de l'hôtel\n✅ PAIEMENT EN LIGNE : M-Pesa, Airtel Money, Orange Money, Visa, Mastercard — lien sécurisé disponible sur demande\n\nDans l'attente de vous accueillir,\n\nLa Direction\nArchanges Hôtel\nMinova, Sud-Kivu, RDC\n📞 +243 997 721 582`)} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700 transition hover:bg-emerald-100">Confirmation + Paiement</button>
                  </div>
                </div>

                <button onClick={handleSendReply} disabled={sendingReply || !replyMessage.trim()} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--theme-secondary)] font-bold text-[var(--gold-light)] shadow-lg transition hover:brightness-125 disabled:opacity-50">
                  {sendingReply ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Envoyer la réponse
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── Modal Détails ─── */}
      <AnimatePresence>
        {detailsModal.open && detailsModal.res && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDetailsModal({ open: false })} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 16 }} className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl text-[var(--theme-text)]">Détails de la réservation</h2>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--theme-text)]/40">{detailsModal.res.id}</p>
                </div>
                <button onClick={() => setDetailsModal({ open: false })} className="rounded-lg p-1.5 text-[var(--theme-text)]/40 transition hover:bg-[var(--theme-text)]/5"><XCircle className="h-5 w-5" /></button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-[var(--theme-text)]/[0.03] p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--theme-text)]/60"><User className="h-4 w-4 text-[var(--gold-muted)]" /> Client</h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Nom</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.firstName} {detailsModal.res.lastName}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Email</dt><dd className="truncate font-semibold text-[var(--theme-text)]">{detailsModal.res.email}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Téléphone</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.phone}</dd></div>
                    {detailsModal.res.countryOfOrigin && <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Pays</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.countryOfOrigin}</dd></div>}
                    {detailsModal.res.nationality && <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Nationalité</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.nationality}</dd></div>}
                    {detailsModal.res.idDocument && <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Pièce d&apos;identité</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.idDocument}</dd></div>}
                    {detailsModal.res.cityOfProvenance && <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Ville</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.cityOfProvenance}</dd></div>}
                  </dl>
                </div>

                <div className="rounded-2xl bg-[var(--theme-text)]/[0.03] p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--theme-text)]/60"><Calendar className="h-4 w-4 text-[var(--gold-muted)]" /> Réservation</h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Type</dt><dd className="font-semibold text-[var(--theme-text)]">{TYPE_META[detailsModal.res.type]?.label || detailsModal.res.type}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Service</dt><dd className="text-right font-semibold text-[var(--theme-text)]">{detailsModal.res.type === "room" ? detailsModal.res.room?.name : detailsModal.res.type === "event" ? detailsModal.res.hall?.name : detailsModal.res.type}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Arrivée</dt><dd className="font-semibold text-[var(--theme-text)]">{fmtDateLong(detailsModal.res.checkin)}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Départ</dt><dd className="font-semibold text-[var(--theme-text)]">{fmtDateLong(detailsModal.res.checkout)}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Convives</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.guests}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Statut</dt><dd className="font-semibold text-[var(--theme-text)]">{STATUS_META[detailsModal.res.status]?.label || detailsModal.res.status}</dd></div>
                    {detailsModal.res.stayPurpose && <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Motif</dt><dd className="max-w-[60%] text-right font-semibold text-[var(--theme-text)]">{detailsModal.res.stayPurpose}</dd></div>}
                  </dl>
                </div>

                <div className="rounded-2xl bg-[var(--theme-text)]/[0.03] p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--theme-text)]/60"><CreditCard className="h-4 w-4 text-[var(--gold-muted)]" /> Paiement</h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Mode</dt><dd className="font-semibold capitalize text-[var(--theme-text)]">{detailsModal.res.paymentMode || "—"}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Statut</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.paymentStatus === "paid" ? "Payé en ligne" : "Non payé"}</dd></div>
                    {detailsModal.res.totalAmount ? <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Montant</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.totalAmount} $</dd></div> : null}
                    {detailsModal.res.companyName && <div className="flex justify-between gap-4"><dt className="text-[var(--theme-text)]/45">Entreprise</dt><dd className="font-semibold text-[var(--theme-text)]">{detailsModal.res.companyName}</dd></div>}
                  </dl>
                </div>

                <div className="rounded-2xl bg-[var(--theme-text)]/[0.03] p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--theme-text)]/60"><FileText className="h-4 w-4 text-[var(--gold-muted)]" /> Notes & messages</h3>
                  {detailsModal.res.message && <p className="mb-3 rounded-xl border-l-2 border-[var(--gold)] bg-white px-3 py-2 text-sm italic text-[var(--theme-text)]/60">« {detailsModal.res.message} »</p>}
                  {detailsModal.res.adminNotes ? (
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-xl bg-[var(--theme-secondary)] p-3 font-mono text-[11px] leading-relaxed text-white/70">{detailsModal.res.adminNotes}</pre>
                  ) : (
                    <p className="text-sm text-[var(--theme-text)]/40">Aucune note.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
