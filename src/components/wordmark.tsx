/** Marca: o nome com um pequeno sinal âmbar, como a luz de "chamando" de um balcão. */
export function Wordmark({ size = "md" }: { size?: "md" | "lg" }) {
  const text = size === "lg" ? "text-4xl sm:text-5xl" : "text-xl";
  const dot = size === "lg" ? "size-3" : "size-2";
  return (
    <span className={`inline-flex items-baseline gap-2 font-extrabold tracking-tight ${text}`}>
      Balcão
      <span aria-hidden className={`${dot} rounded-full bg-signal`} />
    </span>
  );
}
