const SINHALA = /[\u0D80-\u0DFF]/

/** "si" when the text contains Sinhala, so browsers and screen readers handle it correctly. */
export const langOf = (text: string | null | undefined): string | undefined =>
  text && SINHALA.test(text) ? 'si' : undefined

/** Props for an editable text field: browser spell check for English, none for Sinhala (no dictionary). */
export const textFieldProps = (text: string) => ({
  lang: langOf(text) ?? 'en-GB',
  spellCheck: !SINHALA.test(text),
  autoCorrect: 'on',
})
