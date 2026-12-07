import Link from 'next/link';
import { Breadcrumbs } from "@/components/Marketplace/Breadcrumbs";
import { ListingImages } from "@/components/Marketplace/ListingDetails/ListingImages";
import { ListingDetailCard } from "@/components/Marketplace/ListingDetails/ListingDetailCard";
import { SimilarItemByCategory } from "@/components/Marketplace/ListingDetails/SimilarItemByCategory";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { getListingBySlug } from "@/lib/marketplace/listings.service";
import { Button } from "@/components/ui/button";
import { Globe, PackageX } from "lucide-react";
import { ResolvingMetadata } from 'next';

interface ListingDetailProps{
	params: Promise<{ slug: string }>
}

export async function generateMetadata({params} : ListingDetailProps, parent: ResolvingMetadata){
	const { slug } = await params;
	const listing = await getListingBySlug(slug);

	if (!listing) {
		return {
			title: "Listing Not Found",
		};
	}

	const previousImages = (await parent).openGraph?.images || []

	return {
		title: listing.title,
		description: listing.description,
		price: listing.priceCentavos / 100,
		openGraph: {
			title: listing.title,
			description: listing.description,
			price: listing.priceCentavos / 100,
			images: [...listing.images, ...previousImages],
			type: 'website'
		}
	}
}

export default async function ListingDetailsPage({ params } : ListingDetailProps){
	const { slug } = await params;
	const listing = await getListingBySlug(slug);

	if(!listing){
		return (
			<main className="min-h-100 p-8 pt-4 flex items-center">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<PackageX />
						</EmptyMedia>
						<EmptyTitle>Listing Not Found</EmptyTitle>
						<EmptyDescription>This listing might not exist or is marked as sold by the seller.</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Link href="/marketplace">
							<Button><Globe />Browse Marketplace</Button>
						</Link>
					</EmptyContent>
				</Empty>
			</main>
		);
	}

	const crumbs = {
		links: [
			{
				label: "Marketplace",
				link: "/marketplace"
			},
			{
				label: listing.category,
				link: `/marketplace?category=${encodeURIComponent(listing.category)}`
			}
		],
		page: listing.title
	};

	return(
		<main className="p-8 pt-4">
			<Breadcrumbs breadcrumbs={crumbs}/>
			<section className="mb-8 mt-4 product-details lg:flex-row flex flex-col gap-4">
				<ListingImages 
					listing={listing}
				/>
				<ListingDetailCard listing={listing} />
			</section>
			<SimilarItemByCategory listing={listing}/>
		</main>
	);
}
