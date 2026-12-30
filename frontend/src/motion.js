export function motion(root) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const enabled = () =>
    !reduced.matches && document.body.dataset.motion !== "Off";
  let previous, hold, held;
  const move = (e) => {
    if (!enabled() || e.pointerType === "touch") return;
    const target = e.target.closest("[data-tilt],[data-magnet]");
    if (previous !== target && previous) previous.style.transform = "";
    previous = target;
    if (!target) return;
    const b = target.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    const scale = document.body.dataset.motion === "Expressive" ? 2 : 1;
    target.style.transform = target.hasAttribute("data-magnet")
      ? "translate(" + x * 8 * scale + "px," + y * 8 * scale + "px)"
      : "perspective(750px) rotateX(" +
        -y * 5 * scale +
        "deg) rotateY(" +
        Math.min(7, Math.max(-7, (x * 5 + e.movementX * 0.1) * scale)) +
        "deg)";
  };
  const leave = (e) => {
    if (previous && !previous.contains(e.relatedTarget)) {
      previous.style.transform = "";
      previous = null;
    }
  };
  function cancel() {
    clearTimeout(hold);
    held?.classList.remove("holding");
    held = null;
  }
  function start(e) {
    const el = e.target.closest("[data-hold]");
    if (!el || e.button !== 0) return;
    cancel();
    held = el;
    el.classList.add("holding");
    hold = setTimeout(() => {
      if (el.isConnected) {
        el.dataset.confirmed = "yes";
        el.click();
        delete el.dataset.confirmed;
      }
      cancel();
    }, 950);
  }
  function confirmHold(e) {
    const el = e.target.closest("[data-hold]");
    if (!el || el.dataset.confirmed) return;
    if (e.detail === 0 && confirm(el.dataset.hold)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  function release(e) {
    if (held && !held.contains(e.relatedTarget)) cancel();
  }
  const handlers = {
    pointermove: move,
    pointerout: leave,
    pointerdown: start,
    pointerup: cancel,
    pointercancel: cancel,
    pointerleave: release,
    click: confirmHold,
  };
  for (const [name, fn] of Object.entries(handlers))
    root.addEventListener(name, fn, true);
  window.addEventListener("blur", cancel);
  return () => {
    cancel();
    window.removeEventListener("blur", cancel);
    for (const [name, fn] of Object.entries(handlers))
      root.removeEventListener(name, fn, true);
  };
}
