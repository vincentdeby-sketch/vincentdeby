// Accords du visiteur. Le texte exact accepté est enregistré avec la date : c'est la preuve à
// conserver trois ans (décret n° 2026-662). Toute modification d'un texte change ACCORD_VERSION.
export const ACCORD_VERSION = "2027-01";

export const ACCORD_TELEPHONE =
  "Acceptez-vous que Vincent Deby, agent commercial indépendant du réseau Efficity, vous appelle pour vous proposer ses services d'estimation et de vente immobilière ? Votre accord est valable un an. Vous pouvez le retirer à tout moment, par mail à vdeby@efficity.com ou de vive voix pendant un appel. Vous pouvez aussi demander gratuitement la preuve de votre accord à cette adresse.";

export const ACCORD_MAIL =
  "J'accepte de recevoir par mail la lettre du marché et les conseils de Vincent Deby pour préparer une vente. Je peux me désinscrire dans chaque message.";

export const ACCORD_VENTES =
  "J'accepte de recevoir par mail les prochaines ventes publiées autour de cette adresse, envoyées par Vincent Deby. Je peux me désinscrire dans chaque message.";

export type PhoneConsent = "" | "oui" | "non";

const inOneYear = (from: Date) => {
  const d = new Date(from);
  d.setFullYear(d.getFullYear() + 1);
  return d;
};

// Champs à plat : ils s'affichent tels quels dans l'espace pro.
export function consentRecord(phone: PhoneConsent, mail: boolean, now = new Date()) {
  return {
    accord_telephone: phone || "sans réponse",
    accord_mail: mail ? "oui" : "non",
    ...(phone === "oui"
      ? { accord_telephone_texte: ACCORD_TELEPHONE, accord_telephone_expire: inOneYear(now).toISOString() }
      : {}),
    ...(mail ? { accord_mail_texte: ACCORD_MAIL } : {}),
    accord_date: now.toISOString(),
    accord_version: ACCORD_VERSION,
  };
}

export const HORIZONS = [
  "Dans les 3 mois",
  "Dans 3 à 12 mois",
  "Plus tard",
  "Je veux seulement connaître le prix",
] as const;

export function leadLevel(horizon: string): "Chaud" | "Tiède" | "Froid" {
  if (horizon === HORIZONS[0]) return "Chaud";
  if (horizon === HORIZONS[1]) return "Tiède";
  return "Froid";
}
