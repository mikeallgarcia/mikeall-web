/**
 * Video de la sección "En vivo": un show real de Mikeall, desde su canal de YouTube (embed oficial).
 * Para cambiarlo basta con otro id de YouTube y su título.
 */
export const liveVideo = {
  provider: "youtube" as const,
  id: "bMrPo7ByMyI",
  title: { es: "Kamikaze Radio · en vivo en el aniversario de NOIS", en: "Kamikaze Radio · live at NOIS anniversary" },
  /** Foto propia mientras no se reproduce; YouTube no carga nada hasta que la persona da play. */
  poster: "/images/fotos/en-vivo.jpg",
};
