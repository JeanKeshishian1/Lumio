"use client";

import { useEffect, useState } from "react";

import type { ShareCard } from "@/lib/domain/sharecard";

const WIDTH = 1080;
const HEIGHT = 1350;

type Palette = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentContrast: string;
  accentSoft: string;
  accentStrong: string;
  core: string;
  sans: string;
  serif: string;
};

/**
 * The weekly recap as a picture to share (PLAN 3.14): drawn on a canvas in
 * the app's own colours (read from the theme tokens, so it follows the
 * accent and light or dark mode), then shared with the phone's share sheet
 * or saved as a PNG. Nothing leaves the device unless the learner shares it.
 */
export function ShareRecapCard({ card }: { card: ShareCard }) {
  const [blob, setBlob] = useState<Blob>();
  const [url, setUrl] = useState<string>();
  const [status, setStatus] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    let made: string | undefined;
    void (async () => {
      await document.fonts?.ready;
      const canvas = document.createElement("canvas");
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
      const context = canvas.getContext("2d");
      if (!context) return;
      draw(context, card, readPalette());
      canvas.toBlob((png) => {
        if (!png || cancelled) return;
        made = URL.createObjectURL(png);
        setBlob(png);
        setUrl(made);
      }, "image/png");
    })();
    return () => {
      cancelled = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [card]);

  const file = blob
    ? new File([blob], card.fileName, { type: "image/png" })
    : undefined;
  const canShareFile =
    file !== undefined &&
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: "My week with Papatya" });
      setStatus(undefined);
    } catch (err) {
      // Closing the share sheet isn't an error worth showing.
      if ((err as Error).name !== "AbortError") {
        setStatus("Couldn't share it. Save the image instead.");
      }
    }
  };

  return (
    <section
      aria-labelledby="share-title"
      className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="share-title" className="font-bold">
          Share your week
        </h2>
        <p className="text-muted text-sm">
          A picture of this week to send to a friend or post.
        </p>
      </div>
      {url ? (
        // A generated blob URL: next/image can't optimise it.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          width={WIDTH}
          height={HEIGHT}
          alt={`Weekly recap card for ${card.range}: ${card.hero} studied, ${card.stats.map((s) => `${s.label.toLowerCase()} ${s.value}`).join(", ")}.`}
          className="border-border mx-auto h-auto w-full max-w-xs rounded-2xl border"
        />
      ) : (
        <div className="bg-surface-sunken mx-auto aspect-[4/5] w-full max-w-xs animate-pulse rounded-2xl motion-reduce:animate-none" />
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        {canShareFile ? (
          <button
            type="button"
            onClick={share}
            className="bg-accent text-accent-contrast min-h-11 flex-1 rounded-full px-6 font-bold"
          >
            Share
          </button>
        ) : null}
        {url ? (
          <a
            href={url}
            download={card.fileName}
            className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-6 font-bold ${
              canShareFile
                ? "border-border text-accent-strong border"
                : "bg-accent text-accent-contrast"
            }`}
          >
            Save image
          </a>
        ) : null}
      </div>
      <p role="status" className="text-muted text-sm">
        {status}
      </p>
    </section>
  );
}

/** The theme's colours and fonts, resolved to values a canvas takes. */
function readPalette(): Palette {
  const probe = document.createElement("span");
  probe.style.display = "none";
  document.body.append(probe);
  const color = (token: string) => {
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color;
  };
  probe.className = "font-serif";
  const serif = getComputedStyle(probe).fontFamily;
  probe.className = "";
  const palette = {
    bg: color("--bg"),
    surface: color("--surface"),
    text: color("--text"),
    muted: color("--muted"),
    accent: color("--accent"),
    accentContrast: color("--accent-contrast"),
    accentSoft: color("--accent-soft"),
    accentStrong: color("--accent-strong"),
    core: color("--flame-core"),
    sans: getComputedStyle(document.body).fontFamily,
    serif,
  };
  probe.remove();
  return palette;
}

function roundRect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

/** A small line-art daisy, like Papatya. */
function daisy(c: CanvasRenderingContext2D, x: number, y: number, p: Palette) {
  c.save();
  c.translate(x, y);
  c.lineWidth = 5;
  c.strokeStyle = p.accentStrong;
  for (let i = 0; i < 10; i += 1) {
    c.save();
    c.rotate((i * Math.PI * 2) / 10);
    c.beginPath();
    c.ellipse(0, -46, 15, 28, 0, 0, Math.PI * 2);
    c.fillStyle = p.surface;
    c.fill();
    c.stroke();
    c.restore();
  }
  c.beginPath();
  c.arc(0, 0, 28, 0, Math.PI * 2);
  c.fillStyle = p.core;
  c.fill();
  c.stroke();
  c.fillStyle = p.accentStrong;
  for (const dx of [-10, 10]) {
    c.beginPath();
    c.arc(dx, -4, 4, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  c.arc(0, 4, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  c.stroke();
  c.restore();
}

function draw(c: CanvasRenderingContext2D, card: ShareCard, p: Palette) {
  const font = (weight: number, size: number, family: string) =>
    `${weight} ${size}px ${family}`;
  c.textBaseline = "alphabetic";

  c.fillStyle = p.bg;
  c.fillRect(0, 0, WIDTH, HEIGHT);
  roundRect(c, 60, 60, WIDTH - 120, HEIGHT - 120, 56);
  c.fillStyle = p.surface;
  c.fill();

  // Header: the daisy, the app's name and the week.
  daisy(c, 190, 220, p);
  c.fillStyle = p.text;
  c.font = font(600, 72, p.serif);
  c.fillText("Papatya", 300, 205);
  c.fillStyle = p.muted;
  c.font = font(700, 40, p.sans);
  c.fillText(`My week · ${card.range}`, 300, 262);

  // The big number.
  roundRect(c, 120, 360, WIDTH - 240, 260, 40);
  c.fillStyle = p.accentSoft;
  c.fill();
  c.fillStyle = p.accentStrong;
  c.font = font(700, 40, p.sans);
  c.fillText("Studied", 170, 435);
  c.fillStyle = p.text;
  c.font = font(600, 130, p.serif);
  c.fillText(card.hero, 165, 565, WIDTH - 330);

  // Four stats in a grid.
  card.stats.forEach((stat, i) => {
    const x = 120 + (i % 2) * 430;
    const y = 680 + Math.floor(i / 2) * 200;
    roundRect(c, x, y, 410, 170, 32);
    c.strokeStyle = p.accentSoft;
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = p.muted;
    c.font = font(700, 34, p.sans);
    c.fillText(stat.label, x + 36, y + 62);
    c.fillStyle = p.text;
    c.font = font(600, 64, p.serif);
    c.fillText(stat.value, x + 36, y + 136, 340);
  });

  // The week's days: filled when they counted.
  card.days.forEach((day, i) => {
    const x = 180 + i * 120;
    const y = 1135;
    c.beginPath();
    c.arc(x, y, 38, 0, Math.PI * 2);
    c.fillStyle = day.counted ? p.accent : p.surface;
    c.fill();
    c.strokeStyle = day.counted ? p.accent : p.accentSoft;
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = day.counted ? p.accentContrast : p.muted;
    c.font = font(800, 32, p.sans);
    c.textAlign = "center";
    c.fillText(day.letter, x, y + 11);
    c.textAlign = "start";
  });

  c.fillStyle = p.accentStrong;
  c.font = font(700, 38, p.sans);
  c.textAlign = "center";
  c.fillText(card.cheer, WIDTH / 2, 1240, WIDTH - 200);
  c.textAlign = "start";
}
