/** Marka imi: sivri kemer içinde Kız Kulesi */
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M4 38V19C4 10 11 6 20 2c9 4 16 8 16 17v19z" fill="#d4a23f" />
      <path d="M19.4 8h1.2v5h-1.2zM20 12c2 1.700 3.500 3 3.500 5h-7c0-2 1.500-3.300 3.500-5zM15 17h10v2H15zM16.500 19h7v6h-7zM14.500 25h11v2h-11zM15.500 27h9l.800 7H14.700zM9 34h22v2H9z" fill="#13233f" />
    </svg>
  );
}
