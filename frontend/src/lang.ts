const SINHALA = /[\u0D80-\u0DFF]/

/** "si" when the text contains Sinhala, so browsers and screen readers handle it correctly. */
export const langOf = (text: string | null | undefined): string | undefined =>
  text && SINHALA.test(text) ? 'si' : undefined
