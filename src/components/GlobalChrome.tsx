"use client";

import { HashScroll } from "@/components/HashScroll";
import { StaffMailDock } from "@/components/reservation/StaffMailDock";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

/** Dock équipe / Zoho + WhatsApp client + correction scroll ancres. */
export function GlobalChrome() {
  return (
    <>
      <HashScroll />
      <WhatsAppFloat />
      <StaffMailDock />
    </>
  );
}
