"use server";

import { z } from 'zod';
import { requireSession } from "@/lib/auth/session";
import { MessageInputSchema } from "@/schemas/message.schema";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from '@/lib/firebase-admin';
import { ConversationSchema } from '@/schemas/conversation.schema';
import { messageFilter } from '@/lib/profanity';

export async function sendMessage(conversationId: string, inputMessage: string){
	const { uid } = await requireSession();

	try{
		const conversationRef = adminDb.collection("conversations").doc(conversationId);
		const conversationSnap = await conversationRef.get();

		if(!conversationSnap.exists){
			return {
				success: false,
				message: "Conversation not found!"
			}
		}

		const data = conversationSnap.data();

		if(!data) return {
			success: false,
			message: "Conversation not found!"
		}

		const conversation = ConversationSchema.parse({
			id: conversationSnap.id,
			...data,
			lastMessageAt: data.lastMessageAt.toDate(),
			createdAt: data.createdAt.toDate()
		});

		if(!conversation.participants.includes(uid)){
			return{
				success: false,
				message: "You are not allowed to message this user."
			}
		}

		const payload = {
			senderId: uid,
			text: inputMessage,
		}

		const validation = MessageInputSchema.safeParse(payload);

		if (!validation.success) {
			return {
				success: false,
				errors: z.flattenError(validation.error).fieldErrors,
			};
		}

		const ref = adminDb
		.collection("conversations")
		.doc(conversationId)
		.collection("messages")
		.doc();
		const censoredMessage = messageFilter.censor(validation.data.text);

		await adminDb.runTransaction(async (tx) => {
			const sentMessage = tx
			.create(ref, {
				...validation.data,
				text: censoredMessage,
				createdAt: FieldValue.serverTimestamp()
			});

			tx.update(conversationRef, {
				lastMessage: censoredMessage,
				lastMessageAt: FieldValue.serverTimestamp()
			});

			return sentMessage;
		});

		return{
			success: true,
			message: "Message sent successfully!",
		}

	}catch(error){
		throw error;
	}
}
