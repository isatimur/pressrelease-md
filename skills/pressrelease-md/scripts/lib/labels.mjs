// The fixed words of a press release, by language. A document may override any of them
// with its own "labels" object. Unknown languages use English.

export const LABEL_KEYS = [
  'immediate', 'embargo', 'about', 'contact', 'pressRelease', 'releaseNo',
  'email', 'phone', 'web', 'continued', 'page', 'of', 'quoteOpen', 'quoteClose',
];

const EN = {
  immediate: 'For immediate release',
  embargo: 'Embargoed until',
  about: 'About {org}',
  contact: 'Media contact',
  pressRelease: 'Press release',
  releaseNo: 'Release No.',
  email: 'Email',
  phone: 'Phone',
  web: 'Web',
  continued: 'continued',
  page: 'Page',
  of: 'of',
  quoteOpen: '“',
  quoteClose: '”',
};

const BY_LANG = {
  en: EN,
  de: { immediate: 'Zur sofortigen Veröffentlichung', embargo: 'Sperrfrist bis', about: 'Über {org}', contact: 'Pressekontakt', pressRelease: 'Pressemitteilung', releaseNo: 'Nr.', email: 'E-Mail', phone: 'Telefon', web: 'Web', continued: 'Fortsetzung', page: 'Seite', of: 'von', quoteOpen: '„', quoteClose: '“' },
  fr: { immediate: 'Pour diffusion immédiate', embargo: 'Sous embargo jusqu’au', about: 'À propos de {org}', contact: 'Contact presse', pressRelease: 'Communiqué de presse', releaseNo: 'N°', email: 'E-mail', phone: 'Tél.', web: 'Web', continued: 'suite', page: 'Page', of: 'sur', quoteOpen: '« ', quoteClose: ' »' },
  es: { immediate: 'Para publicación inmediata', embargo: 'Embargado hasta', about: 'Acerca de {org}', contact: 'Contacto de prensa', pressRelease: 'Comunicado de prensa', releaseNo: 'N.º', email: 'Correo', phone: 'Teléfono', web: 'Web', continued: 'continuación', page: 'Página', of: 'de', quoteOpen: '«', quoteClose: '»' },
  pt: { immediate: 'Para divulgação imediata', embargo: 'Sob embargo até', about: 'Sobre {org}', contact: 'Contacto de imprensa', pressRelease: 'Comunicado de imprensa', releaseNo: 'N.º', email: 'E-mail', phone: 'Telefone', web: 'Web', continued: 'continuação', page: 'Página', of: 'de', quoteOpen: '«', quoteClose: '»' },
  ar: { immediate: 'للنشر الفوري', embargo: 'تحت الحظر حتى', about: 'نبذة عن {org}', contact: 'التواصل الإعلامي', pressRelease: 'بيان صحفي', releaseNo: 'رقم', email: 'البريد', phone: 'الهاتف', web: 'الموقع', continued: 'تابع', page: 'صفحة', of: 'من', quoteOpen: '«', quoteClose: '»' },
};

export const LABEL_LANGS = Object.keys(BY_LANG);

/** Labels for a language tag, with the document's own overrides on top. */
export function labelsFor(lang, overrides = {}) {
  const base = BY_LANG[String(lang || 'en').toLowerCase().split('-')[0]] || EN;
  const out = { ...EN, ...base };
  for (const key of LABEL_KEYS) if (typeof overrides?.[key] === 'string') out[key] = overrides[key];
  return out;
}
