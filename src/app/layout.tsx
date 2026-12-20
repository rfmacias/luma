import "@fontsource-variable/inter/index.css";
import "./globals.css";
export const metadata = {
  title: "Lumo · English Immersion",
  description: "Everyday American English, one conversation at a time.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>{children}</body>
    </html>
  );
}
