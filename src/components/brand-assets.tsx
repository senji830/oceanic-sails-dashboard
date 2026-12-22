"use client";

import React, { useId } from "react";

interface OceanicWordmarkProps {
  width: number | string;
  height: number | string;
  white?: boolean;
  className?: string;
}

/**
 * Renders the exact original /ui/Oceanic Sails.png rotated -90deg
 * so the calligraphic two-line wordmark ("Oceanic" / "Sails") reads horizontally.
 */
export function OceanicWordmark({
  width,
  height,
  white = false,
  className = "",
}: OceanicWordmarkProps) {
  const imgHeight =
    typeof width === "number"
      ? Math.round(width * 1.19)
      : `calc(${width} * 1.19)`;

  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-visible select-none shrink-0 ${className}`}
      style={{ width, height }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/ui/Oceanic Sails.png"
        alt="Oceanic Sails"
        className={`pointer-events-none select-none ${
          white ? "brightness-0 invert" : ""
        }`}
        style={{
          position: "absolute",
          height: imgHeight,
          width: "auto",
          maxWidth: "none",
          transform: "rotate(-90deg) translate(1.17%, 1.35%)",
        }}
      />
    </span>
  );
}

interface OceanicEmblemProps {
  size: number | string;
  white?: boolean;
  className?: string;
}

/**
 * Renders the exact original /ui/logo Oceanic Sails.png compass emblem.
 * When `white` is true, an sRGB SVG color-matrix filter keys out the opaque
 * white interior background while converting all blue/gold artwork pixels to
 * crisp white, without modifying the original PNG file.
 */
export function OceanicEmblem({
  size,
  white = false,
  className = "",
}: OceanicEmblemProps) {
  const rawId = useId();
  const filterId = `oceanic-logo-white-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <>
      {white && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="absolute pointer-events-none"
        >
          <defs>
            <filter
              id={filterId}
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
              colorInterpolationFilters="sRGB"
            >
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 1
                        0 0 0 0 1
                        0 0 0 0 1
                        -1.5 -1.5 -1.5 4.35 0"
              />
            </filter>
          </defs>
        </svg>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/ui/logo Oceanic Sails.png"
        alt="Logo Oceanic Sails"
        className={`object-contain select-none shrink-0 ${className}`}
        style={{
          width: size,
          height: size,
          filter: white ? `url(#${filterId})` : undefined,
        }}
      />
    </>
  );
}
