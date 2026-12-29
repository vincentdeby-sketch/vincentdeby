// D'où vient la demande : paramètres utm du lien, site d'origine et page d'arrivée.
// Gardé en mémoire le temps de la visite, sans cookie ni stockage dans le navigateur.
let first: string | null = null;

export function captureSource() {
  if (first !== null || typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_content"]
    .map((k) => params.get(k)?.slice(0, 80))
    .filter(Boolean)
    .join(" / ");
  let from = "";
  try {
    const host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    if (host && host !== window.location.hostname.replace(/^www\./, "")) from = host;
  } catch {
    // Adresse d'origine illisible : on s'en passe.
  }
  first = `${utm || from || "accès direct"} · arrivée sur ${window.location.pathname}`.slice(0, 400);
}

export const leadSource = () => first ?? "inconnue";
