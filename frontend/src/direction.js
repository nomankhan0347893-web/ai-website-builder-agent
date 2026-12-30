const photos = {
  cafe: "1442512595331-e89e73853f31 1501339847302-ac426a4a7cbb 1447933601403-0c6688de566e 1509042239860-f550ce710b93 1495474472287-4d71bcdd2085 1514432324607-a09d9b4aefdd 1497935586351-b67a49e012bf 1517701604599-bb29b565090c",
  latte:
    "1541167760496-1628856ab772 1461023058943-07fcbe16d735 1570968915860-54d5c301fa9f",
  brew: "1495474472287-4d71bcdd2085 1511537190424-bbbab87ac5eb",
  tea: "1544787219-7f47ccb76574 1564890369478-c89ca6d9cde9",
  bakery:
    "1509440159596-0249088772ff 1555507036-ab1f4038808a 1551024506-0bccd828d307 1578985545062-69928b1d9587 1486427944299-d1955d23e34d",
  food: "1414235077428-338989a2e8c0 1517248135467-4c7edcad34c4 1476224203421-9ac39bcb3327 1555939594-58d7cb561ad1 1504674900247-0877df9cc836 1512621776951-a57141f2eefd 1473093295043-cdd812d0e601 1565299624946-b28f40a0ae38",
  business:
    "1497366811353-6870744d04b2 1497366754035-f200968a6e72 1521737711867-e3b97375f902 1552664730-d307ca884978 1454165804606-c3d57bc86b40 1553877522-43269d4ea984",
  tech: "1551288049-bebda4e38f71 1461749280684-dccba630e2f6 1498050108023-c5249f4df085 1555066931-4365d14bab8c 1518770660439-4636190af475 1516321318423-f06f85e504b3",
  design:
    "1542744173-8e7e53415bb0 1561070791-2526d30994b5 1500530855697-b586d89ba3ee 1497366754035-f200968a6e72 1558655146-d09347e92766",
  shop: "1441986300917-64674bd600d8 1483985988355-763728e1935b 1523275335684-37898b6baf30 1542291026-7eec264c27ff 1526170375885-4d8ecf77b99f 1490481651871-ab68de25d43d",
  travel:
    "1470770841072-f978cf4d019e 1464822759023-fed622ff2c3b 1476514525535-07fb3b4ae5f1 1488646953014-85cb44e25828 1500534623283-312aade485b7",
  fitness:
    "1534438327276-14e5300c3a48 1517836357463-d25dfeac3438 1518611012118-696072aa579a",
  home: "1600210492486-724fe5c67fb0 1600607687920-4e2a09cf159d 1600585154340-be6161a56a0c",
  pizza: "1565299624946-b28f40a0ae38",
  pasta: "1473093295043-cdd812d0e601",
  salad: "1512621776951-a57141f2eefd",
  cake: "1578985545062-69928b1d9587 1486427944299-d1955d23e34d",
};
const groups = {
  Restaurant: "food",
  Portfolio: "design",
  Business: "business",
  Blog: "travel",
  SaaS: "tech",
  Store: "shop",
};
export const layouts = [
  "Panorama",
  "Split",
  "Gallery",
  "Bento",
  "Editorial",
  "Arch",
];
const colors = [
  "#006858",
  "#aa3c24",
  "#2948bb",
  "#89335b",
  "#6445aa",
  "#856016",
  "#126682",
  "#485d21",
];
const headings = [
  "Arial",
  "Georgia",
  "Trebuchet MS",
  "Verdana",
  "Garamond",
  "Tahoma",
];
export function nextDirection() {
  const previous = localStorage.getItem("canvas.direction");
  const n =
    previous === null ? Math.floor(Math.random() * 48) : Number(previous) + 1;
  localStorage.setItem("canvas.direction", String(n));
  return n;
}
export function vary(s, n, draft = {}, reference = false) {
  const brief = s.brief || "";
  const fixed =
    reference ||
    draft.logo ||
    /#[0-9a-f]{6}|\b(red|blue|green|pink|purple|gold|orange|brown|black|white|teal|yellow|navy|palette|color|colour)\b/i.test(
      brief,
    );
  return {
    ...s,
    direction: n,
    accent: draft.logo
      ? draft.accent
      : fixed
        ? s.accent
        : colors[n % colors.length],
    layout:
      reference || /\b(split|editorial|bento)\b/i.test(brief)
        ? s.layout
        : layouts[n % layouts.length],
    heading:
      draft.heading && draft.heading !== "Georgia"
        ? draft.heading
        : headings[n % headings.length],
  };
}
function subject(text) {
  for (const [name, re] of Object.entries({
    latte: /latte|cappuccino|flat white|mocha/i,
    brew: /pour.over|filter coffee|drip|v60/i,
    tea: /\b(tea|chai|matcha)\b/i,
    cake: /cake|tart/i,
    bakery: /bakery|bread|pastry|croissant|donut/i,
    cafe: /coffee|coff\b|espresso|café|cafe|roast|barista/i,
    pizza: /pizza/i,
    pasta: /pasta|spaghetti/i,
    salad: /salad/i,
    fitness: /gym|fitness|workout|yoga/i,
    home: /interior|real estate|furniture|architecture/i,
    tech: /developer|software|coding|programming|analytics/i,
    travel: /travel|tourism|mountain/i,
  }))
    if (re.test(text)) return name;
}
const rotate = (key, n) => {
  const list = photos[key].split(" ");
  const start = n % list.length;
  return list.slice(start).concat(list.slice(0, start));
};
export function illustrate(s) {
  const n = s.direction || 0;
  const theme =
    subject([s.name, s.headline, s.brief].join(" ")) ||
    groups[s.kind] ||
    "business";
  const family = ["latte", "brew"].includes(theme)
    ? "cafe"
    : theme === "cake"
      ? "bakery"
      : theme;
  const seen = new Set();
  function pick(topic, offset) {
    const keys = [
      topic,
      family,
      ...(family === "cafe"
        ? ["latte", "brew"]
        : family === "bakery"
          ? ["cake", "cafe"]
          : ["food", "pizza", "salad", "pasta"].includes(family)
            ? ["food"]
            : family === "tech"
              ? ["business"]
              : []),
      groups[s.kind] || "business",
    ];
    const candidates = keys.flatMap((k) => rotate(k, n + offset));
    const id = candidates.find((id) => !seen.has(id)) || candidates[0];
    seen.add(id);
    return (
      "https://images.unsplash.com/photo-" +
      id +
      "?auto=format&fit=crop&w=800&q=80"
    );
  }
  const hero =
    !s.hero ||
    (s.hero.startsWith("https://images.unsplash.com/") &&
      s.direction != null &&
      !s.illustrated)
      ? pick(family, 0)
      : s.hero;
  if (hero) seen.add(hero.split("photo-").pop().split("?")[0]);
  const items = s.items.map((item, i) => {
    const group =
      subject(item.title) ||
      (Object.hasOwn(photos, item.topic) ? item.topic : family);
    return { ...item, image: item.image || pick(group, i + 1) };
  });
  return { ...s, hero, items };
}
