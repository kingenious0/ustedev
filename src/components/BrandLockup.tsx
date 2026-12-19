/**
 * Tagline lockup (wordmark + "Say it. No name attached.").
 * Use only where there is room: landing, sign-up, empty/error pages, emails.
 * The header keeps the small mark + name without the tagline.
 */
export function BrandLockup({
  variant = "dark",
  width = 280,
  className = "",
}: {
  variant?: "dark" | "light";
  width?: number;
  className?: string;
}) {
  const src = variant === "light" ? "/brand/logo-lockup-tagline-light.svg" : "/brand/logo-lockup-tagline-dark.svg";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand SVG, dimensions set inline
    <img
      src={src}
      alt="UsteDev — Say it. No name attached."
      width={width}
      style={{ width, height: "auto" }}
      className={className}
    />
  );
}
