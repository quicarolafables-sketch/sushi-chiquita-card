import type { SVGProps } from "react";

export function MakiStampIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="4.5" width="17" height="15" rx="6" />
      <rect
        x="6.2"
        y="7.2"
        width="11.6"
        height="9.6"
        rx="4"
        strokeOpacity="0.55"
      />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="9.2" cy="10" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="14" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function NigiriIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 14c0 2.5 2 4 4.5 4h6c2.5 0 4.5-1.5 4.5-4" />
      <path d="M3.5 13c0-3.2 3.8-5.5 8.5-5.5s8.5 2.3 8.5 5.5c0 1.2-1 2-2.2 2H5.7c-1.2 0-2.2-.8-2.2-2Z" />
      <path d="M8.5 8.5 10.5 12" />
      <path d="M13 8 15 11.8" />
    </svg>
  );
}

export function HashiIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 20 19 4" />
      <path d="M9 20 21 6.5" />
    </svg>
  );
}

export function SodaCanIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M8 4h8l1 2v12.5A1.5 1.5 0 0 1 15.5 20h-7A1.5 1.5 0 0 1 7 18.5V6l1-2Z" />
      <path d="M7 7h10" />
      <path d="M7 16.5h10" />
      <path d="M12.5 2v2" />
      <path d="M10.5 11.5h3" />
    </svg>
  );
}

export function HandrollIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5 7.5 12 20.5 19 7.5" />
      <path d="M5 7.5c0-2 3.1-3.5 7-3.5s7 1.5 7 3.5c0 1.7-3.1 3-7 3s-7-1.3-7-3Z" />
      <circle cx="10.2" cy="7.2" r="1" fill="currentColor" stroke="none" />
      <circle cx="13.8" cy="7.4" r="1" fill="currentColor" stroke="none" />
      <path d="M9.5 13.5h5" strokeOpacity="0.7" />
    </svg>
  );
}
