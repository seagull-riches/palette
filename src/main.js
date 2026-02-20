import "./style.css";

const state = {
  baseColor: "#3b82f6",
  scheme: "analogous",
  count: 6
};

const baseColorInput = document.querySelector("#baseColor");
const schemeSelect = document.querySelector("#scheme");
const countInput = document.querySelector("#count");
const countLabel = document.querySelector("#countLabel");
const randomizeButton = document.querySelector("#randomize");
const paletteGrid = document.querySelector("#paletteGrid");
const notice = document.querySelector("#notice");

baseColorInput.addEventListener("input", (event) => {
  state.baseColor = event.target.value;
  render();
});

schemeSelect.addEventListener("change", (event) => {
  state.scheme = event.target.value;
  render();
});

countInput.addEventListener("input", (event) => {
  state.count = Number(event.target.value);
  countLabel.textContent = String(state.count);
  render();
});

randomizeButton.addEventListener("click", () => {
  state.baseColor = randomHexColor();
  baseColorInput.value = state.baseColor;
  render();
});

render();

function render() {
  const palette = generatePalette(state.baseColor, state.scheme, state.count);
  paletteGrid.innerHTML = "";

  for (const color of palette) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "swatch";
    card.style.setProperty("--swatch-color", color);
    card.innerHTML = `<span>${color.toUpperCase()}</span>`;
    card.addEventListener("click", () => copyColor(color));
    paletteGrid.appendChild(card);
  }
}

async function copyColor(color) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(color);
    } else {
      const area = document.createElement("textarea");
      area.value = color;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }

    notice.textContent = `${color.toUpperCase()} copied`;
    window.clearTimeout(copyColor.timerId);
    copyColor.timerId = window.setTimeout(() => {
      notice.textContent = "Click a swatch to copy HEX.";
    }, 1200);
  } catch {
    notice.textContent = "Clipboard permission blocked.";
  }
}

copyColor.timerId = null;

function generatePalette(hex, scheme, count) {
  const base = hexToHsl(hex);

  if (scheme === "monochrome") {
    return buildMonochrome(base, count);
  }

  if (scheme === "complementary") {
    return buildComplementary(base, count);
  }

  if (scheme === "triadic") {
    return buildTriadic(base, count);
  }

  return buildAnalogous(base, count);
}

function buildAnalogous(base, count) {
  const span = 48;
  const step = count > 1 ? span / (count - 1) : span;
  const startHue = base.h - span / 2;

  return Array.from({ length: count }, (_, index) =>
    hslToHex({
      h: normalizeHue(startHue + step * index),
      s: base.s,
      l: base.l
    })
  );
}

function buildMonochrome(base, count) {
  const minLightness = clamp(base.l - 35, 12, 88);
  const maxLightness = clamp(base.l + 30, 12, 88);

  return Array.from({ length: count }, (_, index) => {
    const ratio = count > 1 ? index / (count - 1) : 0;
    return hslToHex({
      h: base.h,
      s: clamp(base.s + 6, 28, 92),
      l: minLightness + (maxLightness - minLightness) * ratio
    });
  });
}

function buildComplementary(base, count) {
  const complementHue = normalizeHue(base.h + 180);
  const firstHalf = Math.ceil(count / 2);
  const secondHalf = Math.floor(count / 2);
  const palette = [];

  for (let index = 0; index < firstHalf; index += 1) {
    const ratio = firstHalf > 1 ? index / (firstHalf - 1) : 0.5;
    palette.push(
      hslToHex({
        h: base.h,
        s: base.s,
        l: clamp(base.l - 14 + ratio * 28, 10, 92)
      })
    );
  }

  for (let index = 0; index < secondHalf; index += 1) {
    const ratio = secondHalf > 1 ? index / (secondHalf - 1) : 0.5;
    palette.push(
      hslToHex({
        h: complementHue,
        s: clamp(base.s + 8, 20, 95),
        l: clamp(base.l - 18 + ratio * 34, 10, 92)
      })
    );
  }

  return palette;
}

function buildTriadic(base, count) {
  const triad = [base.h, normalizeHue(base.h + 120), normalizeHue(base.h + 240)];

  return Array.from({ length: count }, (_, index) => {
    const hue = triad[index % triad.length];
    const cycle = Math.floor(index / triad.length);
    const lightnessShift = (cycle % 2 === 0 ? 1 : -1) * (7 + cycle * 4);

    return hslToHex({
      h: hue,
      s: clamp(base.s + (index % 2 === 0 ? 3 : -4), 24, 94),
      l: clamp(base.l + lightnessShift, 14, 88)
    });
  });
}

function hexToHsl(hex) {
  const normalized = hex.replace("#", "");
  const chunk = normalized.length === 3
    ? normalized.split("").map((char) => char + char).join("")
    : normalized;

  const r = Number.parseInt(chunk.slice(0, 2), 16) / 255;
  const g = Number.parseInt(chunk.slice(2, 4), 16) / 255;
  const b = Number.parseInt(chunk.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;

  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));

    switch (max) {
      case r:
        hue = 60 * (((g - b) / delta) % 6);
        break;
      case g:
        hue = 60 * ((b - r) / delta + 2);
        break;
      default:
        hue = 60 * ((r - g) / delta + 4);
    }
  }

  return {
    h: normalizeHue(hue),
    s: saturation * 100,
    l: lightness * 100
  };
}

function hslToHex({ h, s, l }) {
  const saturation = s / 100;
  const lightness = l / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const segment = h / 60;
  const x = chroma * (1 - Math.abs((segment % 2) - 1));
  const match = lightness - chroma / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (segment >= 0 && segment < 1) {
    r = chroma;
    g = x;
  } else if (segment < 2) {
    r = x;
    g = chroma;
  } else if (segment < 3) {
    g = chroma;
    b = x;
  } else if (segment < 4) {
    g = x;
    b = chroma;
  } else if (segment < 5) {
    r = x;
    b = chroma;
  } else {
    r = chroma;
    b = x;
  }

  return `#${toHex(r + match)}${toHex(g + match)}${toHex(b + match)}`;
}

function toHex(value) {
  return Math.round(clamp(value, 0, 1) * 255)
    .toString(16)
    .padStart(2, "0");
}

function normalizeHue(hue) {
  const result = hue % 360;
  return result < 0 ? result + 360 : result;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function randomHexColor() {
  return `#${Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0")}`;
}

