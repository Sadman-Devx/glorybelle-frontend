/* =============================================================================
   Texts the shop owner can change in the admin panel ("Contenuti del sito").
   A blank admin field — or an API that cannot be reached — falls back to the
   defaults below, so the storefront never shows an empty section.
   ============================================================================= */
import { ATELIER_STEPS, ATELIER_TYPES, type AtelierType } from './atelier';
import { CONTACT_EMAIL, CONTACT_PHONE } from './siteConfig';

export interface SiteSettingsData {
  contact_email: string;
  contact_phone: string;
  contact_hours: string;
  /** With country code; blank = the floating button leads to the contact page. */
  whatsapp_number: string;
  announcements: string[];
  /* Seller identification: published only when the owner has filled it in. */
  legal_name: string;
  registered_address: string;
  vat_number: string;
  rea_number: string;
  share_capital: string;
  pec: string;
  return_address: string;
}

export const COMPANY_FIELDS = [
  { key: 'legal_name', label: 'Ragione sociale', max: 200 },
  { key: 'registered_address', label: 'Sede legale', max: 300 },
  { key: 'vat_number', label: 'P. IVA', max: 30 },
  { key: 'rea_number', label: 'REA', max: 60 },
  { key: 'share_capital', label: 'Capitale sociale', max: 60 },
  { key: 'pec', label: 'PEC', max: 254 },
] as const;

/** "Label: value" for every company detail that has been entered. */
export function companyDetails(settings: SiteSettingsData) {
  return COMPANY_FIELDS.filter((field) => settings[field.key]).map((field) => ({
    key: field.key,
    label: field.label,
    value: settings[field.key],
  }));
}

export interface AboutValue {
  title: string;
  text: string;
}

export interface AboutData {
  title: string;
  lead: string;
  /** Plain text; a blank line starts a new paragraph. */
  story: string;
  values: AboutValue[];
  image_url: string;
  image_alt: string;
}

export const DEFAULT_SETTINGS: SiteSettingsData = {
  contact_email: CONTACT_EMAIL,
  contact_phone: CONTACT_PHONE,
  contact_hours: 'Lun – Sab, 9:00 – 19:00',
  whatsapp_number: '',
  legal_name: '',
  registered_address: '',
  vat_number: '',
  rea_number: '',
  share_capital: '',
  pec: '',
  return_address: '',
  announcements: [
    'Artigianato italiano dal 1987 — Ogni pezzo racconta una storia',
    'Spedizione assicurata gratuita in tutta Italia',
    'Certificato di autenticità incluso con ogni acquisto',
  ],
};

export const DEFAULT_ABOUT: AboutData = {
  title: 'Gioielli italiani, fatti a mano dal 1987',
  lead: "GLORYBELLE nasce dalla passione per l'arte orafa italiana: pezzi pensati per durare, da indossare ogni giorno e da tramandare.",
  story: [
    'Dal 1987 lavoriamo con una convinzione semplice: un gioiello è fatto per accompagnare una vita, non una stagione. Per questo ogni creazione GLORYBELLE nasce da un disegno attento, prende forma tra le mani di artigiani italiani e passa attraverso ogni passaggio — dalla fusione del metallo alla rifinitura finale — con la stessa cura.',
    "Scegliamo con attenzione i materiali: oro 18K e argento 925, insieme a pietre di cui conosciamo l'origine. Ci piace che chi indossa un nostro gioiello sappia da dove viene e come è stato fatto.",
    'Che tu stia cercando un regalo, un anniversario da celebrare o un pezzo da sentire davvero tuo, siamo qui per aiutarti a trovarlo — o a crearlo insieme, nel nostro Atelier.',
  ].join('\n\n'),
  values: [
    {
      title: 'Fatto a mano',
      text: 'Ogni gioiello è realizzato a mano da artigiani italiani, dalla selezione dei materiali alla rifinitura finale.',
    },
    {
      title: 'Materiali tracciabili',
      text: 'Oro 18K, argento 925 e pietre di cui conosciamo la provenienza: perché un gioiello bello deve anche essere trasparente.',
    },
    {
      title: 'Garanzia di autenticità',
      text: 'Ogni pezzo è accompagnato da un certificato di autenticità, con spedizione assicurata e reso gratuito entro 30 giorni.',
    },
  ],
  image_url: '',
  image_alt: '',
};

export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

/** Chat link, or `null` until a usable number has been saved. */
export function whatsappHref(number: string): string | null {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const greeting = encodeURIComponent('Buongiorno, vorrei un consiglio su un gioiello GLORYBELLE.');
  return `https://wa.me/${digits}?text=${greeting}`;
}

export function withSettingsDefaults(data?: Partial<SiteSettingsData> | null): SiteSettingsData {
  return {
    contact_email: data?.contact_email || DEFAULT_SETTINGS.contact_email,
    contact_phone: data?.contact_phone || DEFAULT_SETTINGS.contact_phone,
    contact_hours: data?.contact_hours || DEFAULT_SETTINGS.contact_hours,
    whatsapp_number: data?.whatsapp_number || '',
    legal_name: data?.legal_name || '',
    registered_address: data?.registered_address || '',
    vat_number: data?.vat_number || '',
    rea_number: data?.rea_number || '',
    share_capital: data?.share_capital || '',
    pec: data?.pec || '',
    return_address: data?.return_address || '',
    announcements: data?.announcements?.length ? data.announcements : DEFAULT_SETTINGS.announcements,
  };
}

export function withAboutDefaults(data?: Partial<AboutData> | null): AboutData {
  return {
    title: data?.title || DEFAULT_ABOUT.title,
    lead: data?.lead || DEFAULT_ABOUT.lead,
    story: data?.story || DEFAULT_ABOUT.story,
    values: data?.values?.length ? data.values : DEFAULT_ABOUT.values,
    image_url: data?.image_url || '',
    image_alt: data?.image_alt || '',
  };
}

export interface HomeCraftData {
  eyebrow: string;
  title: string;
  text: string;
  button_label: string;
  image_url: string;
  image_alt: string;
}

export const DEFAULT_HOME_CRAFT: HomeCraftData = {
  eyebrow: 'La Nostra Arte',
  title: 'Tradizione Artigianale',
  text: 'Ogni gioiello GLORYBELLE nasce dalla passione e dalla maestria di artigiani italiani. Dalla selezione dei materiali più pregiati alla rifinitura finale, ogni passaggio è curato nei minimi dettagli per creare pezzi che durano per sempre.',
  button_label: 'Scopri di più',
  image_url: '',
  image_alt: '',
};

export function withHomeCraftDefaults(data?: Partial<HomeCraftData> | null): HomeCraftData {
  return {
    eyebrow: data?.eyebrow || DEFAULT_HOME_CRAFT.eyebrow,
    title: data?.title || DEFAULT_HOME_CRAFT.title,
    text: data?.text || DEFAULT_HOME_CRAFT.text,
    button_label: data?.button_label || DEFAULT_HOME_CRAFT.button_label,
    image_url: data?.image_url || '',
    image_alt: data?.image_alt || '',
  };
}

export type AtelierSlug = 'anelli' | 'collane' | 'orecchini';

export interface AtelierTypeText {
  title: string;
  lead: string;
  cta: string;
  metals: string;
  stones: string;
  customisation: string;
}

export interface AtelierStep {
  title: string;
  text: string;
}

/** As stored: every blank field falls back to the text in `lib/atelier.ts`. */
export interface AtelierData {
  title: string;
  lead: string;
  types: Record<AtelierSlug, AtelierTypeText>;
  steps: AtelierStep[];
}

export const DEFAULT_ATELIER_HEADER = {
  title: 'Crea il tuo gioiello',
  lead: 'Un gioiello pensato solo per te: scegli il tipo, noi lo disegniamo con te e lo realizziamo a mano.',
};

export function atelierTypeDefaults(type: AtelierType): AtelierTypeText {
  const [metals, stones, customisation] = type.options.map((option) => option.values);
  return { title: type.title, lead: type.lead, cta: type.cta, metals, stones, customisation };
}

export function withAtelierDefaults(data?: Partial<AtelierData> | null) {
  const types: AtelierType[] = ATELIER_TYPES.map((type) => {
    const saved = data?.types?.[type.slug as AtelierSlug];
    const [metals, stones, customisation] = type.options;
    return {
      ...type,
      title: saved?.title || type.title,
      lead: saved?.lead || type.lead,
      cta: saved?.cta || type.cta,
      options: [
        { ...metals, values: saved?.metals || metals.values },
        { ...stones, values: saved?.stones || stones.values },
        { ...customisation, values: saved?.customisation || customisation.values },
      ],
    };
  });
  return {
    title: data?.title || DEFAULT_ATELIER_HEADER.title,
    lead: data?.lead || DEFAULT_ATELIER_HEADER.lead,
    types,
    steps: ATELIER_STEPS.map((step, index) => ({
      title: data?.steps?.[index]?.title || step.title,
      text: data?.steps?.[index]?.text || step.text,
    })),
  };
}

/** As stored: a blank section keeps the built-in text (which contains links). */
export interface ShippingData {
  title: string;
  lead: string;
  shipping_text: string;
  returns_text: string;
  return_steps: string[];
  custom_text: string;
  warranty_text: string;
}

export const BLANK_SHIPPING: ShippingData = {
  title: '',
  lead: '',
  shipping_text: '',
  returns_text: '',
  return_steps: [],
  custom_text: '',
  warranty_text: '',
};

/** Plain-text copy of the built-in page, shown as hints in the admin panel. */
export const DEFAULT_SHIPPING: ShippingData = {
  title: 'Spedizioni e resi',
  lead: 'Vogliamo che il tuo gioiello arrivi in sicurezza e che tu sia sempre sicuro della tua scelta.',
  shipping_text:
    'La spedizione assicurata è gratuita in tutta Italia. Ogni gioiello viene imballato con cura e spedito con assicurazione, così è protetto per tutto il viaggio.',
  returns_text:
    'Se il gioiello non ti convince, puoi restituirlo gratuitamente entro 30 giorni dalla consegna.',
  return_steps: [
    "Contattaci indicando il numero d'ordine e il motivo del reso.",
    'Ti spiegheremo come preparare e spedire il pacco.',
    'Restituisci il gioiello nelle condizioni originali, con la confezione e il certificato di autenticità.',
    'Una volta verificato il reso, ti rimborsiamo con lo stesso metodo di pagamento.',
  ],
  custom_text:
    'I gioielli creati su misura nel nostro Atelier sono realizzati appositamente per te e, per legge, non rientrano nel diritto di recesso.',
  warranty_text:
    'Ogni gioiello GLORYBELLE è accompagnato da un certificato di autenticità. Se riscontri un difetto di fabbricazione, scrivici: ci occuperemo noi di trovare la soluzione migliore.',
};

/** Plain text to paragraphs: a blank line starts a new one. */
export function paragraphs(text: string): string[] {
  return text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
}

export interface TermsData {
  /** Blank = DEFAULT_TERMS. Paragraphs split by blank lines; "## " starts a heading. */
  body: string;
  updated_at: string | null;
}
