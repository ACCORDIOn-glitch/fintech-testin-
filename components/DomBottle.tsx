"use client";

import type { CSSProperties } from "react";

/**
 * DomBottle — high-quality 2D bottle placeholder.
 * Correct proportions + positioning. Swap 1:1 with <BottleCanvas modelUrl="...glb" />
 * when final assets arrive. The dashed tag marks it as replaceable.
 */
export default function DomBottle({
  name,
  numeral,
  glass = "#E8E2D2",
  liquid = "#EFE8D6",
  accent = "#33473A",
  ink = "#14120D",
  height = 460,
  tag = true,
  style,
  className = "",
}: {
  name: string;
  numeral: string;
  glass?: string;
  liquid?: string;
  accent?: string;
  ink?: string;
  height?: number;
  tag?: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  const w = height * 0.28;
  return (
    <div className={`dom-bottle relative flex flex-col items-center ${className}`} style={style}>
      <div style={{ width: w, height }} className="relative">
        {/* cork */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-0"
          style={{
            width: w * 0.2,
            height: height * 0.09,
            background: "#2b2118",
            borderRadius: "3px 3px 0 0",
          }}
        />
        {/* neck ring */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            top: height * 0.09,
            width: w * 0.26,
            height: height * 0.02,
            background: accent,
          }}
        />
        {/* neck glass */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            top: height * 0.11,
            width: w * 0.3,
            height: height * 0.2,
            background: `linear-gradient(90deg, rgba(0,0,0,0.28), rgba(255,255,255,0.35) 22%, ${glass} 45%, ${glass} 60%, rgba(0,0,0,0.3))`,
            clipPath: "polygon(6% 0, 94% 0, 100% 100%, 0% 100%)",
          }}
        />
        {/* shoulder + body */}
        <div
          className="absolute left-1/2 -translate-x-1/2 overflow-hidden"
          style={{
            top: height * 0.31,
            width: w,
            height: height * 0.69,
            borderRadius: `${w * 0.16}px ${w * 0.16}px ${w * 0.08}px ${w * 0.08}px`,
            background: `linear-gradient(90deg, rgba(0,0,0,0.4) 0%, rgba(255,255,255,0.5) 12%, ${glass} 30%, ${liquid} 50%, ${glass} 72%, rgba(0,0,0,0.42) 100%)`,
            border: "1px solid rgba(20,18,13,0.35)",
          }}
        >
          {/* liquid core */}
          <div
            className="absolute inset-x-[10%] bottom-[6%] top-[18%]"
            style={{
              background: `linear-gradient(180deg, ${liquid}, rgba(0,0,0,0.18))`,
              borderRadius: 6,
              opacity: 0.9,
            }}
          />
          {/* specular highlight */}
          <div
            className="absolute top-[4%] bottom-[4%] left-[10%] w-[10%] rounded-full"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.85), rgba(255,255,255,0.05))" }}
          />
          <div
            className="absolute top-[8%] bottom-[8%] right-[9%] w-[4%] rounded-full bg-white/30"
          />
          {/* label */}
          <div
            className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center"
            style={{
              top: "34%",
              width: "72%",
              height: "40%",
              background: "#F2ECE0",
              border: `1px solid ${ink}22`,
            }}
          >
            <p style={{ color: ink, fontSize: 9, letterSpacing: "0.3em" }}>AGUAVIDA</p>
            <p className="font-display italic" style={{ color: ink, fontSize: 22, lineHeight: 1 }}>
              {numeral}
            </p>
            <div style={{ width: 26, height: 1, background: accent, margin: "6px 0" }} />
            <p style={{ color: ink, fontSize: 10, letterSpacing: "0.22em" }}>{name.toUpperCase()}</p>
            <p style={{ color: ink, fontSize: 7, letterSpacing: "0.18em", opacity: 0.6, marginTop: 4 }}>
              100% AGAVE · JALISCO
            </p>
          </div>
        </div>
        {/* base shadow */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -bottom-6 h-4 rounded-[50%]"
          style={{ width: w * 1.15, background: "rgba(11,10,8,0.25)", filter: "blur(10px)" }}
        />
      </div>
      {tag && (
        <p className="asset-tag mt-8 whitespace-nowrap" style={{ color: ink }}>
          Bottle placeholder — {name}
        </p>
      )}
    </div>
  );
}
