import "./globals.css";

export const metadata = {
  title: "Showcase — Share what you build",
  description: "A public, no-login place to showcase projects and share files.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
