/**
 * Fallback for requests outside the locale routes (the proxy redirects almost everything to /en or /ar).
 * The root layout renders no <html>, so this page brings its own.
 */
export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#F7F3EE", color: "#231A1F", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <main style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontWeight: 400, fontSize: 40, margin: "0 0 12px" }}>This page isn&apos;t here.</h1>
          <p style={{ margin: "0 0 20px" }}>
            <a href="/en" style={{ color: "#6B2737" }}>Moscow Colors home</a> · <a href="/ar" lang="ar" style={{ color: "#6B2737" }}>الصفحة الرئيسية</a>
          </p>
        </main>
      </body>
    </html>
  );
}
