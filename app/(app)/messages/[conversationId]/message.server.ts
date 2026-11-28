"use server";

import { z } from 'zod';
import { requireSession } from "@/lib/auth/session";
import { MessageInputSchema } from "@/schemas/message.schema";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from '@/lib/firebase-admin';
import { ConversationSchema } from '@/schemas/conversation.schema';

export async function sendMessage(conversationId: string, inputMessage: string){
	const { uid } = await requireSession();

	try{
		const conversationSnap = await adminDb.collection("conversations").doc(conversationId).get();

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
		.collection("messages");

		const newMessage = await ref
			.add({
				...validation.data,
				createdAt: FieldValue.serverTimestamp()
			})

		return{
			success: true,
			message: "Message sent successfully!",
			messageId: newMessage.id
		}

	}catch(error){
		throw error;
	}
}
