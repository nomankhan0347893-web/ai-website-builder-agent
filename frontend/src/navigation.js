export function navigation(
  s,
  { e, t, field, img, link, wa, menu, about, contact },
) {
  const index =
    s.direction ??
    ["Panorama", "Split", "Gallery", "Bento", "Editorial", "Arch"].indexOf(
      s.layout,
    );
  const style = ["island", "bar", "mast"][Math.max(0, index) % 3];
  const home = t("Home", "صفحۂ اول", "Home"),
    explore = t("Explore", "دریافت کریں", "Dekhein");
  const title = e(s.itemsTitle || menu),
    name = e(s.name);
  const logo =
    img(s.logo, "") ||
    '<span class="monogram">' +
      e(Array.from(s.name.trim())[0] || "✦") +
      "</span>";
  const brand =
    '<strong class="identity"' +
    field("name") +
    ">" +
    logo +
    "<span>" +
    name +
    "</span></strong>";
  const go = (id, text, cls = "") =>
    '<a class="' + cls + '" href="#' + id + '">' + text + "</a>";
  const labels = { hero: home, items: title, about, contact };
  const links = s.sections.map((k) => go(k, labels[k])).join("");
  const entries = s.items
    .map((item, i) => go("entry-" + i, e(item.title)))
    .join("");
  const action = go(
    s.kind === "Store" ? "items" : "contact",
    e(s.cta || contact) + ' <span aria-hidden="true">↗</span>',
    "primary action",
  );
  const dropdown =
    '<details><summary><span class="wide">' +
    title +
    ' ﹀</span><span class="narrow">' +
    menu +
    ' ☰</span></summary><div class="popup">' +
    links +
    (entries ? "<hr>" + entries : "") +
    "</div></details>";
  const header =
    '<header class="top ' +
    style +
    '">' +
    brand +
    '<nav aria-label="' +
    menu +
    '">' +
    go("hero", home, "wide") +
    dropdown +
    go("about", about, "wide") +
    go("contact", contact, "wide") +
    '</nav><div class="tools"><button class="toggle" aria-label="Theme">◐</button>' +
    action +
    "</div></header>";
  const phone = s.phone.replace(/[^+0-9]/g, "");
  const direct =
    (phone ? '<a href="tel:' + phone + '">' + e(s.phone) + "</a>" : "") +
    (s.email
      ? '<a href="mailto:' + e(s.email) + '">' + e(s.email) + "</a>"
      : "") +
    link(s.map, e(s.location || "Map")) +
    (!s.map && s.location ? "<span>" + e(s.location) + "</span>" : "") +
    (s.hours ? "<span>" + e(s.hours) + "</span>" : "");
  const social = [
    ["LinkedIn", s.linkedin],
    ["Instagram", s.instagram],
    ["Facebook", s.facebook],
    ["GitHub", s.github],
    ["WhatsApp", wa ? "https://wa.me/" + wa : ""],
  ]
    .map(([label, url]) => link(url, label))
    .join("");
  const policy =
    link(s.privacy, t("Privacy policy", "رازداری", "Privacy policy")) +
    link(s.terms, t("Terms of service", "شرائط", "Terms of service"));
  const column = (heading, html) =>
    html
      ? '<div class="directory"><b>' + heading + "</b>" + html + "</div>"
      : "";
  const summary = s.footerNote || s.intro || s.headline;
  const bio =
    '<div class="bio">' +
    brand +
    "<p>" +
    e(summary) +
    "</p>" +
    (social ? '<div class="networks">' + social + "</div>" : "") +
    "</div>";
  const footer =
    '<footer class="base ' +
    style +
    '"><div class="footgrid">' +
    bio +
    column(explore, links) +
    column(title, entries) +
    column(contact, direct || action) +
    column(t("Policies", "پالیسیاں", "Policies"), policy) +
    '</div><div class="baseline"><span>© ' +
    new Date().getFullYear() +
    " " +
    name +
    "</span>" +
    go("hero", t("Back to top", "اوپر", "Upar") + " ↑") +
    "</div></footer>";
  return { header, footer };
}
