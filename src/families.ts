import type { Style } from './geometry';

/** Objects grouped by what they are for (user: "better organization … combining them if they
 *  have similar purposes, like keychains, signs"). Each style is one "type" inside a family. */
export interface Family { key: string; label: string; blurb: string; types: [Style, string][] }

export const FAMILIES: Family[] = [
  { key: 'signs', label: 'Signs', blurb: 'Words to stand on a table, a desk or a shelf, or to point the way.',
    types: [['sign', 'Table sign'], ['duo', 'Two fonts'], ['standee', 'Desk stand'], ['arrow', 'Arrow'], ['trophy', 'Award']] },
  { key: 'keychains', label: 'Keychains', blurb: 'Small things to carry, hang or give: name tags, logos, round badges.',
    types: [['keychain', 'Keychain'], ['medallion', 'Round badge']] },
  { key: 'letters', label: '3D letters', blurb: 'Bold standing letters and words, each with its own surface.',
    types: [['stack', 'Bold stack'], ['stepped', 'Stepped'], ['ramp', 'Ramp'], ['topo', 'Contour layers'], ['facet', 'Faceted'], ['pyramid', 'Pyramids']] },
  { key: 'wall', label: 'Wall art', blurb: 'Patterned pieces to hang: flowers made of letters, pin art and line tiles.',
    types: [['flower', 'Letter flower'], ['pins', 'Pin art'], ['lines', 'Line letters']] },
  { key: 'planters', label: 'Planters', blurb: 'Pots and trays for moss, succulents and small plants.',
    types: [['planter', 'Letter planter'], ['terrace', 'Terrace tray']] },
  { key: 'home', label: 'Home decor', blurb: 'Bigger pieces for the home: a table lamp, a sculpture, a book sleeve.',
    types: [['lamp', 'Table lamp'], ['sculpture', 'Ribbon sculpture'], ['book', 'Book sleeve']] },
  { key: 'molds', label: 'Molds', blurb: 'Print a mold, then cast concrete, plaster, wax or soap.',
    types: [['concrete', 'Concrete letters'], ['tile', 'Tiles'], ['mold', 'Candles']] },
];

export const familyOf = (s: Style): Family => FAMILIES.find((f) => f.types.some(([t]) => t === s)) ?? FAMILIES[0];
export const typeName = (s: Style): string => familyOf(s).types.find(([t]) => t === s)?.[1] ?? s;
