'use client';

import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BlockchainProvider } from "@/lib/context/BlockchainContext";
import { useState } from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html lang="en">
      <head>
        <title>VoteSecure - Secure Democratic Voting Platform</title>
        <meta name="description" content="Secure, Transparent, Democratic Voting Platform" />
      </head>
      <body className="antialiased">
        <QueryClientProvider client={queryClient}>
          <BlockchainProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              {children}
            </TooltipProvider>
          </BlockchainProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
