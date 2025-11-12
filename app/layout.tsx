import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "LINE Dify Webhook",
  description: "LINE Bot integrated with Dify API",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
