import { Suspense } from "react"
import { MarketplaceHeader } from "@/components/Marketplace/MarketPlaceHeader"
import { Footer } from "@/components/Landing/Footer"
import { FooterLinkType } from "@/components/Landing/Footer"
import { requireSession } from "@/lib/auth/session"
import { AuthInit } from "@/components/AuthInit"

const FOOTER_LINKS: FooterLinkType[] = [
  {
    title: "Student Commerce",
    links: [
      { label: "Marketplace Directory", href: "/marketplace" },
      { label: "My Listings", href: "/my-listing" },
      { label: "Saved Listings", href: "/likes" },
    ],
  },
  {
    title: "Safety & Guidelines",
    links: [
      { label: "Meetup Safety", href: "/meetup-safety" },
      { label: "Honest Listing Policy", href: "/listing-guidelines" },
    ],
  },
  {
    title: "Support & Information",
    links: [
      { label: "Help & FAQs", href: "/help" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "About EscolarTrade", href: "/about" },
    ],
  },
]


export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await requireSession()
  const name = typeof session.name === "string" ? session.name : session.email ?? "Escolarian"
  return (
		<>
			<AuthInit />
			<Suspense fallback={null}>
				<MarketplaceHeader
					user={{
						initials: name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase(),
						name,
						subtitle: "Verified school account",
					}}
				/>
			</Suspense>
			{children}
			<Footer links={FOOTER_LINKS}/>
		</>
	)
}

