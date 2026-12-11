import Image from "next/image";

/**
 * The CitiCho logo in both themes. The dark file is the same drawing with the
 * navy wordmark switched to paper white, so the logo no longer needs a white
 * plate behind it on a navy page. CSS in globals.css shows one of the two.
 */
export default function BrandLogo({
  width,
  height,
  className,
  preload,
}: {
  width: number;
  height: number;
  className?: string;
  preload?: boolean;
}) {
  const classes = (theme: string) =>
    ["brand-logo", theme, className].filter(Boolean).join(" ");
  return (
    <>
      <Image
        src="/citicho-logo.svg"
        alt=""
        width={width}
        height={height}
        preload={preload}
        className={classes("brand-logo-light")}
      />
      <Image
        src="/citicho-logo-dark.svg"
        alt=""
        width={width}
        height={height}
        className={classes("brand-logo-dark")}
      />
    </>
  );
}
