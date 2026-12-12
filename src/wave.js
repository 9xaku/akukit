const wave = document.querySelector("#wave");
const below = "translateY(calc(100% + 10rem))";
const above = "translateY(calc(-100% - 10rem))";
const options = { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" };
let busy = false;

export async function sweep(apply) {
  if (busy) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  busy = true;
  wave.classList.add("active");
  const cover = wave.animate([{ transform: below }, { transform: "translateY(0)" }], options);
  let leave;
  try {
    await cover.finished;
    apply();
    leave = wave.animate([{ transform: "translateY(0)" }, { transform: above }], options);
    await leave.finished;
  } finally {
    cover.cancel();
    leave?.cancel();
    wave.classList.remove("active");
    busy = false;
  }
}
