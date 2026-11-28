"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { collection, doc, getDoc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, startAfter, where, type QueryDocumentSnapshot } from "firebase/firestore";
import { useGetUser } from "../zustand/auth.store";
import { db } from "@/lib/firebase";
import { ListingSchema } from "@/schemas/listing.schema";
import {
	BuyerSnapshotSchema,
	ConversationSchema,
	type ConversationType,
} from "@/schemas/conversation.schema";

export const useConversation = () => {
	const user = useGetUser();

	return useCallback(async (listingId: string) => {
		if(!user){
			return {
				success: false,
				message: "User not found! Please login."
			}
		}
		const listingRef = doc(db, "listings", listingId);
		const listingSnap = await getDoc(listingRef);
		if(!listingSnap.exists()){
			return{
				success: false,
				message: "Listing not found!"
			};
		}

		const listing = ListingSchema.parse({
			id: listingSnap.id,
			...listingSnap.data(),
			createdAt: listingSnap.data().createdAt.toDate(),
			publishedAt: listingSnap.data().publishedAt.toDate(),
			updatedAt: listingSnap.data().updatedAt.toDate(),
			priceChangedAt: listingSnap.data().priceChangedAt?.toDate() ?? null,
			soldAt: listingSnap.data().soldAt?.toDate() ?? null,
		});

		if (listing.sellerId === user.uid) {
			return { success: false, message: "You can't message yourself on your own listing." };
		}
		if (listing.moderationStatus !== "visible" || !["Available", "Pending"].includes(listing.status)) {
			return { success: false, message: "This listing is no longer accepting inquiries." };
		}

		const conversationRef = doc(db, "conversations", `${listingId}_${user.uid}`);
		const conversationSnap = await getDoc(conversationRef);

		if(conversationSnap.exists()){
			return {
				success: true,
				message: "Conversation fetched successfully",
				conversationId: `${listingId}_${user.uid}`
			}
		}

		const buyerProfileSnap = await getDoc(doc(db, "users", user.uid));
		if (!buyerProfileSnap.exists()) {
			return {
				success: false,
				message: "Complete your profile before contacting a seller.",
			};
		}

		const buyerProfile = buyerProfileSnap.data();
		const buyerSnapshot = BuyerSnapshotSchema.parse({
			displayName: buyerProfile.displayName,
			program: buyerProfile.program ?? null,
		});

		const payload = {
			listingId,
			buyerId: user.uid,
			sellerId: listing.sellerId,
			participants: [user.uid, listing.sellerId],
			buyerSnapshot,
			listingSnapshot: {
				title: listing.title,
				image: listing.images[0],
				slug: listing.slug,
				status: listing.status,
				priceCentavos: listing.priceCentavos,
				seller: listing.seller,
			},
			createdAt: serverTimestamp(),
			lastMessageAt: serverTimestamp(),
			lastMessage: null,
		}

		await setDoc(conversationRef, payload);
		return {
			success: true,
			message: "New conversation created successfully!",
			conversationId: conversationRef.id
		};
	}, [user]);
}

export const useGetConversation = () => {
	return useCallback(async (conversationId: string) => {
		const conversationRef = doc(db, "conversations", conversationId);
		const conversationSnap = await getDoc(conversationRef);

		if(!conversationSnap.exists()){
			return {
				success: false,
				message: "Conversation not found!"
			}
		}
		
		const data = conversationSnap.data();

		const conversation = ConversationSchema.parse({
			id: conversationSnap.id,
			...data,
			lastMessageAt: data.lastMessageAt.toDate(),
			createdAt: data.createdAt.toDate()
		});

		return {
			success: true,
			message: "Conversation fetched successfully",
			conversation 
		}
	}, [])
}

export const useListConversations = () => {
	const user = useGetUser();
	const userId = user?.uid;
	const [conversations, setConversations] = useState<ConversationType[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [hasMore, setHasMore] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const cursorRef = useRef<QueryDocumentSnapshot | null>(null);
	const olderPageLoadedRef = useRef(false);
	const requestRef = useRef(false);

	useEffect(() => {
		setConversations([]);
		setLoading(true);
		setLoadingMore(false);
		setHasMore(false);
		setError(null);
		cursorRef.current = null;
		olderPageLoadedRef.current = false;
		requestRef.current = false;

		if (!userId) {
			setLoading(false);
			return;
		}

		const conversationsRef = collection(db, "conversations");
		const firstPageQuery = query(
			conversationsRef,
			where("participants", "array-contains", userId),
			orderBy("lastMessageAt", "desc"),
			limit(11)
		);

		const unsubscribe = onSnapshot(firstPageQuery, (snap) => {
			try {
				const pageDocs = snap.docs.slice(0, 10);
				if (!olderPageLoadedRef.current) cursorRef.current = pageDocs.at(-1) ?? null;
				const newest = pageDocs.map((document) => ConversationSchema.parse({
					id: document.id,
					...document.data(),
					lastMessageAt: document.data().lastMessageAt.toDate(),
					createdAt: document.data().createdAt.toDate(),
				}));
				setConversations((current) => {
					const merged = new Map(current.map((conversation) => [conversation.id, conversation]));
					for (const conversation of newest) merged.set(conversation.id, conversation);
					return [...merged.values()].sort(
						(a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime()
					);
				});
				if (!olderPageLoadedRef.current) setHasMore(snap.docs.length > 10);
				setError(null);
			} catch {
				setError("Failed to parse conversations.");
			} finally {
				setLoading(false);
			}
		}, () => {
			setError("Failed to subscribe to conversations.");
			setLoading(false);
		});

		return unsubscribe;
	}, [userId]);

	const loadMore = useCallback(async () => {
		const cursor = cursorRef.current;
		if (!userId || !cursor || !hasMore || requestRef.current) return;

		requestRef.current = true;
		setLoadingMore(true);
		try {
			const conversationsRef = collection(db, "conversations");
			const nextPageQuery = query(
				conversationsRef,
				where("participants", "array-contains", userId),
				orderBy("lastMessageAt", "desc"),
				startAfter(cursor),
				limit(11)
			);
			const snap = await getDocs(nextPageQuery);
			const pageDocs = snap.docs.slice(0, 10);
			const page = pageDocs.map((document) => ConversationSchema.parse({
				id: document.id,
				...document.data(),
				lastMessageAt: document.data().lastMessageAt.toDate(),
				createdAt: document.data().createdAt.toDate(),
			}));
			cursorRef.current = pageDocs.at(-1) ?? cursor;
			olderPageLoadedRef.current = true;
			setConversations((current) => {
				const merged = new Map(current.map((conversation) => [conversation.id, conversation]));
				for (const conversation of page) merged.set(conversation.id, conversation);
				return [...merged.values()].sort(
					(a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime()
				);
			});
			setHasMore(snap.docs.length > 10);
			setError(null);
		} catch {
			setError("Failed to load more conversations.");
		} finally {
			requestRef.current = false;
			setLoadingMore(false);
		}
	}, [hasMore, userId]);

	return { conversations, loading, loadingMore, hasMore, loadMore, error };
}
