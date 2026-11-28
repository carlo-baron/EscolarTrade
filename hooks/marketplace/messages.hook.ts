"use client";

import { type MessageType, MessageSchema } from "@/schemas/message.schema";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	collection,
	getDocs,
	limit,
	onSnapshot,
	orderBy,
	query,
	startAfter,
	type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const PAGE_SIZE = 30;
type MessageSnapshot = QueryDocumentSnapshot;

export const useSubscribeToMessages = (conversationId: string) => {
	const [messages, setMessages] = useState<MessageType[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadingOlder, setLoadingOlder] = useState(false);
	const [hasMore, setHasMore] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const cursorRef = useRef<MessageSnapshot | null>(null);
	const requestRef = useRef(false);
	const hasLoadedFirstSnapshotRef = useRef(false);
	const hasLoadedOlderPageRef = useRef(false);

	useEffect(() => {
		setMessages([]);
		setLoading(true);
		setLoadingOlder(false);
		setHasMore(false);
		setError(null);
		cursorRef.current = null;
		requestRef.current = false;
		hasLoadedFirstSnapshotRef.current = false;
		hasLoadedOlderPageRef.current = false;

		if (!conversationId) {
			setLoading(false);
			return;
		}

		const messagesRef = collection(
			db,
			"conversations",
			conversationId,
			"messages"
		);
		const newestQuery = query(
			messagesRef,
			orderBy("createdAt", "desc"),
			limit(PAGE_SIZE + 1)
		);

		const unsubscribe = onSnapshot(
			newestQuery,
			(snap) => {
				try {
					const pageDocs = snap.docs.slice(0, PAGE_SIZE);
					const newestMessages = pageDocs.map((document) =>
						MessageSchema.parse({
							id: document.id,
							...document.data(),
							createdAt: document.data().createdAt.toDate(),
						})
					);

					if (!hasLoadedFirstSnapshotRef.current) {
						cursorRef.current = pageDocs.at(-1) ?? null;
						hasLoadedFirstSnapshotRef.current = true;
					}
					if (!hasLoadedOlderPageRef.current) {
						setHasMore(snap.docs.length > PAGE_SIZE);
					}
					setMessages((current) => {
						const merged = new Map(current.map((message) => [message.id, message]));
						for (const message of newestMessages) merged.set(message.id, message);
						return [...merged.values()].sort(
							(a, b) => a.createdAt.getTime() - b.createdAt.getTime()
						);
					});
					setError(null);
				} catch {
					setError("Failed to parse messages.");
				} finally {
					setLoading(false);
				}
			},
			() => {
				setError("Failed to subscribe to messages.");
				setLoading(false);
			}
		);

		return unsubscribe;
	}, [conversationId]);

	const loadOlderMessages = useCallback(async () => {
		const cursor = cursorRef.current;
		if (!conversationId || !cursor || !hasMore || requestRef.current) return;

		requestRef.current = true;
		setLoadingOlder(true);
		try {
			const messagesRef = collection(
				db,
				"conversations",
				conversationId,
				"messages"
			);
			const olderQuery = query(
				messagesRef,
				orderBy("createdAt", "desc"),
				startAfter(cursor),
				limit(PAGE_SIZE + 1)
			);
			const snap = await getDocs(olderQuery);
			const pageDocs = snap.docs.slice(0, PAGE_SIZE);
			const olderMessages = pageDocs.map((document) =>
				MessageSchema.parse({
					id: document.id,
					...document.data(),
					createdAt: document.data().createdAt.toDate(),
				})
			);

			cursorRef.current = pageDocs.at(-1) ?? cursor;
			hasLoadedOlderPageRef.current = true;
			setHasMore(snap.docs.length > PAGE_SIZE);
			setMessages((current) => {
				const merged = new Map(current.map((message) => [message.id, message]));
				for (const message of olderMessages) merged.set(message.id, message);
				return [...merged.values()].sort(
					(a, b) => a.createdAt.getTime() - b.createdAt.getTime()
				);
			});
		} catch {
			setError("Failed to load older messages.");
		} finally {
			requestRef.current = false;
			setLoadingOlder(false);
		}
	}, [conversationId, hasMore]);

	return { messages, loading, loadingOlder, hasMore, loadOlderMessages, error };
};
