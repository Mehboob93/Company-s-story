// Scrolls to a year card, focuses it and highlights it for two seconds.
export function jumpToYear(event, fy) {
  const card = document.getElementById(`year-${fy}`);
  if (!card) return;
  event.preventDefault();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  card.focus({ preventScroll: true });
  card.classList.add("flash");
  clearTimeout(card.flashTimer);
  card.flashTimer = setTimeout(() => card.classList.remove("flash"), 2000);
}