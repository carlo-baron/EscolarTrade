"use client";

import { type MessageType, MessageSchema } from "@/schemas/message.schema";
import { useEffect, useState } from "react";
import {
	collection,
	query,
	limit,
	onSnapshot,
	orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export const useSubscribeToMessages = (conversationId: string) => {
	const [messages, setMessages] = useState<MessageType[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		setMessages([]);
		setLoading(true);
		setError(null);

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

		const q = query(
			messagesRef,
			orderBy("createdAt", "desc"),
			limit(30)
		);

		const unsubscribe = onSnapshot(
			q,
			(snap) => {
				try {
					const newMessages = snap.docs.map((document) =>
						MessageSchema.parse({
							id: document.id,
							...document.data(),
							createdAt: document.data().createdAt.toDate(),
						})
					);

					setMessages(newMessages.reverse());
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

	return {
		messages,
		loading,
		error,
	};
};

