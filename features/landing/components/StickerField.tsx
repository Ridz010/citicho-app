"use client";

import { useRef, type CSSProperties, type ComponentType } from "react";
import {
  BulbSticker,
  BurstSticker,
  CurlArrowDoodle,
  HeartSticker,
  ScribbleDoodle,
  SmileDoodle,
  SparkleSticker,
} from "@/components/ui/Stickers";
import { Draggable, gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, scrollStart } from "@/lib/motion";

const stickers = {
  sparkle: SparkleSticker,
  burst: BurstSticker,
  bulb: BulbSticker,
  heart: HeartSticker,
  smile: SmileDoodle,
  scribble: ScribbleDoodle,
  curl: CurlArrowDoodle,
} satisfies Record<string, ComponentType<{ className?: string; fill?: string; style?: CSSProperties }>>;

export type StickerKind = keyof typeof stickers;

export interface StickerSpec {
  kind: StickerKind;
  /** Position inside the section: any of top/right/bottom/left as CSS lengths. */
  at: Pick<CSSProperties, "top" | "right" | "bottom" | "left">;
  /** Width in rem. */
  size: number;
  rotate?: number;
  fill?: string;
  /** Hidden below 900 px, where the margins are too narrow for it. */
  wide?: boolean;
}

/** Fine pointers only: on touch screens a drag would fight the page scroll. */
const dragQuery = "(prefers-reduced-motion: no-preference) and (pointer: fine)";

/**
 * Stickers on the margins of a landing section. They are slapped on when the
 * section scrolls in, float a little, wiggle under the cursor, and can be
 * pulled away with the mouse: let go and they spring back to their place.
 * Purely decorative, so they are hidden from assistive technology.
 */
export default function StickerField({ items, className }: { items: StickerSpec[]; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const slots = gsap.utils.toArray<HTMLElement>(".sticker-slot", root);
      const media = gsap.matchMedia();

      media.add(motionQuery.full, () => {
        gsap.from(slots, {
          scale: 0,
          rotation: (index) => (index % 2 ? 40 : -40),
          duration: motionDuration.settle,
          ease: motionEase.slap,
          stagger: 0.09,
          scrollTrigger: { trigger: root.parentElement ?? root, start: scrollStart.enter, once: true },
        });
        slots.forEach((slot, index) => {
          const art = slot.firstElementChild;
          if (!art) return;
          gsap.to(art, {
            y: index % 2 ? 7 : -7,
            rotation: index % 2 ? -4 : 4,
            duration: 2.4 + (index % 3) * 0.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });
      });

      media.add(dragQuery, () => {
        const draggables = slots.flatMap((slot) =>
          Draggable.create(slot, {
            type: "x,y",
            zIndexBoost: true,
            onPress() {
              gsap.to(slot, { scale: 1.12, duration: 0.15 });
            },
            onRelease() {
              gsap.to(slot, { x: 0, y: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, 0.45)" });
            },
          }),
        );
        const wiggles = slots.map((slot) => {
          const wiggle = () =>
            gsap.fromTo(
              slot,
              { rotation: 0 },
              { keyframes: { rotation: [0, -10, 8, -4, 0] }, duration: 0.6, ease: "none", overwrite: "auto" },
            );
          slot.addEventListener("mouseenter", wiggle);
          return () => slot.removeEventListener("mouseenter", wiggle);
        });
        return () => {
          draggables.forEach((draggable) => draggable.kill());
          wiggles.forEach((remove) => remove());
        };
      });

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={["sticker-field", className].filter(Boolean).join(" ")} aria-hidden>
      {items.map((item, index) => {
        const Sticker = stickers[item.kind];
        return (
          <span
            key={index}
            className="sticker-slot"
            data-wide={item.wide ? "" : undefined}
            style={{ ...item.at, width: `${item.size}rem`, rotate: `${item.rotate ?? 0}deg` }}
          >
            <Sticker className="block w-full" fill={item.fill} />
          </span>
        );
      })}
    </div>
  );
}
