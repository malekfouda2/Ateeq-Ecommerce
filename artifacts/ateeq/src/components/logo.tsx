interface LogoProps {
  variant?: "default" | "light";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  sm: { arabic: "text-2xl", latin: "text-[0.45rem] tracking-[0.35em] mt-0.5" },
  md: { arabic: "text-3xl", latin: "text-[0.5rem] tracking-[0.4em] mt-1" },
  lg: { arabic: "text-5xl", latin: "text-[0.6rem] tracking-[0.5em] mt-1" },
  xl: { arabic: "text-7xl md:text-8xl", latin: "text-[0.65rem] tracking-[0.6em] mt-2" },
};

export function Logo({ variant = "default", size = "md", className = "" }: LogoProps) {
  const s = sizes[size];
  const arabic = variant === "light" ? "text-[hsl(40,33%,96%)]" : "text-foreground";
  const latin = variant === "light" ? "text-[hsl(40,33%,80%)]" : "text-foreground/60";

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <span className={`font-serif leading-none ${s.arabic} ${arabic}`}>عتيق</span>
      <span className={`font-sans uppercase ${s.latin} ${latin}`}>ATEEQ</span>
    </div>
  );
}

export function LogoMark({ variant = "default", className = "" }: { variant?: "default" | "light"; className?: string }) {
  return <Logo variant={variant} size="md" className={className} />;
}
