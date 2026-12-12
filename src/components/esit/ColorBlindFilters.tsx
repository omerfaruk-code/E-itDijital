/** Deuteranopia / Protanopia simülasyonu için SVG filtre tanımları (tek kez render edilir). */
export function ColorBlindFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute h-0 w-0">
      <filter id="sim-deuteranopia">
        <feColorMatrix
          type="matrix"
          values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"
        />
      </filter>
      <filter id="sim-protanopia">
        <feColorMatrix
          type="matrix"
          values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
        />
      </filter>
    </svg>
  );
}
