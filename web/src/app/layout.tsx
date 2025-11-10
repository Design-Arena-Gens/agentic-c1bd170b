export const metadata = {
  title: "Packshot Ghost Mannequin",
  description: "Create invisible mannequin packshots for T-shirts in-browser",
};

import "@/styles/globals.css";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body className="min-h-screen bg-white text-gray-900">
        {children}
      </body>
    </html>
  );
}
