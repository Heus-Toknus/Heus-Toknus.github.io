(() => {
  const scene = document.querySelector(".night");
  const sky = scene.querySelector(".sky");
  const field = scene.querySelector("#field");
  const moon = scene.querySelector(".moon");
  const meadow = scene.querySelector(".meadow");
  const grass = meadow.querySelectorAll("canvas");
  const lights = scene.querySelector(".fireflies");
  const meteors = scene.querySelector(".meteors");
  const motion = () => document.documentElement.dataset.motion === "on";

  const gentle = () => Meadow.state.intensity === "gentle" || Meadow.state.power;

  // Keep the original seeded landscape. Only rasterize on resize; the two
  // strips of grass can then bend independently without repainting the sky.
  function paint() {
    const w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    const mobile = scene.clientWidth <= 760;
    const d = Math.min(devicePixelRatio, 2, Math.sqrt(3600000 / (w * h)));
    function layer(canvas) {
      const height = canvas.clientHeight;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(height * d);
      const context = canvas.getContext("2d");
      context.setTransform(d, 0, 0, d, 0, (height - h) * d);
      return context;
    }
    const landscape = layer(field);
    let c = landscape;
    const [far, near] = Array.from(grass, layer);
    let seed = 371;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const x = w * (mobile ? .76 : .744), y = h * (mobile ? .307 : .391);
    const r = Math.min(h * .103, w * .097);
    Object.assign(moon.style, { left: x + "px", top: y + "px", width: 2*r + "px", height: 2*r + "px" });
    moon.hidden = !motion();

    function dot(a, b, size, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(a, b, size, 0, Math.PI * 2);
      c.fill();
    }
    function glow(a, b, size, color) {
      const g = c.createRadialGradient(a, b, 0, a, b, size);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      dot(a, b, size, g);
    }

    const skyColor = c.createLinearGradient(0, 0, 0, h);
    ["#080910", "#171722", "#453831", "#b47b3b", "#211914"].forEach((color, i) => skyColor.addColorStop(i/4, color));
    c.fillStyle = skyColor;
    c.fillRect(0, 0, w, h);
    glow(x, y + r*2, r*6, "#ffbf5e88");
    for (let i = 0; i < w*.69; i++) {
      const a = rand()*w, b = rand()*h*.64, s = rand()**5*1.4 + .24;
      dot(a, b, s, "rgba(255,231,186," + rand() + ")");
      if (s > 1.48) glow(a, b, 10, "#ffcf7060");
    }
    glow(x, y, r*2.4, "#ffda73a6");
    dot(x, y, r, "#fff0c2");
    for (let i = 0; i < 3400; i++) {
      const t = rand()*6.28, q = Math.sqrt(rand())*.96*r;
      dot(x + Math.cos(t)*q, y + Math.sin(t)*q, rand()*r*.043, "#93551b0d");
    }
    for (let i = 0; i < 110; i++) {
      c.save();
      c.translate(rand()*w, h*(.34 + rand()*.34));
      c.scale(1, .025 + rand()*.06);
      glow(0, 0, rand()*w*.21, "#ffd98d24");
      c.restore();
    }

    function pine(a, b, size) {
      c.beginPath();
      c.moveTo(a, b - size);
      for (const sign of [1, -1]) {
        for (let j = 0; j < 18; j++) {
          const k = sign === 1 ? j : 17 - j;
          c.lineTo(a + sign*(k+1)*size*(.004+rand()*.008), b - size*(1-k/19));
        }
        c.lineTo(a, sign === 1 ? b+3 : b-size);
      }
      c.fill();
    }
    const layers = ["#85613f", "#644b36", "#453629", "#2e241e", "#191719", "#0b0b0e"];
    layers.forEach((color, i) => {
      c.fillStyle = color;
      const ridge = a => h*((mobile ? .44 : .53) + i*.063 + .039*Math.sin(a/w*8+i*3)
        + .021*Math.sin(a/w*19+i) + .008*Math.sin(a/14+i) + .003*Math.sin(a/4) - .13*Math.max(0, a/w-.8)*5);
      c.beginPath();
      c.moveTo(0, h);
      for (let a = 0; a <= w+1; a++) c.lineTo(a, ridge(a)+rand()*2);
      c.lineTo(w, h);
      c.fill();
      if (i > 1) {
        for (let a = 0; a < w; a += 2+rand()*4) {
          pine(a, ridge(a)+4, (4+rand()**3*i*i*1.6)*(a/w > .84 ? 1.4 : .6));
        }
      }
      if (i < 4) glow(x, h*(mobile ? .53 : .64), w*.28, "#ffb7513a");
    });
    for (let i = 0; i < 8; i++) {
      const a = x-r*2.6+rand()*r*1.7, b = y+rand()*r*.8, s = rand()*6+2;
      c.strokeStyle = "#291f1a";
      c.beginPath();
      c.moveTo(a-s, b-s*.4);
      c.quadraticCurveTo(a, b, a, b+s*.3);
      c.quadraticCurveTo(a+s*.3, b-s*.45, a+s, b-s*.55);
      c.stroke();
    }
    for (let i = 0; i < w*5; i++) {
      const a = rand()*w, p = i/(w*5);
      c = p < .56 ? far : near;
      const b = h*(.84+.23*p+.038*Math.sin(a/w*10)-.11*(a/w)**5);
      const len = (.16+rand()**3)*h*(.07+p*.18), dx = -len*(.14+rand()*.63);
      c.lineWidth = .4+p*rand()*2;
      c.strokeStyle = rand() < .24 ? "rgba(240,179,83,"+rand()*.68+")" : "#100e0c";
      c.beginPath();
      c.moveTo(a, b);
      c.quadraticCurveTo(a+dx*.19, b-len*.62, a+dx, b-len);
      c.stroke();
      if (rand() < .048) {
        c.fillStyle = rand() < .58 ? "#e2ad60a8" : "#15110e";
        c.beginPath();
        c.ellipse(a+dx, b-len, 1+p, len*.11, -.8, 0, 7);
        c.fill();
      }
    }
    for (let i = 0; i < w*.2; i++) {
      const a = rand()*w, b = h*(.52+rand()*.45), s = .45+rand()**3*2;
      glow(a, b, s*7, "#ffc24388");
      dot(a, b, s, "#ffe096");
    }

    // Apply the original vignette once per layer, preserving transparent
    // pixels between the blades instead of blending a viewport-sized overlay.
    for (const ctx of [landscape, far, near]) {
      ctx.globalCompositeOperation = "source-atop";
      const bottom = ctx.createLinearGradient(0, 0, 0, h);
      const side = ctx.createLinearGradient(0, 0, w, 0);
      if (mobile) {
        side.addColorStop(0, "#07060b9e");
        side.addColorStop(1, "#07060b00");
        bottom.addColorStop(0, "#07060b75");
        bottom.addColorStop(.36, "#07060b00");
        bottom.addColorStop(.59, "#07060b88");
        bottom.addColorStop(.85, "#07060b32");
      } else {
        side.addColorStop(0, "#060609de");
        side.addColorStop(.31, "#08070b95");
        side.addColorStop(.68, "#08070b00");
        bottom.addColorStop(.78, "#07060b00");
      }
      bottom.addColorStop(1, "#07060b");
      for (const gradient of mobile ? [side, bottom] : [bottom, side]) {
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }
  new ResizeObserver(paint).observe(field);

  for (let i = 1; i <= 22; i++) {
    const spark = document.createElement("i");
    spark.style.left = 32 + i*23%66 + "%";
    spark.style.top = 53 + i*13%39 + "%";
    spark.style.animationDelay = -i*.73 + "s";
    spark.style.animationDuration = 6 + i%7 + "s";
    lights.append(spark);
  }

  let visible = false, frame = 0, dx = 0, dy = 0;
  function shift() {
    frame = 0;
    const depth = (gentle() ? .4 : 1) * Math.min(1, Math.max(0, scrollY / scene.clientHeight));
    sky.style.transform = `translate3d(${Math.round(dx*3)}px, ${Math.round(dy*2 + depth*36)}px, 0)`;
    meadow.style.transform = `translate3d(${-dx*7}px, ${-dy*3}px, 0)`;
  }
  function queue() {
    if (visible && motion() && !Meadow.state.power && !frame) frame = requestAnimationFrame(shift);
  }
  scene.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !motion()) return;
    dx = event.clientX / scene.clientWidth * 2 - 1;
    dy = (event.clientY + scrollY) / scene.clientHeight * 2 - 1;
    queue();
  }, { passive: true });
  scene.addEventListener("pointerleave", () => { dx = dy = 0; queue(); });
  window.addEventListener("scroll", queue, { passive: true });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scene.classList.toggle("rest", !visible);
    queue();
  }).observe(scene);

  // A bounded, local swarm leaves the ambient lights on their own flight paths.
  const swarm = document.createElement("div");
  swarm.className = "swarm";
  swarm.setAttribute("aria-hidden", "true");
  scene.append(swarm);
  const particles = Array.from({ length: 24 }, () => {
    const insect = document.createElement("i");
    swarm.append(insect);
    return insect;
  });
  function clearSwarm() {
    swarm.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  }

  scene.addEventListener("click", event => {
    if (!motion() || event.target.closest("a,button") || !window.getSelection().isCollapsed) return;
    const box = scene.getBoundingClientRect();
    const y = event.clientY - box.top;
    if (y < box.height * .45) return;
    Meadow.award("light");
    clearSwarm();
    swarm.style.left = event.clientX - box.left + "px";
    swarm.style.top = y + "px";
    const reach = Math.min(200, box.width * .32);
    const count = gentle() ? 8 : (box.width <= 760 ? 16 : particles.length);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.4;
      const radius = reach * (.4 + Math.random() * .6);
      const orbit = 9 + Math.random() * 27;
      const size = .55 + Math.random() * .68;
      const drift = reach * (.15 + Math.random() * .85);
      const frames = [];
      // Sample the curved path once. Only transform and opacity animate.
      for (let step = 0; step <= 40; step++) {
        const t = step / 40;
        const gather = Math.max(0, 1 - t / .42) ** 2;
        const release = Math.max(0, (t - .52) / .48);
        const r = orbit + radius * (gather + release * .52);
        const phase = angle + t * (4 + i % 4);
        const x = Math.cos(phase) * r - drift * release;
        const dy = Math.sin(phase) * r * .78 - (90 + drift * .5) * release;
        const pulse = .82 + .18 * Math.sin(angle + 16 * t);
        frames.push({
          transform: `translate3d(${x}px,${dy}px,0) scale(${size * pulse})`,
          opacity: Math.min(1, t * 8, (1 - t) * 3) * pulse
        });
      }
      particles[i].animate(frames, { duration: 2200 + Math.random() * 1200, delay: i * 9 });
    }
  });

  let hits = 0, last = -Infinity;
  moon.addEventListener("click", () => {
    const now = performance.now();
    if (now - last > 1800) hits = 0;
    last = now;
    hits++;
    moon.animate({ opacity: [0, 1, 0] }, 700);
    if (hits !== 3) return;
    hits = 0;
    Meadow.award("wish");
    meteors.replaceChildren();
    for (let i = 0; i < (gentle() ? 5 : 13); i++) {
      const streak = document.createElement("i");
      streak.style.left = 15 + Math.random()*95 + "%";
      streak.style.top = Math.random()*27 + "%";
      streak.style.animationDelay = i*170 + "ms";
      streak.addEventListener("animationend", () => streak.remove(), { once: true });
      meteors.append(streak);
    }
  });
  document.addEventListener("site-motion", () => {
    moon.hidden = !motion();
    if (motion() && !Meadow.state.power) return queue();
    cancelAnimationFrame(frame);
    frame = dx = dy = hits = 0;
    sky.style.transform = meadow.style.transform = "";
    meteors.replaceChildren();
    clearSwarm();
    if (motion()) return;
    scene.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  });
})();
