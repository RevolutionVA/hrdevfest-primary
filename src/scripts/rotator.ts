// Timed crossfade shared by the hero's landmark art and the proof band.
// Each step shows one item from every group (item step % group length) by moving .is-active.
// Pause keeps the time left on the countdown, and Play picks up from there.
// With reduced motion it goes back to the first items, stays there and hides the Pause button.

export type Motion = "running" | "paused" | "off";

export interface RotatorOptions {
  groups: HTMLElement[][];
  toggle: HTMLButtonElement;
  // What the button pauses, as in "Pause landmark art"
  name: string;
  holdMs: number;
  onShow?: (step: number) => void;
  onMotion?: (motion: Motion) => void;
}

const itemsAt = (groups: HTMLElement[][], step: number) => groups.map((group) => group[step % group.length]);

// An item marked hidden waits to load its image until the step before it shows
const prepare = (items: HTMLElement[]) => items.forEach((item) => item.removeAttribute("hidden"));

// Show the next step only once its images have loaded, so nothing pops in half drawn
const ready = (items: HTMLElement[]) =>
  items.every((item) => [...item.querySelectorAll("img")].every((img) => img.complete && img.naturalWidth > 0));

export function startRotator({ groups, toggle, name, holdMs, onShow, onMotion }: RotatorOptions) {
  const steps = Math.max(...groups.map((group) => group.length));
  if (steps < 2) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let paused = false;
  let timer: number | undefined;
  let holdLeft = holdMs;
  let holdStart = 0;

  const show = (step: number) => {
    current = step;
    holdLeft = holdMs;
    groups.forEach((group) =>
      group.forEach((item, i) => {
        const active = i === step % group.length;
        item.classList.toggle("is-active", active);
        if (active) item.removeAttribute("aria-hidden");
        else item.setAttribute("aria-hidden", "true");
      })
    );
    onShow?.(step);
  };

  // Stop the countdown and keep the time left on it
  const halt = () => {
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timer = undefined;
    holdLeft = Math.max(0, holdLeft - (Date.now() - holdStart));
  };

  // Run or stop the countdown to match the Pause button, the tab and the motion setting
  const sync = () => {
    halt();
    const motion: Motion = reducedMotion.matches ? "off" : paused || document.hidden ? "paused" : "running";
    onMotion?.(motion);
    if (motion !== "running") return;
    prepare(itemsAt(groups, current + 1));
    holdStart = Date.now();
    timer = window.setTimeout(advance, holdLeft);
  };

  const advance = () => {
    timer = undefined;
    const next = (current + 1) % steps;
    if (ready(itemsAt(groups, next))) show(next);
    else holdLeft = holdMs;
    sync();
  };

  const setPaused = (value: boolean) => {
    paused = value;
    toggle.setAttribute("aria-label", `${value ? "Play" : "Pause"} ${name}`);
    toggle.querySelector("[data-rotator-label]")!.textContent = value ? "Play" : "Pause";
    toggle.querySelector<HTMLElement>("[data-rotator-icon=pause]")!.hidden = value;
    toggle.querySelector<HTMLElement>("[data-rotator-icon=play]")!.hidden = !value;
    sync();
  };

  const applyMotionPreference = () => {
    toggle.hidden = reducedMotion.matches;
    if (reducedMotion.matches) {
      onMotion?.("off");
      show(0);
    }
    sync();
  };

  toggle.addEventListener("click", () => setPaused(!paused));
  reducedMotion.addEventListener("change", applyMotionPreference);
  document.addEventListener("visibilitychange", sync);
  onShow?.(0);
  applyMotionPreference();
}
