export type Variant = {
  index: string;
  name: string;
  subtitle: string;
  note: string;
  description: string;
  detail: string;
  abv: string;
  rest: string;
  bg: string;
  ink: string;
  glass: string;
  liquid: string;
  accent: string;
  numeral: string;
};

export const VARIANTS: Variant[] = [
  {
    index: "01",
    name: "Blanco",
    subtitle: "Plata — Unrested",
    note: "Crushed stone / white pepper / raw agave",
    description:
      "Distilled and rested forty days in steel. Nothing to hide behind — pure highland agave, cut with volcanic spring water.",
    detail: "Highlands · 100% Blue Weber · Steel rested",
    abv: "40% ALC / VOL",
    rest: "RESTED 40 DAYS",
    bg: "#F2ECE0",
    ink: "#14120D",
    glass: "#E8E2D2",
    liquid: "#EFE8D6",
    accent: "#33473A",
    numeral: "I",
  },
  {
    index: "02",
    name: "Reposado",
    subtitle: "Rested — 8 Months",
    note: "Baked agave / vanilla husk / dry oak",
    description:
      "Eight months in once-used American oak. The agave softens, the wood whispers. Amber arrives without weight.",
    detail: "Ex-bourbon oak · 8 months · Single estate",
    abv: "40% ALC / VOL",
    rest: "RESTED 8 MONTHS",
    bg: "#E4D3AC",
    ink: "#1E1A12",
    glass: "#D9B96A",
    liquid: "#C98F2E",
    accent: "#9E5B3C",
    numeral: "II",
  },
  {
    index: "03",
    name: "Añejo",
    subtitle: "Aged — 18 Months",
    note: "Dark honey / cacao / smoked cedar",
    description:
      "Eighteen months in French oak. Slow oxidation, deep colour. For after midnight — poured neat, no ice, no apology.",
    detail: "French oak · 18 months · Limited casks",
    abv: "42% ALC / VOL",
    rest: "AGED 18 MONTHS",
    bg: "#1E2A22",
    ink: "#F2ECE0",
    glass: "#4A3A1E",
    liquid: "#8A4E1A",
    accent: "#D3B06A",
    numeral: "III",
  },
  {
    index: "04",
    name: "Extra Añejo",
    subtitle: "Reserva — 36 Months",
    note: "Fig / leather / ember / eternity",
    description:
      "Three years in cognac-seasoned oak. Our rarest reserve. Fewer than two thousand bottles per vintage, numbered by hand.",
    detail: "Cognac cask · 36 months · Nº 001–2000",
    abv: "43% ALC / VOL",
    rest: "RESERVA 36 MONTHS",
    bg: "#0B0A08",
    ink: "#E9DFC9",
    glass: "#2A1D10",
    liquid: "#5E2E12",
    accent: "#C07A2E",
    numeral: "IV",
  },
];

export const MAKING_STAGES = [
  {
    n: "01",
    title: "Agave",
    sub: "Blue Weber · 7 years",
    copy: "Seven years in volcanic soil. The piña swells to eighty kilos — starch dense, sugar patient.",
    asset: "AGAVE FIELD — IMAGE PLACEHOLDER",
  },
  {
    n: "02",
    title: "Harvest",
    sub: "Jimador · single cut",
    copy: "Cut by hand at dawn, before the heat lifts the sugars. No machines. Six jimadores, one estate.",
    asset: "HARVEST — IMAGE PLACEHOLDER",
  },
  {
    n: "03",
    title: "Cook",
    sub: "Stone oven · 72 hours",
    copy: "Slow-roasted in masonry ovens for three days. Caramelisation without smoke — honey, not fire.",
    asset: "STONE OVEN — IMAGE PLACEHOLDER",
  },
  {
    n: "04",
    title: "Distil",
    sub: "Copper pot · twice",
    copy: "Double-distilled in copper alembics. Heads and tails cut wide — we keep only the heart.",
    asset: "COPPER STILL — IMAGE PLACEHOLDER",
  },
  {
    n: "05",
    title: "Rest",
    sub: "Oak · time",
    copy: "Steel, bourbon oak, French oak, cognac cask. Each expression waits its own appointed time.",
    asset: "BARREL ROOM — IMAGE PLACEHOLDER",
  },
  {
    n: "06",
    title: "Bottle",
    sub: "Numbered · sealed",
    copy: "Blended in small batches, bottled at the hacienda, numbered by hand. Nothing leaves unready.",
    asset: "BOTTLING — IMAGE PLACEHOLDER",
  },
];
