import { LandingNavbar } from "@/components/Landing/LandingNavbar"
import { Hero } from "@/components/Landing/Hero"
import { MarketCategories } from "@/components/Landing/MarketCategories"
import { CampusProtocol } from "@/components/Landing/CampusProtocol"
import { MarketplaceSnippet } from "@/components/Landing/MarketplaceSnippet"
import { CTA } from "@/components/Landing/CTA"
import { Footer, FooterLinkType } from "@/components/Landing/Footer"

const FOOTER_LINKS: FooterLinkType[] = [
	{
		title: "Explore",
		links: [
			{ label: "Browse Categories", href: "/#categories" },
			{ label: "How It Works", href: "/#protocols" },
			{ label: "Create an Account", href: "/auth?tab=signup" },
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
		title: "Project Info",
		links: [
			{ label: "Help & FAQs", href: "/help" },
			{ label: "About EscolarTrade", href: "/about" },
			{ label: "Privacy Policy", href: "/privacy" },
			{ label: "Terms of Service", href: "/terms" },
		],
	},
];


export default function LandingPage() {
	return (
		<>
			<LandingNavbar />
			<main>
				<Hero />
				<MarketCategories />
				<CampusProtocol />
				<MarketplaceSnippet />
				<CTA />
			</main>
			<Footer links={FOOTER_LINKS} />
		</>
	)
}

