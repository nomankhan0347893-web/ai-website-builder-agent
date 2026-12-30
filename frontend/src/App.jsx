import { layouts, vary, nextDirection, illustrate } from "./direction";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Sparkles,
  Sun,
  Moon,
  ArrowUpRight,
  Plus,
  Heart,
  Search,
  Menu,
  ChevronLeft,
  Undo,
  Redo,
  Monitor,
  Smartphone,
  Tablet,
  Download,
  Maximize,
  ImagePlus,
  X,
  Check,
  ArrowUp,
  ArrowDown,
  Layers,
  Upload,
  Globe,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";
import { zipSync, strToU8 } from "fflate";
import { motion } from "./motion";
import { themes, seed, photo, merge, renderSite } from "./site";
import { cloud, projects, save, api } from "./storage";
import "./motion.css";
import "./App.css";

function Tabs({ options, value, onChange }) {
  return (
    <div
      className="pills"
      style={{
        "--count": options.length,
        "--at": Math.max(0, options.indexOf(value)),
      }}
    >
      {options.map((x) => (
        <button key={x} aria-pressed={value === x} onClick={() => onChange(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}
function IconButton({ name, children, ...props }) {
  return (
    <button className="icon" aria-label={name} title={name} {...props}>
      {children}
    </button>
  );
}
function Picture({ label, onImage }) {
  return (
    <label className="upload">
      <ImagePlus />
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          try {
            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement("canvas");
            const ratio = Math.min(
              1,
              1100 / Math.max(bitmap.width, bitmap.height),
            );
            canvas.width = bitmap.width * ratio;
            canvas.height = bitmap.height * ratio;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close();
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            let color = "#5345df",
              best = 0;
            for (let i = 0; i < pixels.length; i += 128) {
              const rgb = Array.from(pixels.slice(i, i + 3)),
                score = Math.max(...rgb) - Math.min(...rgb);
              if (score > best) {
                best = score;
                color =
                  "#" +
                  rgb.map((x) => x.toString(16).padStart(2, "0")).join("");
              }
            }
            onImage(canvas.toDataURL("image/jpeg", 0.8), color);
          } catch {
            alert("Choose a valid JPEG, PNG or WebP image.");
          }
          e.target.value = "";
        }}
      />
    </label>
  );
}
function exportFile(site, html) {
  const zip = zipSync({
    "index.html": strToU8(html),
    "project.json": strToU8(JSON.stringify(site)),
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([zip], { type: "application/zip" }));
  a.download = (site.name.replace(/[^a-z0-9]+/gi, "-") || "website") + ".zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const groups = ["Edit", "Design", "Connect", "History"];
const fonts = [
  "Georgia",
  "Arial",
  "Verdana",
  "Garamond",
  "Tahoma",
  "Trebuchet MS",
  "Courier New",
];
const blank = () => ({
  ...seed("Business"),
  name: "",
  hero: "",
  headline: "",
  items: [],
});
export default function App() {
  const [spread, setSpread] = useState(false);
  const [personalKey, setPersonalKey] = useState("");
  const [dark, setDark] = useState(() => localStorage.canvasDark === "true");
  const [user, setUser] = useState(null),
    [library, setLibrary] = useState([]),
    [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null),
    [draft, setDraft] = useState(blank),
    [reference, setReference] = useState("");
  const [panel, setPanel] = useState("Edit"),
    [modal, setModal] = useState(""),
    [view, setView] = useState("Preview");
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All"),
    [device, setDevice] = useState(0);
  const [text, setText] = useState(""),
    [busy, setBusy] = useState(""),
    [notice, setNotice] = useState("");
  const [service, setService] = useState("Netlify"),
    [token, setToken] = useState(""),
    [email, setEmail] = useState("");
  const [code, setCode] = useState(null),
    [focus, setFocus] = useState(""),
    [started, setStarted] = useState(false);
  const iframe = useRef(),
    controller = useRef(),
    dragIndex = useRef(),
    dialog = useRef();
  const site = project ? project.versions[project.index] : draft;
  const source = useMemo(
    () => (project ? site.custom || renderSite(site) : ""),
    [site, project],
  );
  const preview = useMemo(
    () => (project ? site.custom || renderSite(site, true) : ""),
    [site, project],
  );
  useEffect(() => motion(document), []);
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.canvasDark = dark;
  }, [dark]);
  useEffect(() => {
    document.body.dataset.motion = site.motion;
  }, [site.motion]);
  useEffect(() => {
    if (!cloud) return;
    const { data } = cloud.auth.onAuthStateChange((event, s) => {
      if (event !== "TOKEN_REFRESHED") {
        setUser(s?.user || null);
        setProject(null);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    let valid = true;
    setLoading(true);
    setLibrary([]);
    projects(user)
      .then((rows) => {
        if (valid) setLibrary(rows.sort((a, b) => b.updated - a.updated));
      })
      .catch(() =>
        setNotice(
          "Project storage could not load. Check your browser or cloud configuration.",
        ),
      )
      .finally(() => {
        if (valid) setLoading(false);
      });
    return () => {
      valid = false;
    };
  }, [user]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    function receive(e) {
      if (
        e.source !== iframe.current?.contentWindow ||
        typeof e.data?.field !== "string" ||
        site.custom
      )
        return;
      setPanel("Edit");
      setFocus(e.data.field);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [site.custom]);
  useEffect(() => {
    if (focus) {
      const el = document.getElementById("field-" + focus);
      el?.focus();
      el?.select();
      setFocus("");
    }
  }, [focus, panel]);
  function persist(p, open = true) {
    setLibrary((rows) => [p, ...rows.filter((x) => x.id !== p.id)]);
    if (open) setProject(p);
    save(user, p.id, p).catch(() =>
      setNotice("Save failed. Download a ZIP to keep a copy."),
    );
  }
  function commit(next, label = "Manual edit", field = "") {
    const time = Date.now();
    const replace =
      field &&
      project.field === field &&
      time - project.updated < 1300 &&
      project.index > 0;
    const versions = [
      ...project.versions.slice(0, project.index + (replace ? 0 : 1)),
      { ...next, label, time },
    ].slice(-15);
    persist({
      ...project,
      field,
      versions,
      index: versions.length - 1,
      updated: time,
    });
    setCode(null);
  }
  function update(values, field) {
    if (!project) {
      setDraft({ ...draft, ...values });
      return;
    }
    if (
      site.custom &&
      !confirm(
        "Return to visual editing? The custom HTML will stay in History.",
      )
    )
      return;
    commit({ ...site, ...values, custom: "" }, "Manual edit", field);
  }
  function jump(index) {
    persist({ ...project, index, field: "" });
    setCode(null);
  }
  function open(p) {
    controller.current?.abort();
    setProject(p);
    setText("");
    setPanel("Edit");
    setView("Preview");
    setNotice("");
    setCode(null);
    setDevice(0);
    setModal("");
  }
  function create(values, label) {
    const id = crypto.randomUUID(),
      time = Date.now();
    const version = { ...values, id, label, time };
    const p = { id, versions: [version], index: 0, updated: time };
    open(p);
    persist(p);
    setDraft(blank());
    setReference("");
    setStarted(false);
  }
  function template(kind) {
    const defaults = seed(kind);
    setDraft({
      ...draft,
      kind,
      headline: defaults.headline,
      items: defaults.items,
      itemsTitle: defaults.itemsTitle,
      cta: defaults.cta,
      accent: draft.logo ? draft.accent : defaults.accent,
      brief:
        (draft.brief.startsWith("Create a ") &&
        draft.brief.endsWith(" website for " + draft.name + ".")
          ? ""
          : draft.brief) ||
        "Create a " +
          kind.toLowerCase() +
          " website for " +
          defaults.name +
          ".",
      name:
        draft.name === seed(draft.kind).name
          ? defaults.name
          : draft.name || defaults.name,
      hero: draft.hero?.startsWith("data:") ? draft.hero : defaults.hero,
      logo: draft.logo,
    });
    setStarted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function base() {
    const defaults = seed(site.kind);
    return {
      ...defaults,
      ...site,
      name: site.name || defaults.name,
      hero: site.hero || defaults.hero,
      headline: site.headline || defaults.headline,
      items: site.items.length ? site.items : defaults.items,
      intro: site.intro || site.brief,
      about: site.about || site.brief,
    };
  }
  async function generate(action, section) {
    const prompt =
      action === "edit"
        ? text
        : action === "section"
          ? "Regenerate only " + section
          : site.brief;
    if (!prompt.trim()) {
      setNotice("Enter a brief or choose a template first.");
      return;
    }
    const abort = new AbortController();
    controller.current = abort;
    setBusy("Preparing brief");
    setNotice("");
    const {
      items,
      kind,
      name,
      headline,
      intro,
      about,
      cta,
      tone,
      language,
      accent,
      layout,
      style,
      itemsTitle,
      sections,
      brief,
    } = site;
    const context = {
      kind,
      name,
      headline,
      intro,
      about,
      cta,
      tone,
      language,
      accent,
      layout,
      style,
      itemsTitle,
      sections,
      brief,
    };
    try {
      const result = await api(
        "studio",
        {
          prompt,
          action,
          context: JSON.stringify({
            ...context,
            items: items.map(({ title, price, description }) => ({
              title,
              price,
              description,
            })),
          }),
          model: personalKey ? "Gemini" : site.model,
          guided: site.workflow === "Guided",
          reference: action === "build" ? reference : "",
        },
        setBusy,
        abort.signal,
        personalKey,
      );
      if (abort.signal.aborted) return;
      if (action === "improve") {
        if (!result.prompt) throw Error("Try another prompt.");
        update({ brief: String(result.prompt) });
        return;
      }
      const patch = section ? { [section]: result[section] } : result;
      const basis = project ? site : base();
      if (!project && !started && Object.hasOwn(themes, result.kind)) {
        basis.kind = result.kind;
        if (!site.hero) basis.hero = seed(result.kind).hero;
      }
      const next = merge(basis, patch);
      if (!project) {
        if (!result.headline)
          throw Error("Incomplete response. Retry or open the template.");
        const direction = nextDirection();
        const design = vary(next, direction, draft, !!reference);
        if (draft.accent !== seed(draft.kind).accent)
          design.accent = draft.accent;
        if (draft.layout !== "Split") design.layout = draft.layout;
        create({ ...illustrate(design), illustrated: true }, "AI generation");
      } else {
        if (JSON.stringify(next) === JSON.stringify(site))
          throw Error("No changes returned. Try a more specific instruction.");
        commit({ ...next, custom: "" }, prompt);
        setText("");
        setView("Preview");
      }
    } catch (err) {
      if (!abort.signal.aborted && err.message.startsWith("Open Account"))
        setModal("Account");
      if (!abort.signal.aborted)
        setNotice(
          err.message + " You can continue with the editable template.",
        );
    } finally {
      setBusy("");
    }
  }
  function field(k, title, type = "text", options) {
    const props = {
      id: "field-" + k,
      value: site[k] || "",
      onChange: (e) =>
        k === "kind"
          ? template(e.target.value)
          : update({ [k]: e.target.value }, k),
    };
    return (
      <label key={k}>
        {title}
        {options ? (
          <select {...props}>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : type === "area" ? (
          <textarea {...props} />
        ) : (
          <input type={type} {...props} />
        )}
      </label>
    );
  }
  function itemChange(i, values, field) {
    update(
      {
        items: site.items.map((item, n) =>
          n === i ? { ...item, ...values } : item,
        ),
      },
      field,
    );
  }
  function move(i, j) {
    if (j < 0 || j >= site.sections.length || i === j) return;
    const sections = [...site.sections];
    sections.splice(j, 0, ...sections.splice(i, 1));
    update({ sections });
  }
  function controls(tab) {
    if (tab === "Design")
      return (
        <>
          <b>Design variations</b>
          {project && (
            <button
              onClick={() => {
                const n = nextDirection();
                const fresh = vary({ ...site, brief: "" }, n);
                update({
                  direction: n,
                  accent: fresh.accent,
                  layout: fresh.layout,
                  heading: fresh.heading,
                });
              }}
            >
              Try another design
            </button>
          )}
          <div className="variants">
            {[
              ["Split", "Georgia", "#335d55"],
              ["Editorial", "Garamond", "#914a37"],
              ["Bento", "Arial", "#5246dd"],
            ].map(([layout, heading, accent]) => (
              <button
                key={layout}
                aria-pressed={site.layout === layout}
                onClick={() => update({ layout, heading, accent })}
              >
                <i style={{ background: accent, fontFamily: heading }}>Aa</i>
                {layout}
              </button>
            ))}
          </div>
          {field("layout", "Composition", "", layouts)}
          {field("style", "Style", "", [
            "Modern",
            "Minimal",
            "Luxury",
            "Corporate",
            "Creative",
          ])}
          {field("accent", "Brand color", "color")}
          <div className="row">
            <Picture
              label="Logo + palette"
              onImage={(logo, accent) => update({ logo, accent })}
            />
            <Picture label="Hero photo" onImage={(hero) => update({ hero })} />
          </div>
          {site.logo && (
            <button onClick={() => update({ logo: "" })}>Remove logo</button>
          )}
          {field("heading", "Headings", "", fonts)}
          {field("font", "Body font", "", fonts)}
          {field("mode", "Site theme", "", ["Light", "Dark", "Auto"])}
          {field("motion", "Motion", "", ["Off", "Subtle", "Expressive"])}
          <label className="row">
            <input
              type="checkbox"
              checked={site.multi}
              onChange={() => update({ multi: !site.multi })}
            />
            Separate page views
          </label>
          <b>Section order</b>
          {site.sections.map((key, i) => (
            <div
              key={key}
              className="row section"
              draggable
              onDragStart={() => (dragIndex.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => move(dragIndex.current, i)}
            >
              <Layers />
              {key}
              <span className="space" />
              <IconButton name="Move up" onClick={() => move(i, i - 1)}>
                <ArrowUp />
              </IconButton>
              <IconButton name="Move down" onClick={() => move(i, i + 1)}>
                <ArrowDown />
              </IconButton>
            </div>
          ))}
        </>
      );
    if (tab === "Connect")
      return (
        <>
          {field("email", "Contact email", "email")}
          {field("whatsapp", "WhatsApp with country code")}
          {field("form", "Formspree form ID")}
          {field("phone", "Phone")}
          {field("location", "Address")}
          {field("hours", "Opening hours")}
          {field("map", "Map URL")}
          {field("social", "Social URL")}
          {field("github", "GitHub URL")}
          {field("footerNote", "Footer introduction", "area")}
          {field("linkedin", "LinkedIn URL")}
          {field("instagram", "Instagram URL")}
          {field("facebook", "Facebook URL")}
          {field("privacy", "Privacy policy URL")}
          {field("terms", "Terms of service URL")}
          {field("cv", "CV URL")}
          {field("payment", "Payment link")}
          {field("seo", "SEO title")}
          {field("description", "Meta description", "area")}
        </>
      );
    if (tab === "History")
      return project.versions.map((v, i) => (
        <button className="history" key={i} onClick={() => jump(i)}>
          {i === project.index && <Check />}{" "}
          {new Date(v.time).toLocaleTimeString()} · {v.label}
        </button>
      ));
    return (
      <>
        {field("name", "Business name")}
        {!project && field("kind", "Industry", "", Object.keys(themes))}
        {field("language", "AI copy language", "", [
          "English",
          "Roman Urdu",
          "Urdu",
        ])}
        {field("tone", "Tone", "", [
          "Professional",
          "Friendly",
          "Bold",
          "Playful",
          "Elegant",
        ])}
        {!project &&
          field("workflow", "Generation mode", "", "Quick Guided".split(" "))}
        {field("model", "AI provider", "", [
          "Auto",
          "Gemini",
          "Groq",
          "OpenAI",
        ])}
        {["headline", "intro", "about"].map((k) => (
          <div key={k}>
            {field(
              k,
              k === "intro"
                ? "Introduction"
                : k === "about"
                  ? "About"
                  : "Headline",
              k === "headline" ? "text" : "area",
            )}
            {project && (
              <button
                className="link"
                disabled={!!busy}
                onClick={() => generate("section", k)}
              >
                <Sparkles />
                Rewrite {k}
              </button>
            )}
          </div>
        ))}
        {field("cta", "Button text")}
        {field("itemsTitle", "Catalog heading")}
        {site.items.map((item, i) => (
          <div key={i} className="item">
            {["title", "description", "price", "url"].map((k) => (
              <input
                id={"field-items." + i + "." + k}
                key={k}
                placeholder={k}
                aria-label={"Item " + (i + 1) + " " + k}
                value={item[k] || ""}
                onChange={(e) => itemChange(i, { [k]: e.target.value }, k + i)}
              />
            ))}
            <div className="row">
              <Picture
                label="Photo"
                onImage={(image) => itemChange(i, { image })}
              />
              <IconButton
                name="Remove item"
                onClick={() =>
                  update({ items: site.items.filter((_, n) => n !== i) })
                }
              >
                <Trash2 />
              </IconButton>
            </div>
          </div>
        ))}
        <button
          onClick={() =>
            update({
              items: [
                ...site.items,
                { title: "New item", description: "", price: "" },
              ],
            })
          }
        >
          <Plus />
          Add item
        </button>
      </>
    );
  }

  const checks = project
    ? [
        ["Page title", !!(site.seo || site.name)],
        ["Meta description", !!(site.description || site.intro)],
        ["Hero image", !!site.hero],
        ["Contact delivery", !!(site.email || site.whatsapp || site.form)],
        [
          "Valid links",
          [
            site.map,
            site.cv,
            site.payment,
            site.social,
            site.github,
            ...site.items.map((i) => i.url),
          ]
            .filter(Boolean)
            .every((u) => /^https:\/\//.test(u)),
        ],
        ["Responsive viewport", source.includes("width=device-width")],
        ["HTML below 1 MB", new Blob([source]).size < 1000000],
      ]
    : [];
  async function publish() {
    setBusy("Publishing");
    setNotice("");
    try {
      const result = await api(
        "publish",
        { html: source, service, token },
        setBusy,
      );
      persist({
        ...project,
        url: result.url,
        published: site.time,
        verified: result.verified,
      });
      setToken("");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy("");
    }
  }
  const status = notice && (
    <div role="status" className="notice">
      {notice}
      <IconButton name="Dismiss" onClick={() => setNotice("")}>
        <X />
      </IconButton>
    </div>
  );
  const generateButton = (
    <button
      data-magnet
      className={"primary " + (busy ? "busy" : "")}
      disabled={!!busy || loading}
      onClick={() => generate(project ? "edit" : "build")}
    >
      {busy || (project ? "Apply edit" : "Generate site")}
      <ArrowUpRight />
    </button>
  );
  const cancel = busy && busy !== "Publishing" && (
    <button onClick={() => controller.current?.abort()}>Cancel</button>
  );
  const theme = (
    <IconButton
      name="Switch theme"
      className="toggle"
      aria-pressed={dark}
      onClick={() => setDark(!dark)}
    >
      {dark ? <Sun /> : <Moon />}
    </IconButton>
  );
  const account = (
    <button onClick={() => setModal("Account")}>
      {user ? "Account" : cloud ? "Sign in" : "Local workspace"}
    </button>
  );
  const brand = (
    <button disabled={!!busy} className="brand" onClick={() => open(null)}>
      <span>
        <Layers />
      </span>
      Canvas
    </button>
  );
  const matches = library.filter(
    (p) =>
      (filter === "All" || p.favorite) &&
      p.versions[p.index].name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <header>
        {brand}
        {project ? (
          <>
            <button disabled={!!busy} onClick={() => open(null)}>
              <ChevronLeft />
              Projects
            </button>
            <strong className="projectName">{site.name}</strong>
            <span className="space" />
            <IconButton
              name="Undo"
              disabled={project.index === 0 || !!busy}
              onClick={() => jump(project.index - 1)}
            >
              <Undo />
            </IconButton>
            <IconButton
              name="Redo"
              disabled={project.index === project.versions.length - 1 || !!busy}
              onClick={() => jump(project.index + 1)}
            >
              <Redo />
            </IconButton>
            {theme}
            <button onClick={() => exportFile(site, source)}>
              <Download />
              ZIP
            </button>
            <button
              className="primary"
              onClick={() => setModal("Publish")}
              disabled={!!busy}
            >
              <Globe />
              Publish
            </button>
          </>
        ) : (
          <>
            <nav>
              <a href="#templates">Templates</a>
              <a href="#projects">Projects</a>
            </nav>
            <span className="space" />
            {theme}
            {account}
          </>
        )}
      </header>
      {!modal && status}
      {!project ? (
        <main className="home">
          <section className="welcome">
            <button
              type="button"
              className="sculpture"
              aria-label="Expand design layers"
              aria-pressed={spread}
              data-tilt
              onClick={() => setSpread(!spread)}
            >
              <span>
                <i />
                <i />
                <i />
              </span>
            </button>
            <h1>
              What will you <em>build?</em>
            </h1>
            <p>Describe your website or start with a template.</p>
            <div className="composer">
              <textarea
                aria-label="Website brief"
                placeholder="A coffee shop in Islamabad with a seasonal menu and table reservations…"
                value={draft.brief}
                maxLength={6000}
                onChange={(e) => update({ brief: e.target.value }, "brief")}
              />
              <div className="row">
                <Picture
                  label={reference ? "Reference ✓" : "Reference"}
                  onImage={setReference}
                />
                {reference && (
                  <IconButton
                    name="Remove reference"
                    onClick={() => setReference("")}
                  >
                    <X />
                  </IconButton>
                )}
                <button
                  onClick={() => {
                    setPanel("Edit");
                    setModal("Customize");
                  }}
                >
                  <SlidersHorizontal />
                  Customize
                </button>
                <button disabled={!!busy} onClick={() => generate("improve")}>
                  <Sparkles />
                  Improve
                </button>
                <span className="space" />
                {cancel}
                {generateButton}
              </div>
            </div>
            <div className="row center">
              <span>
                {draft.kind} · {draft.language}
              </span>
              <button
                disabled={loading || !!busy}
                className="link"
                onClick={() => create(base(), "Template")}
              >
                Open editable template →
              </button>
            </div>
          </section>
          <section id="templates">
            <div className="row">
              <h2>Templates</h2>
              <span className="space" />
              <small>
                {started ? "Template selected" : "Choose a starting point"}
              </small>
            </div>
            <div className="tiles">
              {Object.entries(themes).map(
                ([kind, [name, , , , , id, color]]) => (
                  <button
                    key={kind}
                    data-tilt
                    className={
                      "tile " +
                      (started && draft.kind === kind ? "selected" : "")
                    }
                    onClick={() => template(kind)}
                  >
                    <div
                      style={{
                        backgroundColor: color,
                        backgroundImage:
                          "linear-gradient(0deg,#10111a99,transparent),url(" +
                          photo(id) +
                          ")",
                      }}
                    >
                      <strong>{name}</strong>
                    </div>
                    {kind}
                    <ArrowUpRight />
                  </button>
                ),
              )}
            </div>
          </section>
          <section id="projects">
            <div className="row">
              <h2>Projects</h2>
              <Tabs
                options={["All", "Saved"]}
                value={filter}
                onChange={setFilter}
              />
              <span className="space" />
              <label className="expand">
                <Search />
                <input
                  placeholder="Search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
            </div>
            {loading ? (
              <div className="skeleton" />
            ) : !matches.length ? (
              <div className="empty">
                {library.length
                  ? "No matching projects."
                  : "Your first site will be saved here."}
              </div>
            ) : (
              <div className="projects arrive">
                {matches.map((p) => {
                  const v = p.versions[p.index];
                  return (
                    <article key={p.id}>
                      <button className="cover" onClick={() => open(p)}>
                        <img alt="" src={v.hero} />
                        <strong>{v.name}</strong>
                      </button>
                      <div className="row">
                        <small>
                          {new Date(p.updated).toLocaleDateString()}
                        </small>
                        <span className="space" />
                        <IconButton
                          name="Favorite"
                          className="heart"
                          aria-pressed={!!p.favorite}
                          onClick={() =>
                            persist({ ...p, favorite: !p.favorite }, false)
                          }
                        >
                          <Heart />
                        </IconButton>
                        <details>
                          <summary aria-label="Project menu">
                            <Menu />
                          </summary>
                          <div className="popup">
                            <button onClick={() => create(v, "Duplicate")}>
                              Duplicate
                            </button>
                            <button
                              data-hold="Delete this project?"
                              onClick={async () => {
                                try {
                                  await save(user, p.id, null);
                                  setLibrary((rows) =>
                                    rows.filter((x) => x.id !== p.id),
                                  );
                                } catch {
                                  setNotice("Delete failed.");
                                }
                              }}
                            >
                              Hold to delete
                            </button>
                          </div>
                        </details>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      ) : (
        <main className="workspace">
          <aside>
            <Tabs options={groups} value={panel} onChange={setPanel} />
            <div className="fields">
              <fieldset disabled={!!busy}>{controls(panel)}</fieldset>
            </div>
            <div className="chat">
              <textarea
                aria-label="Edit with AI"
                placeholder="Ask AI to change your site…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <div className="row">
                {cancel}
                {generateButton}
              </div>
            </div>
          </aside>
          <section className="canvas">
            <div className="row tools">
              <Tabs
                options={["Preview", "Code", "Checks"]}
                value={view}
                onChange={setView}
              />
              <span className="space" />
              {[Monitor, Tablet, Smartphone].map((Icon, i) => (
                <IconButton
                  name={["Desktop", "Tablet", "Mobile"][i]}
                  key={i}
                  aria-pressed={device === i}
                  onClick={() => setDevice(i)}
                >
                  <Icon />
                </IconButton>
              ))}
              <IconButton
                name="Fullscreen"
                onClick={() => iframe.current?.requestFullscreen()}
              >
                <Maximize />
              </IconButton>
            </div>
            {view === "Preview" ? (
              <div className="frame skeleton">
                <iframe
                  className="arrive"
                  onLoad={(e) =>
                    e.target.parentElement.classList.remove("skeleton")
                  }
                  title="Website preview"
                  ref={iframe}
                  style={{ width: ["100%", "768px", "390px"][device] }}
                  sandbox="allow-scripts allow-forms"
                  srcDoc={preview}
                />
              </div>
            ) : view === "Code" ? (
              <div className="code">
                <textarea
                  aria-label="HTML source"
                  spellCheck={false}
                  value={code ?? source}
                  onChange={(e) => setCode(e.target.value)}
                />
                <div className="row">
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(code ?? source)
                    }
                  >
                    Copy HTML
                  </button>
                  <button
                    disabled={code === null}
                    onClick={() => {
                      commit({ ...site, custom: code }, "HTML edit");
                      setView("Preview");
                    }}
                  >
                    Apply HTML
                  </button>
                </div>
              </div>
            ) : (
              <div className="report">
                <h2>Preflight checks</h2>
                {site.custom ? (
                  <p>
                    Custom HTML overrides visual edits. Review the preview
                    before publishing.
                  </p>
                ) : (
                  checks.map(([name, ok]) => (
                    <p key={name}>
                      {ok ? "✓" : "○"} {name} · {ok ? "Ready" : "Review"}
                    </p>
                  ))
                )}
                <p>
                  {Math.ceil(new Blob([source]).size / 1024)} KB HTML · External
                  images load separately.
                </p>
              </div>
            )}
          </section>
        </main>
      )}
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) {
            setModal("");
            setToken("");
          }
        }}
      >
        <div className="row">
          <h2>{modal}</h2>
          <span className="space" />
          <IconButton
            name="Close"
            disabled={!!busy}
            onClick={() => {
              setModal("");
              setToken("");
            }}
          >
            <X />
          </IconButton>
        </div>
        {status}
        {modal === "Customize" && (
          <>
            <Tabs
              options={groups.slice(0, 3)}
              value={panel}
              onChange={setPanel}
            />
            <div className="fields">{controls(panel)}</div>
            <button
              className="primary"
              onClick={() => {
                setModal("");
                setPanel("Edit");
              }}
            >
              Done
            </button>
          </>
        )}
        {modal === "Account" && (
          <>
            <label>
              Personal Gemini API key (optional)
              <input
                autoComplete="off"
                type="password"
                value={personalKey}
                onChange={(e) => setPersonalKey(e.target.value.trim())}
              />
            </label>
            <small>
              Overrides the AI provider until you refresh or clear it. Sent
              through this server to Gemini for AI requests only.
            </small>
            {personalKey && (
              <button onClick={() => setPersonalKey("")}>Clear key</button>
            )}
          </>
        )}
        {modal === "Account" &&
          (user ? (
            <>
              <p>{user.email}</p>
              <button onClick={() => cloud.auth.signOut()}>Sign out</button>
            </>
          ) : cloud ? (
            <>
              <input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                onClick={async () => {
                  const { error } = await cloud.auth.signInWithOtp({
                    email,
                    options: { emailRedirectTo: window.location.origin },
                  });
                  setNotice(
                    error?.message || "Check your email for the sign-in link.",
                  );
                }}
              >
                Send sign-in link
              </button>
            </>
          ) : (
            <p>
              Projects are saved in this browser. Use ZIP to download a copy.
              Cloud sync requires Supabase configuration.
            </p>
          ))}
        {modal === "Publish" && (
          <>
            <Tabs
              options={["Netlify", "Vercel"]}
              value={service}
              onChange={setService}
            />
            <p>
              Publish a new public site with your hosting account. Your token is
              used for this request only.
            </p>
            <input
              aria-label="Hosting token"
              type="password"
              placeholder={service + " token"}
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <button
              className={"primary " + (busy ? "busy" : "")}
              disabled={!token || !!busy}
              onClick={publish}
            >
              <Upload />
              {busy || "Publish new site"}
            </button>
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener">
                {project.published !== site.time
                  ? "Earlier version"
                  : project.verified
                    ? "Published"
                    : "Verification pending"}{" "}
                ↗
              </a>
            )}
            <button onClick={() => exportFile(site, source)}>
              Download ZIP
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
