import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/contexts/I18nContext";
import { PersonaProvider } from "@/contexts/PersonaContext";
import { AgeTierProvider } from "@/contexts/AgeTierContext";
import { GeolocationProvider } from "@/contexts/GeolocationContext";
import { SoulTokenProvider } from "@/contexts/SoulTokenContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { Navigation } from "@/components/Navigation";
import { VoiceJournalButton } from "@/components/VoiceJournalButton";
import { PushNotifications } from "@/components/PushNotifications";

// CrisisBanner removed from global layout.
// A red "🆘 In Crisis? Call 988" bar as the FIRST thing on every page
// raises anxiety before a single word of support is offered.
// Crisis routing lives inline in the Guardian page and crisis page only.
//
// AgeGate removed from global layout.
// Compliance note lives in page footer text only.

export const metadata: Metadata = {
  metadataBase: new URL("https://ryvynn.live"),
  title: {
    default: "NXX — You're not alone right now.",
    template: "%s | NXX",
  },
  description: "NXX is an AI companion from NEXXT GEN INNOVATIONS LLC.",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "https://ryvynn.live",
    siteName: "NXX",
    title: "NXX — You're not alone right now.",
    description:
      "An AI companion from NEXXT GEN INNOVATIONS LLC.",
    images: [{ url: "/assets/dual-flame-logo.png", width: 512, height: 512, alt: "NXX" }],
  },
  twitter: {
    card: "summary",
    title: "NXX | AI companion",
    description: "An AI companion from NEXXT GEN INNOVATIONS LLC.",
    images: ["/assets/dual-flame-logo.png"],
  },
  icons: {
    icon: "/assets/dual-flame-logo.png",
    apple: "/assets/dual-flame-logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white antialiased">
        <AuthProvider>
          <I18nProvider>
            <PersonaProvider>
              <AgeTierProvider>
                <GeolocationProvider>
                  <SoulTokenProvider>
                    <Navigation />
                    {children}
                    <VoiceJournalButton />
                    <PushNotifications />
                  </SoulTokenProvider>
                </GeolocationProvider>
              </AgeTierProvider>
            </PersonaProvider>
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
