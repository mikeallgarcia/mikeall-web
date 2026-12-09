/**
 * Pago por transferencia: las cuentas de Mikeall que ve el cliente al elegir "Transferencia".
 * Demo: datos de ejemplo. En Fase 1 los pone Mikeall en Ajustes del panel y se guardan en la base.
 */
export type BankAccount = {
  currency: "USD" | "DOP";
  bank: string;
  type: { es: string; en: string };
  number: string;
  holder: string;
  /** Cédula o RNC del titular, que piden los bancos dominicanos para transferir. */
  taxId: string;
};

export const bankAccounts: BankAccount[] = [
  {
    currency: "USD",
    bank: "Banco de ejemplo",
    type: { es: "Cuenta de ahorros en dólares", en: "US dollar savings account" },
    number: "000-000000-1",
    holder: "Mikeall García",
    taxId: "000-0000000-0",
  },
  {
    currency: "DOP",
    bank: "Banco de ejemplo",
    type: { es: "Cuenta corriente en pesos", en: "Dominican peso checking account" },
    number: "000-000000-2",
    holder: "Mikeall García",
    taxId: "000-0000000-0",
  },
];

/** Formatos y tamaño del comprobante que sube el cliente. */
export const receiptUpload = { accept: "image/jpeg,image/png,image/webp,image/heic", maxSide: 1400, quality: 0.8 };
