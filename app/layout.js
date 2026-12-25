import "./globals.css";
export const metadata = { title: "MyLinksPage — all your links, one page", description: "Claim your username and put all your links on one simple page." };
export default function RootLayout({ children }) {
  return (<html lang="en"><body>{children}</body></html>);
}
