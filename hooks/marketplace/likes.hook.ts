"use client";

import { collection, documentId, getDocs, limit, query, startAfter, where, type QueryDocumentSnapshot } from "firebase/firestore";
import { useGetUser } from "../zustand/auth.store";
import { db } from "@/lib/firebase";
import { ListingDetailedType, ListingWithLikeStateSchema } from "@/schemas/listing.schema";
import { useCallback } from "react";

const PAGE_SIZE = 8;
export type LikesCursor = QueryDocumentSnapshot;

export const useGetLikedListings = () => {
	const user = useGetUser();

	return useCallback(async (cursor?: LikesCursor | null): Promise<{
		listings: ListingDetailedType[];
		nextCursor: LikesCursor | null;
		hasMore: boolean;
	}> => {
		if(!user) {
			return { listings: [], nextCursor: null, hasMore: false };
		}

		const likesRef = collection(db, "users", user.uid, "likes");
		const listingsRef = collection(db, "listings");

		const likesQuery = query(
			likesRef,
			...(cursor ? [startAfter(cursor)] : []),
			limit(PAGE_SIZE + 1)
		);
		const likesSnap = await getDocs(likesQuery);
		const hasMore = likesSnap.docs.length > PAGE_SIZE;
		const pageDocs = likesSnap.docs.slice(0, PAGE_SIZE);
		const listingIds = pageDocs.map((doc) => doc.id);

		if(listingIds.length <= 0) {
			return { listings: [], nextCursor: null, hasMore: false };
		}

		const listingsQuery = query(
			listingsRef,
			where(documentId(), "in", listingIds),
			where("moderationStatus", "==", "visible"),
			where("status", "in", ["Available", "Pending"]),
			limit(PAGE_SIZE)
		);
		const listingsSnap = await getDocs(listingsQuery);
		
		const listings = listingsSnap.docs.map((doc) => (ListingWithLikeStateSchema.parse({
			id: doc.id,
			...doc.data(),
			createdAt: doc.data().createdAt.toDate(),
			publishedAt: doc.data().publishedAt.toDate(),
			updatedAt: doc.data().updatedAt.toDate(),
			priceChangedAt: doc.data().priceChangedAt?.toDate() ?? null,
			soldAt: doc.data().soldAt?.toDate() ?? null,
			isLiked: true
		})));

		return {
			listings,
			nextCursor: hasMore ? pageDocs.at(-1) ?? null : null,
			hasMore,
		};
	}, [user]);
}
