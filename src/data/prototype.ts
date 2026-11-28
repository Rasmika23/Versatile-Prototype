/**
 * Versatile.lk prototype dataset.
 * The shapes mirror the planned Sanity content model (spec section 9), so swapping this
 * file for build-time CMS queries is a data-layer change, not a page rewrite.
 * Everything here is SAMPLE content for the stakeholder demo; items marked PENDING need client input.
 */

/* ───────────────────────── Types ───────────────────────── */

export type PlotStatus = 'available' | 'under-offer' | 'sold' | 'hidden';
export type Tenure = 'freehold' | 'leasehold' | 'other';
export type Use = 'villa' | 'boutique-hotel' | 'cafe' | 'surf-retreat' | 'residential' | 'agriculture';
export type Utility = 'electricity' | 'three-phase' | 'mains-water' | 'well';

/** Bespoke SVG scene used in place of photography until the client supplies originals. */
export type SceneKind = 'coast' | 'hillside' | 'paddy' | 'lagoon' | 'ridge' | 'estate' | 'villa' | 'chambers' | 'town' | 'portrait';
export type SceneTone = 'day' | 'dusk' | 'mist' | 'jungle';
export interface Visual {
  scene: SceneKind;
  tone: SceneTone;
  /** Screen-reader description (spec: every image needs one). */
  alt: string;
}

export interface Area {
  slug: string;
  name: string;
  district: string;
  description: string;
  /** Approximate centre on the stylised south-coast map (0–100 x, 0–100 y). */
  mapCentre: { x: number; y: number };
}

export interface Plot {
  title: string;
  slug: string;
  ref: string; // VL-001
  status: PlotStatus;
  area: string; // Area.slug
  /** Approximate pin offset from the area centre; exact pins only if the client approves. */
  pin?: { dx: number; dy: number };
  extentPerches: number;
  priceLkr?: number;
  priceDisplay: 'show' | 'on-request';
  tenure: Tenure;
  suitableFor: Use[];
  beachMetres?: number;
  roadAccess?: string;
  utilities: Utility[];
  highlights: string[];
  description: string;
  photos: Visual[]; // first one is the cover
  videoUrl?: string;
  featured: boolean;
  listedDate: string; // ISO
  landmarks: string[];
}

export interface Project {
  name: string;
  line: string;
  place: string;
  visual: Visual;
  url?: string;
  pending?: boolean;
}

export interface Testimonial {
  quote: string;
  name: string;
  origin: string;
  project: string;
  sample?: boolean;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Stage {
  n: string;
  key: string;
  title: string;
  short: string;
  does: string[];
  receives: string[];
  duration: string;
}

/* ───────────────────────── Site settings ───────────────────────── */

export const SITE = {
  name: 'Versatile',
  tagline: 'Create something that lasts in the South of Sri Lanka.',
  founder: 'Suda',
  phone: '+94777736925',
  phoneDisplay: '+94 77 773 6925',
  whatsapp: '94777736925',
  // PENDING: confirm the business address with the client (spec section 15). None exists on the site today.
  email: 'hello@versatile.lk',
  // Set by the client in CMS settings; no live currency feed (spec section 6).
  usdRate: 300,
  offices: [
    {
      name: 'Matara',
      // PENDING: full street addresses; the current site's two versions differ.
      address: ['Matara office', 'Matara, Southern Province', 'Sri Lanka'],
      mapsQuery: 'Matara, Sri Lanka',
      hours: 'Mon–Fri · 9.00–17.00',
    },
    {
      name: 'Dikwella',
      address: ['Dikwella office', 'Dikwella, Southern Province', 'Sri Lanka'],
      mapsQuery: 'Dikwella, Sri Lanka',
      hours: 'Sat · 9.00–13.00 · or by appointment',
    },
  ],
  social: [] as { label: string; url: string }[], // PENDING: client to confirm profiles
} as const;

/* ───────────────────────── Areas ───────────────────────── */

export const AREAS: Area[] = [
  { slug: 'weligama', name: 'Weligama', district: 'Matara', description: 'A long, gentle surf bay with a busy café strip and quiet lanes behind it.', mapCentre: { x: 22, y: 58 } },
  { slug: 'hiriketiya', name: 'Hiriketiya', district: 'Matara', description: 'A horseshoe bay with surf, jungle-covered hills and a small creative community.', mapCentre: { x: 58, y: 66 } },
  { slug: 'dikwella', name: 'Dikwella', district: 'Matara', description: 'A working town with paddy fields, a lagoon and easy access to the coast road.', mapCentre: { x: 52, y: 60 } },
  { slug: 'tangalle', name: 'Tangalle', district: 'Hambantota', description: 'Wide beaches, lagoons and cooler cinnamon hills further inland.', mapCentre: { x: 82, y: 52 } },
];

/* ───────────────────────── Plots ───────────────────────── */

export const PLOTS: Plot[] = [
  {
    title: 'Hillside plot above Hiriketiya bay',
    slug: 'hiriketiya-hillside-40-perches',
    ref: 'VL-001',
    status: 'available',
    area: 'hiriketiya',
    pin: { dx: 2, dy: -6 },
    extentPerches: 40,
    priceLkr: 48_000_000,
    priceDisplay: 'show',
    tenure: 'freehold',
    suitableFor: ['villa', 'boutique-hotel', 'surf-retreat'],
    beachMetres: 650,
    roadAccess: '4 m gravel road',
    utilities: ['electricity', 'mains-water'],
    highlights: ['Bay view from the upper terrace', 'Title chain reviewed and clear', 'Seven minutes on foot to the surf break', 'Level lower terrace suits a pool'],
    description:
      'A gently terraced hillside plot looking down over Hiriketiya bay. The upper terrace catches the sea breeze and holds an unbroken view of the bay. The lower terrace is level and suits a pool or a studio. Coconut and jak trees line the boundary, and the lanes around it are quiet and residential, yet the cafés and surf break are a short walk away. It is a strong site for a private villa or for four to six boutique rooms.',
    photos: [
      { scene: 'hillside', tone: 'day', alt: 'Terraced hillside plot with the curve of Hiriketiya bay below' },
      { scene: 'coast', tone: 'dusk', alt: 'Sunset over the bay as seen from the upper terrace' },
      { scene: 'ridge', tone: 'mist', alt: 'Morning mist along the plot boundary markers' },
      { scene: 'estate', tone: 'day', alt: 'Mature coconut palms along the eastern boundary' },
      { scene: 'villa', tone: 'dusk', alt: 'Illustrative massing of a villa on the lower terrace' },
    ],
    featured: true,
    listedDate: '2026-11-02',
    landmarks: ['Hiriketiya beach · 650 m', 'Dikwella town · 3 km', 'Coast road (A2) · 1.2 km'],
  },
  {
    title: 'Paddy-view land on the edge of Dikwella',
    slug: 'dikwella-paddy-view-80-perches',
    ref: 'VL-002',
    status: 'available',
    area: 'dikwella',
    pin: { dx: -4, dy: -10 },
    extentPerches: 80,
    priceLkr: 32_000_000,
    priceDisplay: 'show',
    tenure: 'freehold',
    suitableFor: ['villa', 'residential', 'agriculture'],
    beachMetres: 1800,
    roadAccess: '6 m tarred road',
    utilities: ['electricity', 'three-phase', 'well'],
    highlights: ['Open paddy-field outlook to the north', 'Tarred road frontage', 'Three-phase power on site'],
    description:
      'A wide, level half-acre facing open paddy fields on the edge of Dikwella. It has tarred road frontage and three-phase power, so it is ready to build on. The setting is green and quiet, yet the town, the lagoon and the beach are each a few minutes away by tuk-tuk. It suits a family home with a large garden or a small working farm.',
    photos: [
      { scene: 'paddy', tone: 'day', alt: 'Green paddy fields stretching to a line of palms' },
      { scene: 'paddy', tone: 'mist', alt: 'Early mist over the fields north of the plot' },
      { scene: 'town', tone: 'day', alt: 'The tarred road frontage leading into Dikwella' },
      { scene: 'estate', tone: 'mist', alt: 'Palm boundary on the western side' },
    ],
    featured: true,
    listedDate: '2026-10-21',
    landmarks: ['Dikwella town · 1 km', 'Dikwella beach · 1.8 km', 'Matara · 22 km'],
  },
  {
    title: 'Beach-road corner plot, Weligama',
    slug: 'weligama-beach-road-corner-25-perches',
    ref: 'VL-003',
    status: 'under-offer',
    area: 'weligama',
    pin: { dx: 3, dy: 2 },
    extentPerches: 25,
    priceLkr: 62_000_000,
    priceDisplay: 'show',
    tenure: 'freehold',
    suitableFor: ['cafe', 'boutique-hotel'],
    beachMetres: 90,
    roadAccess: 'Main beach road, two frontages',
    utilities: ['electricity', 'three-phase', 'mains-water'],
    highlights: ['Corner site with two road frontages', 'Foot traffic through the whole season', 'Commercial use in keeping with neighbours'],
    description:
      'A compact corner plot on the Weligama beach road with two frontages and the surf bay across the road. It suits a café or restaurant on the ground floor with a few rooms above. The plot is under offer, but Suda can tell you about similar commercial sites along the bay.',
    photos: [
      { scene: 'coast', tone: 'day', alt: 'Weligama bay across the beach road from the plot' },
      { scene: 'town', tone: 'dusk', alt: 'Evening on the café strip near the corner site' },
      { scene: 'villa', tone: 'day', alt: 'Illustrative café frontage on the corner' },
    ],
    featured: true,
    listedDate: '2026-11-10',
    landmarks: ['Weligama surf beach · 90 m', 'Weligama station · 800 m', 'Mirissa · 6 km'],
  },
  {
    title: 'Coconut estate parcel, Tangalle hills',
    slug: 'tangalle-coconut-estate-160-perches',
    ref: 'VL-004',
    status: 'available',
    area: 'tangalle',
    pin: { dx: -3, dy: -14 },
    extentPerches: 160,
    priceDisplay: 'on-request',
    tenure: 'leasehold',
    suitableFor: ['surf-retreat', 'villa', 'agriculture'],
    beachMetres: 2600,
    roadAccess: '3 m concrete lane',
    utilities: ['electricity', 'well'],
    highlights: ['A full acre of mature coconut', 'Long lease, terms open to discussion', 'Cool hill breeze; ten minutes to the beach'],
    description:
      'A full acre of mature coconut on the hills behind Tangalle. It is shaded, private and calm, and big enough for a retreat of cabins around a yoga shala or for one villa with a generous garden. It is offered on a long lease; Suda will explain how the lease is structured and what overseas buyers can hold.',
    photos: [
      { scene: 'estate', tone: 'day', alt: 'Rows of mature coconut palms across the parcel' },
      { scene: 'hillside', tone: 'mist', alt: 'View south towards the coast from the high corner' },
      { scene: 'lagoon', tone: 'dusk', alt: 'Rekawa lagoon a short drive from the estate' },
      { scene: 'estate', tone: 'jungle', alt: 'Shaded understorey near the spring-fed well' },
    ],
    featured: false,
    listedDate: '2026-09-30',
    landmarks: ['Tangalle beach · 2.6 km', 'Rekawa lagoon · 6 km', 'Tangalle town · 3 km'],
  },
  {
    title: 'Lagoon-edge land, Dikwella south',
    slug: 'dikwella-lagoon-edge-45-perches',
    ref: 'VL-005',
    status: 'sold',
    area: 'dikwella',
    pin: { dx: 5, dy: 4 },
    extentPerches: 45,
    priceLkr: 27_000_000,
    priceDisplay: 'show',
    tenure: 'freehold',
    suitableFor: ['villa', 'surf-retreat'],
    beachMetres: 400,
    roadAccess: '4 m gravel road',
    utilities: ['electricity', 'well'],
    highlights: ['Lagoon frontage', 'Birdlife and evening light', 'Walk to the beach'],
    description:
      'A plot with lagoon frontage at the southern edge of Dikwella, now sold. The page stays live so that links already shared keep working, and it points visitors to similar plots.',
    photos: [
      { scene: 'lagoon', tone: 'day', alt: 'Still lagoon water fringed with mangroves' },
      { scene: 'lagoon', tone: 'dusk', alt: 'The lagoon at dusk from the plot edge' },
      { scene: 'coast', tone: 'mist', alt: 'The beach a short walk from the lagoon' },
    ],
    featured: false,
    listedDate: '2026-06-01',
    landmarks: ['Dikwella beach · 400 m', 'Dikwella town · 2 km'],
  },
  {
    title: 'Ocean ridge, Hiriketiya east',
    slug: 'hiriketiya-ocean-ridge-60-perches',
    ref: 'VL-006',
    status: 'available',
    area: 'hiriketiya',
    pin: { dx: 7, dy: -3 },
    extentPerches: 60,
    priceDisplay: 'on-request',
    tenure: 'freehold',
    suitableFor: ['boutique-hotel', 'villa'],
    beachMetres: 900,
    roadAccess: '4 m concrete road (approved)',
    utilities: ['electricity', 'mains-water'],
    highlights: ['Open ocean horizon to the south-east', 'Slope suits terraced rooms', 'Access road approved and concreted'],
    description:
      'A ridge-top plot east of Hiriketiya with an open view of the ocean. The slope lends itself to terraced rooms that each get the view, which makes it a natural site for a small boutique hotel. The access road has been approved and concreted, so construction traffic is straightforward.',
    photos: [
      { scene: 'ridge', tone: 'dusk', alt: 'Ridge-top plot looking out over the ocean' },
      { scene: 'coast', tone: 'day', alt: 'The eastern headland below the ridge' },
      { scene: 'hillside', tone: 'jungle', alt: 'Jungle slope on the northern boundary' },
      { scene: 'villa', tone: 'mist', alt: 'Illustrative terraced rooms stepping down the slope' },
    ],
    featured: false,
    listedDate: '2026-11-15',
    landmarks: ['Hiriketiya beach · 900 m', 'Dikwella town · 4 km'],
  },
  {
    // Status "hidden": not built as a page; its URL redirects to /land (spec section 6, status rules).
    title: 'Inland garden plot, Weligama',
    slug: 'weligama-inland-garden-30-perches',
    ref: 'VL-007',
    status: 'hidden',
    area: 'weligama',
    extentPerches: 30,
    priceLkr: 19_000_000,
    priceDisplay: 'show',
    tenure: 'freehold',
    suitableFor: ['residential'],
    utilities: ['electricity'],
    highlights: [],
    description: 'Hidden listing used to demonstrate the redirect rule.',
    photos: [{ scene: 'estate', tone: 'day', alt: 'Garden plot' }],
    featured: false,
    listedDate: '2026-05-01',
    landmarks: [],
  },
];

/* ───────────────────────── Projects, testimonials, FAQ ───────────────────────── */

export const PROJECTS: Project[] = [
  {
    name: 'The Green Chambers',
    line: 'A garden-wrapped stay and working chambers, designed and built by Versatile.',
    place: 'Southern Province',
    visual: { scene: 'chambers', tone: 'day', alt: 'Low green-roofed chambers set in a tropical garden' },
  },
  {
    name: 'Suwagiri',
    line: 'A hillside venture taken from land search to opening day.',
    place: 'Southern hills',
    visual: { scene: 'hillside', tone: 'mist', alt: 'Misty hillside with terraced planting' },
    pending: true, // PENDING: photos and link from client
  },
  {
    name: 'Timeless Tropics',
    line: 'A tropical retreat built around mature trees and open verandas.',
    place: 'South coast',
    visual: { scene: 'villa', tone: 'jungle', alt: 'Open-sided villa among palms at dusk' },
    pending: true,
  },
];

// Only one testimonial exists on the current site; the others are SAMPLE placeholders until the client supplies more.
export const TESTIMONIALS: Testimonial[] = [
  {
    quote: 'Suda handled the title search, the company set-up and the permits while we were still in Zurich. When we landed, we had land we could build on and no surprises.',
    name: 'Anna & Marc',
    origin: 'Switzerland',
    project: 'Villa, Hiriketiya',
    sample: true,
  },
  {
    quote: 'Having a lawyer who also builds made all the difference. He told us which plots to walk away from, and why.',
    name: 'Daniel R.',
    origin: 'United Kingdom',
    project: 'Boutique hotel, Tangalle',
    sample: true,
  },
  {
    quote: 'We are Sri Lankan, but after twenty years in Melbourne we didn’t know the process any more. One WhatsApp thread, every document explained.',
    name: 'Nadeesha & Kumar',
    origin: 'Australia',
    project: 'Family home, Dikwella',
    sample: true,
  },
];

export const STAGES: Stage[] = [
  {
    n: '01', key: 'feasibility', title: 'Feasibility',
    short: 'Test the idea against the land, the law and the budget before anything is signed.',
    does: ['Clarifies what you want to build and how you want to own it', 'Checks zoning, coastal setbacks and what each area permits', 'Outlines a realistic budget and timeline'],
    receives: ['A written feasibility note', 'A shortlist of suitable areas or plots', 'A recommended ownership structure'],
    duration: '1–2 weeks',
  },
  {
    n: '02', key: 'acquisition', title: 'Acquisition',
    short: 'Title checks, negotiation and a clean, notarised transfer.',
    does: ['Searches the title chain and survey plans', 'Negotiates price and terms on your behalf', 'Drafts and notarises the deed or lease'],
    receives: ['A title report in plain English', 'The executed deed or lease', 'Registration at the land registry'],
    duration: '3–8 weeks',
  },
  {
    n: '03', key: 'permits', title: 'Permits',
    short: 'Every approval your project needs, in the right order.',
    does: ['Company incorporation and BOI or local approvals as needed', 'Building plans approval with the local authority', 'Coast Conservation and environmental clearances'],
    receives: ['All approvals on file', 'A permit tracker you can follow', 'A clear go-ahead to build'],
    duration: '6–16 weeks',
  },
  {
    n: '04', key: 'development', title: 'Development',
    short: 'Architects, builders and suppliers, managed by someone accountable.',
    does: ['Introduces vetted architects and contractors', 'Reviews contracts and stage payments', 'Visits the site and reports progress'],
    receives: ['Signed contracts that protect you', 'Regular progress reports with photos', 'Snag list and handover'],
    duration: '6–18 months',
  },
  {
    n: '05', key: 'operation', title: 'Operation',
    short: 'Licences, staff contracts and compliance, so the venture can open and keep running.',
    does: ['Tourism and trade licences', 'Employment contracts and payroll compliance', 'Ongoing company secretarial work'],
    receives: ['A licensed, compliant business', 'Annual returns filed on time', 'One adviser on call'],
    duration: 'Ongoing',
  },
];

// DRAFT answers for the demo. Spec: the client writes final answers because they are legal in nature.
export const FAQ: FaqItem[] = [
  { q: 'Can a foreigner buy land in Sri Lanka?', a: 'In most cases foreign individuals cannot hold freehold land directly, but there are lawful routes, such as long leases and certain company structures. Suda will explain which route fits your plans and your nationality before you commit to anything.' },
  { q: 'How do you check that a title is clean?', a: 'We trace the title chain back through the land registry, compare it against the survey plan and check for encumbrances, disputes or claims. You receive a written report in plain English.' },
  { q: 'Do you own the plots listed on this site?', a: 'Plots are listed on behalf of owners, and each one is reviewed before it appears here. The reference code (for example VL-001) links every plot to our own file.' },
  { q: 'Can I start the process from overseas?', a: 'Yes. Most clients begin on WhatsApp and video calls. Documents can be signed through a power of attorney, so you only need to travel when you want to.' },
  { q: 'What do your services cost?', a: 'Fees depend on the stages you need. After a first conversation you receive a written fee proposal for each stage, so there are no open-ended bills.' },
  { q: 'How long does a typical purchase take?', a: 'A straightforward acquisition usually takes three to eight weeks from agreeing a price to registration. Permits and building take longer, and we give you a realistic timeline at the feasibility stage.' },
  { q: 'Do you work only in the South?', a: 'Our offices are in Matara and Dikwella, and most of our work is between Weligama and Tangalle. We can advise on other areas case by case.' },
];

export const CREDENTIALS = ['Attorney-at-Law', 'Notary Public', 'Registered Company Secretary', '12+ years at the Bar'];

export const PRACTICE_AREAS = [
  { title: 'Land & conveyancing', body: 'Title searches, deeds, leases and registration.' },
  { title: 'Company formation', body: 'Incorporation, BOI approvals and company secretarial work.' },
  { title: 'Permits & approvals', body: 'Local authority, Coast Conservation and environmental clearances.' },
  { title: 'Investment structuring', body: 'Ownership routes for foreign and diaspora investors.' },
  { title: 'Contracts & disputes', body: 'Construction contracts, stage payments and dispute resolution.' },
  { title: 'Notarial services', body: 'Attestation, powers of attorney and certified documents.' },
];

// PENDING: confirm exact qualifications, registrations and languages from the current profile page.
export const QUALIFICATIONS = ['Attorney-at-Law, Supreme Court of Sri Lanka', 'Notary Public', 'Registered Company Secretary', 'Commissioner for Oaths'];
export const LANGUAGES = ['Sinhala', 'English'];

export const VALUES = [
  { title: 'Protect investors', body: 'Every plot, contract and permit is checked by a lawyer before you sign.' },
  { title: 'Preserve local values', body: 'Projects that respect the villages, people and craft of the South.' },
  { title: 'Conserve natural resources', body: 'Building that keeps the trees, the water and the coastline healthy.' },
];

/* ───────────────────────── Labels & helpers ───────────────────────── */

export const USE_LABEL: Record<Use, string> = {
  villa: 'Villa',
  'boutique-hotel': 'Boutique hotel',
  cafe: 'Cafe or restaurant',
  'surf-retreat': 'Surf or retreat',
  residential: 'Residential',
  agriculture: 'Agriculture',
};
export const TENURE_LABEL: Record<Tenure, string> = { freehold: 'Freehold', leasehold: 'Leasehold', other: 'Other' };
export const STATUS_LABEL: Record<PlotStatus, string> = { available: 'Available', 'under-offer': 'Under offer', sold: 'Sold', hidden: 'Hidden' };
export const UTILITY_LABEL: Record<Utility, string> = { electricity: 'Mains electricity', 'three-phase': 'Three-phase', 'mains-water': 'Mains water', well: 'Well' };

export const PERCH_M2 = 25.29;
export const PERCHES_PER_ACRE = 160;

const nf = new Intl.NumberFormat('en-GB');
export const fmt = (n: number) => nf.format(n);
export const toM2 = (perches: number) => Math.round(perches * PERCH_M2);
export const toAcres = (perches: number) => perches / PERCHES_PER_ACRE;

export const publicPlots = () => PLOTS.filter((p) => p.status !== 'hidden');
export const areaOf = (p: Plot) => AREAS.find((a) => a.slug === p.area)!;
export const plotUrl = (p: Plot) => `/land/${p.slug}`;

export function extentText(p: Plot) {
  const ac = toAcres(p.extentPerches);
  return `${p.extentPerches} perches (${fmt(toM2(p.extentPerches))} m²${ac >= 0.25 ? `, ${+ac.toFixed(2)} acre${ac === 1 ? '' : 's'}` : ''})`;
}

export function priceText(p: Plot) {
  if (p.priceDisplay === 'on-request' || !p.priceLkr) return { short: 'Price on request', lkr: 'Price on request', usd: '', perPerch: '' };
  const m = p.priceLkr / 1_000_000;
  return {
    short: `LKR ${+m.toFixed(1)}M`,
    lkr: `LKR ${fmt(p.priceLkr)}`,
    usd: `≈ USD ${fmt(Math.round(p.priceLkr / SITE.usdRate / 1000) * 1000)} approx.`,
    perPerch: `LKR ${fmt(Math.round(p.priceLkr / p.extentPerches))} per perch`,
  };
}

export const distanceText = (m?: number) => (m == null ? '—' : m >= 1000 ? `${+(m / 1000).toFixed(1)} km` : `${m} m`);

/** WhatsApp link with the message pre-filled for the page (spec section 10). */
export function waLink(plot?: Plot, pageUrl?: string, custom?: string) {
  const text = plot
    ? `Hi Suda, I am interested in plot ${plot.ref} (${areaOf(plot).name}, ${plot.extentPerches} perches).${pageUrl ? ` ${pageUrl}` : ''}`
    : custom ?? 'Hi Suda, I found Versatile.lk and would like to talk about a project in the South.';
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function similarPlots(p: Plot, n = 3) {
  return publicPlots()
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({
      o,
      score: (o.area === p.area ? 3 : 0) + o.suitableFor.filter((u) => p.suitableFor.includes(u)).length - (o.status === 'sold' ? 5 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.o);
}

export function featuredPlots(n = 3) {
  const live = publicPlots().filter((p) => p.status !== 'sold');
  const flagged = live.filter((p) => p.featured);
  const pool = flagged.length ? flagged : [...live].sort((a, b) => b.listedDate.localeCompare(a.listedDate));
  return pool.slice(0, n);
}

export const COUNTRY_CODES: { iso: string; name: string; dial: string; flag: string }[] = [
  { iso: 'LK', name: 'Sri Lanka', dial: '+94', flag: '🇱🇰' },
  { iso: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { iso: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { iso: 'CH', name: 'Switzerland', dial: '+41', flag: '🇨🇭' },
  { iso: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { iso: 'NL', name: 'Netherlands', dial: '+31', flag: '🇳🇱' },
  { iso: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { iso: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '+971', flag: '🇦🇪' },
  { iso: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬' },
  { iso: 'IN', name: 'India', dial: '+91', flag: '🇮🇳' },
  { iso: 'AT', name: 'Austria', dial: '+43', flag: '🇦🇹' },
  { iso: 'BE', name: 'Belgium', dial: '+32', flag: '🇧🇪' },
  { iso: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { iso: 'DK', name: 'Denmark', dial: '+45', flag: '🇩🇰' },
  { iso: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹' },
  { iso: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵' },
  { iso: 'MV', name: 'Maldives', dial: '+960', flag: '🇲🇻' },
  { iso: 'NZ', name: 'New Zealand', dial: '+64', flag: '🇳🇿' },
  { iso: 'NO', name: 'Norway', dial: '+47', flag: '🇳🇴' },
  { iso: 'QA', name: 'Qatar', dial: '+974', flag: '🇶🇦' },
  { iso: 'RU', name: 'Russia', dial: '+7', flag: '🇷🇺' },
  { iso: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦' },
  { iso: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸' },
  { iso: 'SE', name: 'Sweden', dial: '+46', flag: '🇸🇪' },
];
