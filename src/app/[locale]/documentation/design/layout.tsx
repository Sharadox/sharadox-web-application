import type { CSSProperties, ReactNode } from "react";
import { GeistPixelSquare } from "geist/font/pixel/square";
import { GeistSerif } from "geist/font/serif/variable";
import { INTERFACE } from "@sharadox/sharadox-web-library/content/interface";

/**
 * The design system's pages (`/design`): Geist Serif and Geist Pixel, unused elsewhere on sharadox.com, load only
 * here. Their variables are set on this part of the page, so the interface's serif and pixel tokens are read again
 * here, where those variables exist (a custom property reads the variables of the element it is set on).
 */
export default function DesignLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${GeistSerif.variable} ${GeistPixelSquare.variable}`}
      style={
        {
          display: "contents",
          "--serif-font-family": INTERFACE.values["serif-font-family"],
          "--pixel-font-family": INTERFACE.values["pixel-font-family"],
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
