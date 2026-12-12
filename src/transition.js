let busy = false;

async function play(apply, layers, duration) {
  if (busy) return;
  if (!document.startViewTransition) return apply();
  busy = true;
  try {
    const transition = document.startViewTransition(apply);
    await transition.ready;
    for (const [layer, keyframes] of Object.entries(layers)) {
      document.documentElement.animate(keyframes, {
        duration,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        fill: "both",
        pseudoElement: `::view-transition-${layer}(root)`,
      });
    }
    await transition.finished;
  } finally {
    busy = false;
  }
}

export function reveal(origin, apply) {
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  return play(apply, { new: { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] } }, 700);
}

export function slide(apply) {
  return play(
    apply,
    {
      old: { transform: ["translateX(0)", "translateX(-100%)"] },
      new: { transform: ["translateX(100%)", "translateX(0)"] },
    },
    750,
  );
}
