import type { Metadata } from "next";
import { Inter, Koh_Santepheap, Playfair_Display, Roboto_Flex } from "next/font/google";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ToastProvider } from "@/components/ui/toast-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
});

const kohSantepheap = Koh_Santepheap({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  display: "swap",
  variable: "--font-koh-santepheap",
});

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto-flex",
});

export const metadata: Metadata = {
  title: {
    default: "CaterPro | Catering Marketplace",
    template: "%s | CaterPro",
  },
  description:
    "CaterPro helps customers explore fixed-price catering packages and connect with catering managers through a clear, role-based marketplace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} ${kohSantepheap.variable} ${robotoFlex.variable} min-h-screen bg-paper text-ink antialiased`}
      >
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}