import { z } from 'zod';

export const MessageInputSchema = z.strictObject({
	senderId: z.string(),
	text: z.string().trim().min(1).max(300),
});

export const MessageSchema = MessageInputSchema.extend({
	id: z.string(),
	createdAt: z.date()
});

export type MessageType = z.infer<typeof MessageSchema>;
export type MessageInputType = z.infer<typeof MessageInputSchema>;
