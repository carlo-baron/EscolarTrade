"use client";

import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupText,
	InputGroupTextarea,
} from "@/components/ui/input-group";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
	Message,
	MessageAvatar,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "@/components/ui/message";
import {
	MessageScroller,
	MessageScrollerButton,
	MessageScrollerContent,
	MessageScrollerItem,
	MessageScrollerProvider,
	MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
	ArrowLeft,
	Pencil,
	SendHorizontal,
	SquareArrowOutUpRight,
	TriangleAlert,
} from "lucide-react";
import { listingStatuses, type ListingStatus } from "@/types/market.types";
import { useParams } from "next/navigation";
import { useConversationList } from "@/hooks/zustand/conversation.store";
import { ConversationType, ListingSnapshotType } from "@/schemas/conversation.schema";
import { SubmitEvent, useEffect, useState } from "react";
import { useGetConversation } from "@/hooks/marketplace/conversation.hook";
import { toast } from "sonner";
import { useSubscribeToMessages } from "@/hooks/marketplace/messages.hook";
import { useGetUser } from "@/hooks/zustand/auth.store";
import Link from "next/link";
import { sendMessage } from "./message.server";
import { Spinner } from "@/components/ui/spinner";
import { updateListingStatus } from "@/app/(app)/my-listing/listing-status.server";
import { MarkListingSoldDialog } from "@/components/Marketplace/MarkListingSoldDialog";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function ConversationPage() {
	const [convo, setConvo] = useState<ConversationType | null>(null);
	const [inputMessage, setInputMessage] = useState("");
	const [sending, setSending] = useState(false);

	const user = useGetUser();
	const { conversationId } = useParams<{ conversationId: string }>();

	const conversationList = useConversationList();
	const getCurrentConvo = useGetConversation();

	const currentConvo = conversationList.find(
		(item) => item.id === conversationId
	);

	const conversation = currentConvo ?? convo;

	const {
		messages,
		loading: messagesLoading,
		loadingOlder: messagesLoadingOlder,
		hasMore: hasOlderMessages,
		loadOlderMessages,
		error: messagesError,
	} = useSubscribeToMessages(conversationId);

	useEffect(() => {
		let active = true;

		async function getConvo() {
			try {
				const data = await getCurrentConvo(conversationId);

				if (!active) return;

				if (data.success) {
					setConvo(data.conversation as ConversationType);
				} else {
					toast.error(data.message);
				}
			} catch {
				if (active) {
					toast.error("Conversation fetch unsuccessful!");
				}
			}
		}

		setConvo(null);

		if (!currentConvo) {
			getConvo();
		}

		return () => {
			active = false;
		};
	}, [conversationId, currentConvo, getCurrentConvo]);

	useEffect(() => {
		if (messagesError) {
			toast.error(messagesError);
		}
	}, [messagesError]);

	if (!user) return null;

	if (!conversation) {
		return (
			<section className="flex flex-1 items-center justify-center">
				<p className="text-muted-foreground">
					Loading conversation...
				</p>
			</section>
		);
	}

	const isSeller = conversation.sellerId === user.uid;
	const buyerName = conversation.buyerSnapshot.displayName;

	const otherParticipantName = isSeller
		? buyerName
		: conversation.listingSnapshot.seller.displayName;
	const otherParticipantProgram = isSeller
		? conversation.buyerSnapshot.program
		: conversation.listingSnapshot.seller.program;

	const otherParticipantInitials = otherParticipantName
	.split(" ")
	.map((word) => word[0])
	.join("")
	.toUpperCase()
	.slice(0, 2);

	async function handleMessageSubmit(event: SubmitEvent<HTMLFormElement>){
		event.preventDefault();

		if(sending) return;
		if(inputMessage.length === 0)	return;

		try{
			setSending(true);
			const data = await sendMessage(conversationId, inputMessage);
			if(data.success){
				setInputMessage("");
				setSending(true);
				return;
			}
		}catch{
			toast.error("Something went wrong. Can't send the message!");
		}finally{
			setSending(false);
		}
	}

	return (
		<section className="flex justify-center h-full flex-1 flex-col py-4">
			<MessageScrollerProvider
				key={conversationId}
				defaultScrollPosition="end"
				autoScroll
			>
				<div className="head flex flex-col min-w-0 items-center gap-2">
					<Item className="min-w-0 flex-1">
						<Button
							nativeButton={false}
							render={<Link href="/messages" aria-label="Back to conversations" />}
							size="icon-lg"
							variant="ghost"
							className="shrink-0 lg:hidden"
						>
							<ArrowLeft />
					</Button>
						<ItemMedia variant="icon">
							<Avatar>
								<AvatarFallback>
									{otherParticipantInitials || "UK"}
								</AvatarFallback>
							</Avatar>
						</ItemMedia>

						<ItemContent>
							<ItemTitle>{otherParticipantName}</ItemTitle>
							<ItemDescription>
								{isSeller ? "Buyer" : "Seller"}
								{otherParticipantProgram && ` · ${otherParticipantProgram}`}
							</ItemDescription>
						</ItemContent>

						{/* <ItemActions> */}
						{/* 	<Button size="icon-lg" variant="ghost"> */}
						{/* 		<TriangleAlert /> */}
						{/* 	</Button> */}
						{/* </ItemActions> */}
					</Item>

					<ChatItemDetail
						key={conversation.listingId}
						listingId={conversation.listingId}
						listing={conversation.listingSnapshot}
						seller={isSeller}
					/>
				</div>

				<MessageScroller className="min-h-0 flex-1">
					<MessageScrollerViewport
						onScroll={(event) => {
							if (event.currentTarget.scrollTop <= 40 && hasOlderMessages) {
								void loadOlderMessages();
							}
						}}
					>
						<MessageScrollerContent className="flex flex-col gap-4 p-4">
							{messagesLoadingOlder && (
								<div className="flex justify-center py-2" aria-label="Loading older messages">
									<Spinner />
								</div>
							)}
							{messagesLoading && messages.length === 0 ? (
								<p className="text-center text-sm text-muted-foreground">
									Loading messages...
								</p>
							) : messages.length === 0 ? (
									<p className="text-center text-sm text-muted-foreground">
										No messages yet. Start the conversation!
									</p>
								) : (
										messages.map((message) => {
											const isOwnMessage =
												message.senderId === user.uid;

											const senderIsSeller =
												message.senderId === conversation.sellerId;

											const senderName = senderIsSeller
												? conversation.listingSnapshot.seller.displayName
											: buyerName;

											const senderInitials = senderName
											.split(" ")
											.map((word) => word[0])
											.join("")
											.toUpperCase()
											.slice(0, 2);

											const alignment = isOwnMessage ? "end" : "start";

											return (
												<MessageScrollerItem
													key={message.id}
													messageId={message.id}
												>
													<Message align={alignment}>
														<MessageAvatar>
															<Avatar>
																<AvatarFallback>
																	{senderInitials || "?"}
																</AvatarFallback>
															</Avatar>
														</MessageAvatar>

														<MessageContent className="min-w-0">
															<MessageHeader>
																{isOwnMessage ? "You" : senderName}
															</MessageHeader>

															<Bubble
																align={alignment}
																variant={isOwnMessage ? "default" : "secondary"}
															>
																<BubbleContent className="whitespace-pre-wrap wrap-break-words">
																	{message.text}
																</BubbleContent>
															</Bubble>

															<MessageFooter className="text-xs text-muted-foreground">
																{message.createdAt.toLocaleTimeString(
																	"en-PH",
																	{
																		hour: "2-digit",
																		minute: "2-digit",
																	}
																)}
															</MessageFooter>
														</MessageContent>
													</Message>
												</MessageScrollerItem>
											);
										})
									)}
						</MessageScrollerContent>
					</MessageScrollerViewport>

					<MessageScrollerButton />
				</MessageScroller>

				<div className="px-4 foot send">
					<form className="flex gap-2 items-end" onSubmit={handleMessageSubmit}>
						<InputGroup>
							<InputGroupTextarea
								id="block-end-textarea"
								className="max-h-20"
								placeholder="Write a message..."
								value={inputMessage}
								onChange={(e) => setInputMessage(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" && !e.shiftKey) {
										e.preventDefault();
										e.currentTarget.form?.requestSubmit();
									}
								}}
								maxLength={300}
							/>

							<InputGroupAddon align="block-end">
								<InputGroupText>{inputMessage.length}/300</InputGroupText>

								<InputGroupButton
									type="submit"
									variant="default"
									size="sm"
									className="ml-auto"
								>
									<SendHorizontal />
								</InputGroupButton>
							</InputGroupAddon>
						</InputGroup>
					</form>
				</div>
			</MessageScrollerProvider>
		</section>
	);
}

interface ChatItemDetailProps {
	listingId: string;
	listing: ListingSnapshotType;
	seller?: boolean;
}

function ChatItemDetail({
	listingId,
	listing,
	seller = false,
}: ChatItemDetailProps) {
	const [status, setStatus] = useState<ListingStatus>(listing.status);
	const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
	const [markSoldOpen, setMarkSoldOpen] = useState(false);
	const statuses = listingStatuses.map((value) => ({ label: value, value }));

	useEffect(() => {
		if (!seller) return;

		return onSnapshot(doc(db, "listings", listingId), (snapshot) => {
			const currentStatus = snapshot.data()?.status;
			if (listingStatuses.includes(currentStatus)) setStatus(currentStatus);
		});
	}, [listingId, seller]);

	async function persistStatus(nextStatus: ListingStatus) {
		if (isUpdatingStatus || nextStatus === status) return false;

		setIsUpdatingStatus(true);
		try {
			const result = await updateListingStatus(listingId, nextStatus);
			if (!result.success) {
				toast.error("Status was not updated", { description: result.error });
				return false;
			}

			setStatus(nextStatus);
			toast.success("Status updated", {
				description: `Listing marked as ${nextStatus}.`,
			});
			return true;
		} catch {
			toast.error("Status was not updated", {
				description: "Please try again.",
			});
			return false;
		} finally {
			setIsUpdatingStatus(false);
		}
	}

	async function handleStatusChange(value: string | null) {
		if (!value) return;
		const nextStatus = value as ListingStatus;
		if (nextStatus === "Sold") {
			setMarkSoldOpen(true);
			return;
		}
		await persistStatus(nextStatus);
	}

	async function confirmSold() {
		const updated = await persistStatus("Sold");
		if (updated) setMarkSoldOpen(false);
	}

	return (
		<Item className="bg-muted rounded-none">
			<ItemMedia variant="icon">
				<img
					className="w-10 aspect-square object-cover"
					src={listing.image}
					alt={listing.title}
				/>
			</ItemMedia>

			<ItemContent>
				<ItemTitle>{listing.title}</ItemTitle>
				<ItemDescription className="text-foreground font-medium">
					₱{(listing.priceCentavos / 100).toLocaleString("en-PH")}
				</ItemDescription>
			</ItemContent>

			<ItemActions>
				<Link href={`/marketplace/${listing.slug}`}>
					<Button variant="outline">
						View Listing
						<SquareArrowOutUpRight />
					</Button>
				</Link>

				{seller && status !== "Sold" && (
					<Button
						nativeButton={false}
						render={<Link href={`/my-listing/${listingId}`} />}
						variant="outline"
					>
						<Pencil data-icon="inline-start" />
						Update Listing
					</Button>
				)}

				{seller && (
					<div className="flex items-center gap-2">
						<p className="text-muted-foreground">Status:</p>

						<Select
							value={status}
							onValueChange={handleStatusChange}
							disabled={isUpdatingStatus || status === "Sold"}
						>
							<SelectTrigger>
								<SelectValue placeholder={isUpdatingStatus ? "Updating..." : "Status"} />
							</SelectTrigger>

							<SelectContent>
								<SelectGroup>
									{statuses.map((item) => (
										<SelectItem
											key={item.value}
											value={item.value}
										>
											{item.label}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>
				)}
			</ItemActions>

			{seller && (
				<MarkListingSoldDialog
					open={markSoldOpen}
					listingTitle={listing.title}
					isPending={isUpdatingStatus}
					onOpenChange={setMarkSoldOpen}
					onConfirm={confirmSold}
				/>
			)}
		</Item>
	);
}

