import "./globals.css";
export const metadata = { title: "ATYSIGHTS", description: "Software systems, web apps and dashboards" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Unbounded:wght@600;800&family=Instrument+Sans:wght@400;600&display=swap" />
  </head><body>{children}</body></html>);
}
