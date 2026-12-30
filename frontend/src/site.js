import navCss from "./navigation.css?raw";
import { navigation } from "./navigation";
import { illustrate, layouts } from "./direction";
import css from "./site.css?raw";
import effects from "./motion.css?raw";
import motionSource from "./motion.js?raw";

export const themes = {
  Restaurant: [
    "Olive & Salt",
    "Gather around our table.",
    "Menu",
    "Reserve a table",
    "Seasonal pasta|Garden salad|Citrus tart",
    "photo-1517248135467-4c7edcad34c4",
    "#91612c",
  ],
  Portfolio: [
    "Studio North",
    "Selected work, personal perspective.",
    "Projects",
    "Get in touch",
    "Identity design|Digital experiences|Photography",
    "photo-1497366754035-f200968a6e72",
    "#384abe",
  ],
  Store: [
    "Forma",
    "Everyday objects, carefully chosen.",
    "Shop",
    "Shop now",
    "Linen tote|Studio lamp|Ceramic vase",
    "photo-1483985988355-763728e1935b",
    "#305948",
  ],
  Business: [
    "Atlas Studio",
    "A new direction for your brand.",
    "Services",
    "Book a call",
    "Strategy|Design|Development",
    "photo-1497366811353-6870744d04b2",
    "#35467c",
  ],
  SaaS: [
    "Relay",
    "Keep your team in sync.",
    "Features",
    "Request a demo",
    "Shared workspace|Reports|Integrations",
    "photo-1551288049-bebda4e38f71",
    "#6943cf",
  ],
  Blog: [
    "Field Notes",
    "Stories from the road.",
    "Articles",
    "Write to us",
    "Travel diary|City guide|Local stories",
    "photo-1470770841072-f978cf4d019e",
    "#92522d",
  ],
};
export const photo = (id) =>
  "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=1200&q=80";
export function seed(kind) {
  const [name, headline, itemsTitle, cta, titles, id, accent] = themes[kind];
  return {
    kind,
    name,
    headline,
    itemsTitle,
    cta,
    hero: photo(id),
    accent,
    logo: "",
    intro: "",
    about: "",
    sections: ["hero", "items", "about", "contact"],
    items: titles
      .split("|")
      .map((title) => ({ title, price: "", description: "", image: "" })),
    layout: "Split",
    font: "Arial",
    heading: "Georgia",
    language: "English",
    tone: "Professional",
    mode: "Light",
    motion: "Subtle",
    seo: "",
    description: "",
    email: "",
    phone: "",
    whatsapp: "",
    location: "",
    hours: "",
    map: "",
    social: "",
    form: "",
    payment: "",
    cv: "",
    multi: false,
    github: "",
    linkedin: "",
    instagram: "",
    facebook: "",
    terms: "",
    privacy: "",
    footerNote: "",
    style: "Modern",
    model: "Auto",
    workflow: "Quick",
    brief: "",
    custom: "",
  };
}
export function merge(site, data) {
  const result = { ...site };
  for (const key of [
    "name",
    "headline",
    "intro",
    "about",
    "cta",
    "seo",
    "description",
    "footerNote",
    "itemsTitle",
  ])
    if (typeof data[key] === "string") result[key] = data[key].slice(0, 2000);
  if (/^#[0-9a-f]{6}$/i.test(data.accent)) result.accent = data.accent;
  if (layouts.includes(data.layout)) result.layout = data.layout;
  if (
    Array.isArray(data.sections) &&
    [...data.sections].sort().join() === "about,contact,hero,items"
  )
    result.sections = data.sections;
  if (Array.isArray(data.items) && data.items.length)
    result.items = data.items.slice(0, 12).map((i, n) => ({
      title: String(i?.title || "Item"),
      price: String(i?.price ?? ""),
      description: String(i?.description || ""),
      topic: String(i?.topic || ""),
      image:
        site.items[n]?.image?.startsWith("data:") ||
        site.items[n]?.title === i?.title
          ? site.items[n]?.image || ""
          : "",
      url: site.items[n]?.url || "",
    }));
  return result;
}
export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const safe = (url) => (/^https:\/\//i.test(url) ? escapeHtml(url) : "");
const image = (url) =>
  /^data:image\/(jpeg|png|webp);base64,/.test(url)
    ? escapeHtml(url)
    : safe(url);
export function contrast(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#111" : "white";
}

function interactions() {
  const find = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const data = document.body.dataset;
  const prefix = "canvas:" + data.id;
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(prefix) || "{}");
  } catch {}
  const persist = () => {
    try {
      localStorage.setItem(prefix, JSON.stringify(saved));
    } catch {}
  };
  const toggle = find(".toggle");
  if (saved.dark !== undefined || data.theme === "Auto")
    document.body.classList.toggle(
      "dark",
      saved.dark ?? matchMedia("(prefers-color-scheme: dark)").matches,
    );
  toggle.onclick = () => {
    saved.dark = document.body.classList.toggle("dark");
    toggle.setAttribute("aria-pressed", saved.dark);
    persist();
  };
  const cards = all("article");
  const search = find("input[type=search]");
  let liked = false;
  const clearSaved = document.createElement("button");
  clearSaved.className = "clearSaved";
  clearSaved.hidden = true;
  clearSaved.dataset.hold = clearSaved.textContent = data.clearSaved;
  search.parentElement.after(clearSaved);
  clearSaved.onclick = () =>
    cards.forEach((card, i) => {
      if (saved[i]) card.querySelector(".heart").click();
    });
  function filter() {
    clearSaved.hidden = !liked || !cards.some((_, i) => saved[i]);
    cards.forEach(
      (el, i) =>
        (el.hidden =
          (liked && !saved[i]) ||
          !el.innerText.toLowerCase().includes(search.value.toLowerCase())),
    );
    find("#empty").hidden = cards.some((c) => !c.hidden);
  }
  search.oninput = filter;
  all(".pills button").forEach(
    (btn, n) =>
      (btn.onclick = () => {
        liked = !!n;
        btn.parentElement.style.setProperty("--at", n);
        filter();
      }),
  );
  cards.forEach((el, i) => {
    const btn = el.querySelector(".heart");
    function update() {
      btn.textContent = saved[i] ? "♥" : "♡";
      btn.setAttribute("aria-pressed", !!saved[i]);
    }
    update();
    btn.onclick = () => {
      saved[i] = !saved[i];
      persist();
      update();
      filter();
    };
  });
  const cart = find("#cart");
  const order = () =>
    cards
      .map((el, i) =>
        saved.cart?.[i]
          ? el.querySelector("h3").textContent + " × " + saved.cart[i]
          : "",
      )
      .filter(Boolean)
      .join(", ");
  function renderCart() {
    cart.replaceChildren();
    if (!order()) return;
    const summary = document.createElement("strong");
    summary.textContent = order();
    const clear = document.createElement("button");
    clear.textContent = data.clear;
    clear.dataset.hold = data.clear;
    clear.onclick = () => {
      saved.cart = {};
      persist();
      renderCart();
    };
    const checkout = document.createElement("a");
    checkout.className = "primary";
    checkout.href = data.whatsapp
      ? "https://wa.me/" +
        data.whatsapp +
        "?text=" +
        encodeURIComponent(order())
      : "#contact";
    checkout.textContent = data.checkout;
    checkout.onclick = () => (find("textarea").value = order());
    cart.append(summary, clear, checkout);
  }
  all("[data-add]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const i = btn.dataset.add;
        saved.cart ??= {};
        saved.cart[i] = Math.max(
          0,
          (saved.cart[i] || 0) + Number(btn.dataset.step),
        );
        persist();
        renderCart();
      }),
  );
  renderCart();
  const form = find("form");
  form.onsubmit = async (event) => {
    event.preventDefault();
    const btn = form.querySelector("button"),
      out = form.querySelector("output");
    const values = new FormData(form);
    if (order()) values.set("order", order());
    const body = Array.from(values, (entry) => entry.join(": ")).join("\n");
    btn.classList.add("busy");
    btn.disabled = true;
    const feedback = new Promise((resolve) => setTimeout(resolve, 450));
    try {
      if (data.form) {
        const response = await fetch("https://formspree.io/f/" + data.form, {
          method: "POST",
          body: values,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw Error();
        out.textContent = data.sent;
        form.reset();
      } else if (data.whatsapp || data.email) {
        location.href = data.whatsapp
          ? "https://wa.me/" +
            data.whatsapp +
            "?text=" +
            encodeURIComponent(body)
          : "mailto:" + data.email + "?body=" + encodeURIComponent(body);
        out.textContent = data.draft;
      } else {
        out.textContent = data.setup;
      }
    } catch {
      out.textContent = data.error;
    } finally {
      await feedback;
      btn.disabled = false;
      btn.classList.remove("busy");
    }
  };
  all("img").forEach((img) => {
    const done = () => {
      img.classList.remove("skeleton");
      img.classList.add("arrive");
      if (!img.naturalWidth) img.hidden = true;
    };
    img.onload = img.onerror = done;
    if (img.complete) done();
  });
  function navigate(hash = location.hash.slice(1)) {
    const entry = /^entry-[0-9]+$/.test(hash)
      ? document.getElementById(hash)
      : null;
    const id = entry
      ? "items"
      : ["hero", "about", "contact", "items"].includes(hash)
        ? hash
        : "hero";
    find("details").open = false;
    if (data.multi === "true") {
      all("section").forEach((s) => (s.hidden = s.id !== id));
      window.scrollTo(0, 0);
    }
    if (entry) {
      search.value = "";
      find(".pills button").click();
      entry.scrollIntoView({ block: "center" });
    }
    all(".top nav a").forEach((a) => {
      if (a.getAttribute("href") === "#" + id)
        a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("details")) find("details").open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && find("details").open) {
      find("details").open = false;
      find("summary").focus();
    }
  });
  // Fragment URLs in srcdoc resolve against the editor's URL.
  // Keep the preview inside its sandbox without replacing its document.
  {
    all('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        if (location.protocol !== "about:" && location.hash !== "#" + id) {
          try {
            history.pushState(null, "", "#" + id);
          } catch {
            location.hash = id;
          }
        }
        navigate(id);
        if (data.multi !== "true" && !id.startsWith("entry-")) {
          if (id === "hero" && target === find("section"))
            window.scrollTo(0, 0);
          else target.scrollIntoView({ block: "start" });
        }
      });
    });
  }
  addEventListener("hashchange", () => navigate());
  navigate();
  all("[data-edit]").forEach(
    (el) =>
      (el.onclick = (e) => {
        e.preventDefault();
        parent.postMessage({ field: el.dataset.edit }, "*");
      }),
  );
}

export function renderSite(s, editing = false) {
  s = illustrate(s);
  const e = escapeHtml,
    shop = ["Store", "Restaurant"].includes(s.kind);
  const ur = s.language === "Urdu",
    roman = s.language === "Roman Urdu";
  const t = (en, u, r) => (ur ? u : roman ? r : en);
  const field = (k) => (editing ? ' data-edit="' + k + '"' : "");
  const link = (url, label) =>
    safe(url) ? '<a href="' + safe(url) + '">' + label + " ↗</a>" : "";
  const img = (url, alt) =>
    image(url)
      ? '<img class="skeleton" src="' + image(url) + '" alt="' + e(alt) + '">'
      : "";
  const menu = t("Menu", "مینو", "Menu"),
    about = t("About", "تعارف", "Hamare baare mein"),
    contact = t("Contact", "رابطہ", "Rabita");
  const hero =
    "<div><h1" +
    field("headline") +
    ">" +
    e(s.headline) +
    "</h1><p" +
    field("intro") +
    ">" +
    e(s.intro) +
    '</p><a class="primary" data-magnet href="' +
    (s.kind === "Store" ? "#items" : "#contact") +
    '">' +
    e(s.cta) +
    "</a></div>" +
    img(s.hero, s.name).replace("<img ", "<img data-tilt ");
  const items =
    "<h2" +
    field("itemsTitle") +
    ">" +
    e(s.itemsTitle) +
    '</h2><div class="row"><div class="pills"><button>' +
    t("All", "تمام", "Sab") +
    "</button><button>" +
    t("Saved", "محفوظ", "Saved") +
    '</button></div><input class="expand" type="search" placeholder="' +
    t("Search", "تلاش", "Talash") +
    '"></div><div class="cards">' +
    s.items
      .map(
        (item, i) =>
          '<article data-tilt id="entry-' +
          i +
          '">' +
          img(item.image, item.title) +
          '<div class="row"><h3' +
          field("items." + i + ".title") +
          ">" +
          e(item.title) +
          '</h3><button class="heart" aria-label="Save ' +
          e(item.title) +
          '">♡</button></div><p' +
          field("items." + i + ".description") +
          ">" +
          e(item.description) +
          "</p><strong>" +
          e(item.price) +
          "</strong>" +
          (shop
            ? '<div class="row"><button data-step="-1" data-add="' +
              i +
              '" aria-label="Remove one">−</button><button data-step="1" data-add="' +
              i +
              '">+ ' +
              t("Add", "شامل کریں", "Add") +
              "</button></div>"
            : link(item.url, t("View", "دیکھیں", "Dekhein"))) +
          "</article>",
      )
      .join("") +
    '</div><p id="empty" hidden>' +
    t("No matches", "کوئی نتیجہ نہیں", "Kuch nahi mila") +
    '</p><div id="cart"></div>' +
    link(s.payment, "Payment");
  const info =
    "<h2>" +
    about +
    "</h2><p" +
    field("about") +
    ">" +
    e(s.about) +
    "</p><nav>" +
    link(s.cv, "CV") +
    link(s.github, "GitHub") +
    link(s.social, "Social") +
    "</nav>";
  const wa = s.whatsapp.replace(/\D/g, "");
  const form =
    "<div><h2>" +
    contact +
    "</h2><p>" +
    e(s.location) +
    " " +
    e(s.hours) +
    "</p><nav>" +
    link(s.map, "Map") +
    link(wa ? "https://wa.me/" + wa : "", "WhatsApp") +
    (s.phone
      ? '<a href="tel:' +
        e(s.phone.replace(/[^+0-9]/g, "")) +
        '">' +
        e(s.phone) +
        "</a>"
      : "") +
    "</nav><p>" +
    e(s.email) +
    '</p></div><form><input name="name" placeholder="' +
    t("Your name", "نام", "Naam") +
    '" required><input name="email" type="email" placeholder="Email" required>' +
    (["Restaurant", "Business"].includes(s.kind)
      ? "<label>" +
        t("Preferred time", "وقت", "Waqt") +
        '<input type="datetime-local" name="appointment"></label>'
      : "") +
    '<textarea name="message" required placeholder="' +
    t("Message", "پیغام", "Paigham") +
    '"></textarea><button class="primary">' +
    t("Send inquiry", "بھیجیں", "Bhejein") +
    '</button><output role="status"></output></form>';
  const contents = { hero, items, about: info, contact: form };
  const { header, footer } = navigation(s, {
    e,
    t,
    field,
    img,
    link,
    wa,
    menu,
    about,
    contact,
  });
  const attrs = {
    id: s.id,
    theme: s.mode,
    motion: s.motion,
    multi: s.multi,
    whatsapp: wa,
    email: s.email,
    form: s.form.match(/^[a-z0-9]+$/i)?.[0] || "",
    clearSaved: t(
      "Hold to clear favorites",
      "محفوظ اشیا ہٹانے کے لیے دبائیں",
      "Favorites hatane ke liye dabayein",
    ),
    clear: t(
      "Hold to clear cart",
      "خالی کرنے کے لیے دبائیں",
      "Khali karne ke liye dabayein",
    ),
    checkout: t("Request order", "آرڈر کریں", "Order karein"),
    sent: t("Sent", "بھیج دیا", "Bhej diya"),
    draft: "Finish sending in your app.",
    setup: "Contact delivery has not been configured.",
    error: "Could not send. Try again.",
  };
  return (
    '<!doctype html><html lang="' +
    (ur ? "ur" : roman ? "ur-Latn" : "en") +
    '" dir="' +
    (ur ? "rtl" : "ltr") +
    '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="generator" content="canvas-site"><title>' +
    e(s.seo || s.name) +
    '</title><meta name="description" content="' +
    e(s.description || s.intro) +
    '"><meta property="og:title" content="' +
    e(s.seo || s.name) +
    '"><style>' +
    css +
    navCss +
    effects +
    "</style></head><body " +
    Object.entries(attrs)
      .map(([key, v]) => "data-" + key + '="' + e(v) + '"')
      .join(" ") +
    ' class="' +
    e(s.layout) +
    " " +
    e(s.style) +
    (s.mode === "Dark" ? " dark" : "") +
    '" style="--brand:' +
    e(s.accent) +
    ";--contrast:" +
    contrast(s.accent) +
    ";--heading:" +
    e(s.heading) +
    ";--font:" +
    e(s.font) +
    '">' +
    header +
    s.sections
      .map(
        (k) =>
          '<section id="' +
          k +
          '" class="' +
          k +
          '">' +
          contents[k] +
          "</section>",
      )
      .join("") +
    footer +
    "<script>" +
    motionSource.replace("export function", "function") +
    "\nmotion(document);(" +
    interactions.toString() +
    ")()</script></body></html>"
  );
}
