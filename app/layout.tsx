import type { ReactNode } from "react";
import "./globals.css";
import "./components.css"; // after globals, so component rules win ties

// The <html> element lives in app/[locale]/layout.tsx so lang/dir follow the locale.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
