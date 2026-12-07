"use server";

import { redirect } from "next/navigation";
import { site, type ContactState } from "../lib/site";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function sendContact(_prev: ContactState, fd: FormData): Promise<ContactState> {
  const values = {
    name: str(fd, "name").slice(0, 120),
    phone: str(fd, "phone").slice(0, 40),
    company: str(fd, "company").slice(0, 160),
    formule: str(fd, "formule").slice(0, 200),
    city: str(fd, "city").slice(0, 80),
    price: str(fd, "price").slice(0, 80),
    message: str(fd, "message").slice(0, 5000),
  };

  // Champ piège : rempli uniquement par les robots.
  if (str(fd, "website")) redirect("/merci");

  const errors: ContactState["errors"] = {};
  if (values.name.length < 2) errors.name = "Indiquez votre nom.";
  if (values.phone.replace(/\D/g, "").length < 9) errors.phone = "Numéro de téléphone invalide.";
  if (values.company.length < 2) errors.company = "Indiquez le nom de votre entreprise.";
  if (fd.get("consent") !== "on") errors.consent = "Votre accord est nécessaire pour vous recontacter.";
  if (Object.keys(errors).length)
    return { status: "error", message: "Vérifiez les champs signalés.", errors, values };

  const key = process.env.RESEND_API_KEY;
  const fallback = `L'envoi n'a pas abouti. Écrivez-nous directement à ${site.email}.`;
  if (!key) {
    console.error("[contact] RESEND_API_KEY manquant : message non envoyé.");
    return { status: "error", message: fallback, values };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Volcadrone <onboarding@resend.dev>",
        to: process.env.CONTACT_TO ?? site.email,
        subject: `Nouvelle demande · ${values.formule || "Formule à définir"} · ${values.company}`,
        text: [
          `Nom : ${values.name}`,
          `Téléphone : ${values.phone}`,
          `Entreprise : ${values.company}`,
          `Formule : ${values.formule || "non précisée"}`,
          values.city ? `Ville : ${values.city}` : null,
          values.price ? `Estimation : ${values.price}` : null,
          "",
          values.message || "(pas de message)",
        ].filter((l) => l !== null).join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
  } catch (e) {
    console.error("[contact]", e);
    return { status: "error", message: fallback, values };
  }

  redirect("/merci");
}
