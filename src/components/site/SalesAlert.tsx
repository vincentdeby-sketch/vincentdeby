import { useState, type FormEvent } from "react";
import { BellRing, Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ACCORD_VENTES, ACCORD_VERSION } from "@/lib/consent";
import { notifyLead } from "@/lib/notify";
import { leadSource } from "@/lib/source";
import { trackLead } from "@/lib/tracking";

// Alerte « prochaines ventes de votre secteur » : enregistrée dans la table des leads avec le texte accepté.
export function SalesAlert({ address, kind, surface }: { address: string; kind: string; surface: number }) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const ready = agreed && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || state === "sending") return;
    setState("sending");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("leads").insert({
      location: address,
      timeline: "Alerte ventes du secteur",
      motivation: `${kind}, ${surface} m² · Source : ${leadSource()}`,
      occupation: "Non précisé",
      price_basis: `Accord mail du ${new Date().toISOString()} (version ${ACCORD_VERSION}) : ${ACCORD_VENTES}`,
      contact_method: "email",
      contact_name: "Non précisé",
      contact_value: email.trim(),
    });
    if (error) { setState("error"); return; }
    trackLead("alerte-ventes");
    void notifyLead({
      data: {
        kind: "ventes",
        email: email.trim(),
        fields: { Adresse: address, Type: kind, Surface: `${surface} m²`, "Accord mail": "oui", Source: leadSource() },
      },
    }).catch(() => {});
    setState("done");
  };

  if (state === "done") {
    return (
      <div role="status" className="flex items-start gap-4 rounded-[1.75rem] bg-brand-soft p-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-ink"><Check className="h-5 w-5" aria-hidden="true" /></span>
        <div>
          <p className="font-serif text-2xl">C'est noté.</p>
          <p className="mt-2 text-muted-foreground">Je vous écris quand de nouvelles ventes sont publiées autour de cette adresse.</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6 rounded-[1.75rem] border border-border bg-card p-6 md:grid-cols-12 md:p-10">
      <div className="md:col-span-5">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-ink"><BellRing className="h-5 w-5" aria-hidden="true" /></span>
        <h2 className="mt-6 !text-[clamp(1.6rem,2.6vw,2.2rem)]">Recevez les prochaines ventes de votre secteur.</h2>
        <p className="mt-3 text-muted-foreground">Les prix signés sont publiés avec plusieurs mois de décalage. Je vous écris quand il y a du nouveau près de chez vous.</p>
      </div>
      <div className="grid content-start gap-5 md:col-span-7">
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Votre e-mail</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="votre@email.fr" className="field" />
        </label>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[var(--brand)]" />
          <span>{ACCORD_VENTES}</span>
        </label>
        {state === "error" && <p role="alert" className="text-sm text-destructive">L'enregistrement n'a pas abouti. Réessayez, ou écrivez-moi à vdeby@efficity.com.</p>}
        <button type="submit" disabled={!ready || state === "sending"} className="btn btn-primary justify-self-start">
          {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Me prévenir"}
        </button>
      </div>
    </form>
  );
}
