import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: false };

export const PhoneIcon = (p: P) => (
  <svg {...base} {...p}><path d="M5.2 3.5h3l1.6 4.1-2 1.3a11 11 0 0 0 5.3 5.3l1.3-2 4.1 1.6v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3.2 5.6a2 2 0 0 1 2-2.1Z" /></svg>
);
/** WhatsApp glyph, used only to label links to the business's WhatsApp, per WhatsApp brand guidance. */
export const WhatsAppIcon = (p: P) => (
  <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden focusable={false} {...p}>
    <path fill="currentColor" d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.27L2.6 21.5l4.86-1.3A9.43 9.43 0 1 0 12.04 2.5Zm0 17.2a7.77 7.77 0 0 1-3.96-1.09l-.28-.17-2.88.77.77-2.81-.18-.29a7.78 7.78 0 1 1 6.53 3.59Zm4.27-5.82c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.15.23-.6.76-.74.92-.14.15-.27.17-.5.06-.24-.12-1-.37-1.9-1.17-.7-.62-1.17-1.39-1.3-1.62-.14-.24-.02-.36.1-.48.11-.1.24-.27.35-.41.12-.14.16-.24.24-.4.08-.15.04-.29-.02-.41-.06-.12-.53-1.27-.72-1.74-.19-.46-.39-.39-.53-.4h-.45a.87.87 0 0 0-.63.29 2.65 2.65 0 0 0-.83 1.97c0 1.16.85 2.29.97 2.45.12.15 1.67 2.55 4.05 3.58.57.24 1.01.39 1.35.5.57.18 1.09.15 1.5.09.46-.07 1.38-.56 1.58-1.11.2-.55.2-1.02.14-1.12-.06-.1-.21-.16-.45-.28Z" />
  </svg>
);
export const ArrowIcon = (p: P) => (
  <svg {...base} {...p} className={`flip-rtl ${p.className ?? ""}`}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRightIcon = (p: P) => (
  <svg {...base} {...p} className={`flip-rtl ${p.className ?? ""}`}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const ShieldCheckIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 3 4.5 6v5.6c0 4.4 3.2 8.2 7.5 9.4 4.3-1.2 7.5-5 7.5-9.4V6L12 3Z" /><path d="m8.8 12.2 2.2 2.2 4.3-4.5" /></svg>
);
export const StarIcon = (p: P) => (
  <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden focusable={false} {...p}><path fill="currentColor" d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" /></svg>
);
export const PinIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
);
export const ClockIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const InstagramIcon = (p: P) => (
  <svg {...base} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>
);
export const FacebookIcon = (p: P) => (
  <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden focusable={false} {...p}><path fill="currentColor" d="M13.4 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.7v3h2.6V21h3.1Z" /></svg>
);
export const TikTokIcon = (p: P) => (
  <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden focusable={false} {...p}><path fill="currentColor" d="M16.6 3h-3.1v12.2a2.8 2.8 0 1 1-2-2.7V9.4a5.9 5.9 0 1 0 5.1 5.8V9a7.6 7.6 0 0 0 4.3 1.3V7.2A4.4 4.4 0 0 1 16.6 3Z" /></svg>
);
export const SunIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></svg>
);
export const MoonIcon = (p: P) => (
  <svg {...base} {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
);
export const PauseIcon = (p: P) => (
  <svg {...base} {...p}><path d="M9 5v14M15 5v14" /></svg>
);
export const PlayIcon = (p: P) => (
  <svg {...base} {...p}><path d="M7 5.5v13l11-6.5-11-6.5Z" /></svg>
);
export const MenuIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4 8h16M4 16h16" /></svg>
);
export const CloseIcon = (p: P) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const HomeIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4 10.5 12 4l8 6.5V20h-5v-5.5H9V20H4v-9.5Z" /></svg>
);
export const SparkleIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5Z" /><path d="M18.5 15.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z" /></svg>
);
export const JarIcon = (p: P) => (
  <svg {...base} {...p}><rect x="6" y="3.5" width="12" height="4" rx="1.5" /><path d="M6.5 7.5h11v11a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-11Z" /><path d="M9.5 12.5h5" /></svg>
);
export const ChevronIcon = (p: P) => (
  <svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>
);
export const MailIcon = (p: P) => (
  <svg {...base} {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="m4.5 7 7.5 6 7.5-6" /></svg>
);
export const GlobeIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5Z" /></svg>
);
