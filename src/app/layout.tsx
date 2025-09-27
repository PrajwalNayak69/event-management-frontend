import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Button } from "@/components/ui/button";
import { Calendar, Plus } from "lucide-react";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Event Management System",
  description: "Manage events and attendees with ease",
};

/**
 * Root layout component that wraps all pages
 * Includes navigation header and main content area
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Navigation Header */}
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex items-center justify-between">
              {/* Logo and Home Link */}
              <Link href="/" className="flex items-center space-x-2 hover:opacity-80">
                <Calendar className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Event Management</h1>
              </Link>

              {/* Navigation Actions */}
              <div className="flex items-center space-x-4">
                <Link href="/">
                  <Button variant="ghost" size="sm">
                    All Events
                  </Button>
                </Link>
                <Link href="/events/create">
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
