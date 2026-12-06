import { Footer, type FooterLinkType } from "@/components/Landing/Footer"
import { LandingNavbar } from "@/components/Landing/LandingNavbar"

const FOOTER_LINKS: FooterLinkType[] = [
  {
    title: "Explore",
    links: [
      { label: "Browse Categories", href: "/#categories" },
      { label: "Create an Account", href: "/auth?tab=signup" },
    ],
  },
  {
    title: "Safety",
    links: [
      { label: "Meetup Safety", href: "/meetup-safety" },
      { label: "Honest Listing Policy", href: "/listing-guidelines" },
    ],
  },
  {
    title: "Information",
    links: [
      { label: "Help & FAQs", href: "/help" },
      { label: "About EscolarTrade", href: "/about" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
]

export default function InformationLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <LandingNavbar />
      {children}
      <Footer links={FOOTER_LINKS} />
    </>
  )
}
