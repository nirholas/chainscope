// Global Privacy Control: Cal. Civ. Code §1798.135/.136, 11 CCR §7025
// When the browser sends an opt-out preference signal, third-party analytics are not loaded.
export const gpcEnabled = (): boolean =>
  typeof navigator !== 'undefined' &&
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
