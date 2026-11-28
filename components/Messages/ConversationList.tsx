"use client";

import Link from "next/link";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "cn";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
	ItemGroup
} from "@/components/ui/item"
import { ScrollArea } from "../ui/scroll-area";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group"
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Search, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useListConversations } from "@/hooks/marketplace/conversation.hook";
import { ConversationType } from "@/schemas/conversation.schema";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty"
import { useSetConversationList } from "@/hooks/zustand/conversation.store";
import { useGetUser } from "@/hooks/zustand/auth.store";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

type ChatFilter = "all" | "buying" | "selling" | "unread"

export function ConversationList({ className }: { className?: string }) {
	const [selectedConversation, setSelectedConversation] =
	useState<string>("");
	const [chatFilter, setChatFilter] = useState<ChatFilter>("all");
	const scrollAreaRef = useRef<HTMLDivElement>(null);
	const {
		conversations: conversationList,
		loadingMore,
		hasMore,
		loadMore,
		error,
	} = useListConversations();
	const setConversationStoreList = useSetConversationList();
	const user = useGetUser();

	useEffect(() => {
		setConversationStoreList(conversationList);
	}, [conversationList, setConversationStoreList]);

	useEffect(() => {
		if (error) toast.error(error);
	}, [error]);

	useEffect(() => {
		const viewport = scrollAreaRef.current?.querySelector<HTMLElement>(
			"[data-slot='scroll-area-viewport']"
		);
		if (!viewport) return;

		const handleScroll = () => {
			const remaining = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
			if (remaining <= 48 && hasMore && !loadingMore) void loadMore();
		};

		viewport.addEventListener("scroll", handleScroll, { passive: true });
		return () => viewport.removeEventListener("scroll", handleScroll);
	}, [hasMore, loadingMore, loadMore]);

	return (
		<aside className={cn("flex h-full min-h-0 w-full shrink-0 flex-col py-4 lg:w-[30%]", className)}>
			<div className="shrink-0">
				<h1 className="mb-2 text-4xl font-bold">
					Messages
				</h1>

				<InputGroup className="mb-2">
					<InputGroupInput
						type="text"
						placeholder="Search conversations..."
					/>

					<InputGroupAddon>
						<Search />
					</InputGroupAddon>
				</InputGroup>

				<ToggleGroup
					variant="outline"
					defaultValue={["all"]}
					value={[chatFilter]}
					onValueChange={(val) => {
						if(!val) return;
						setChatFilter(val[0] as ChatFilter);
					}}
				>
					<ToggleGroupItem value="all">All</ToggleGroupItem>
					<ToggleGroupItem value="buying">Buying</ToggleGroupItem>
					<ToggleGroupItem value="selling">Selling</ToggleGroupItem>
					<ToggleGroupItem value="unread">Unread</ToggleGroupItem>
				</ToggleGroup>
			</div>

			<ScrollArea ref={scrollAreaRef} className="mt-4 min-h-0 flex-1">
				<ItemGroup className="gap-0">
					{conversationList.length > 0 ?
						conversationList.map((conversation) => (
							<ConversationItem
								key={conversation.id}
								conversation={conversation}
								viewerId={user?.uid ?? ""}
								selected={selectedConversation}
								onSelectAction={setSelectedConversation}
							/>
						))
						:
						(
							<Empty>
								<EmptyHeader>
									<EmptyMedia variant="icon">
										<Users />	
									</EmptyMedia>
									<EmptyTitle>No conversations</EmptyTitle>
									<EmptyDescription>No conversations found</EmptyDescription>
								</EmptyHeader>
								<EmptyContent>
								</EmptyContent>
							</Empty>
						)
					}
					{hasMore && <ConversationSkeletons />}
				</ItemGroup>
			</ScrollArea>
		</aside>
	);
}

function ConversationSkeletons() {
	return (
		<div className="flex flex-col" aria-label="More conversations are loading">
			<ConversationSkeleton />
			<ConversationSkeleton />
		</div>
	);
}

function ConversationSkeleton() {
	return (
		<div className="flex items-center gap-3 border-b px-3 py-4">
			<Skeleton className="size-10 shrink-0 rounded-full" />
			<div className="flex min-w-0 flex-1 flex-col gap-2">
				<Skeleton className="h-4 w-2/5" />
				<Skeleton className="h-3 w-3/5" />
				<Skeleton className="h-3 w-4/5" />
			</div>
		</div>
	);
}

export function ConversationItem({
	conversation,
	viewerId,
	selected,
	onSelectAction,
} : 
	{
		conversation: ConversationType, 
		viewerId: string,
		selected: string,
		onSelectAction: (id: string) => void; 
	} ){
	const isSeller = conversation.sellerId === viewerId;
	const otherParticipantName = isSeller
		? conversation.buyerSnapshot.displayName
		: conversation.listingSnapshot.seller.displayName;

	return(
		<Link href={`/messages/${conversation.id}`}>
			<Item 
				onClick={() => onSelectAction(conversation.id)}
				className={cn("bg-background", selected === conversation.id && "bg-muted")}>
				<ItemMedia>
					<Avatar>
						<AvatarFallback>{otherParticipantName[0]}</AvatarFallback>
					</Avatar>
				</ItemMedia>		
				<ItemContent>
					<div className="flex justify-between items-center">
						<ItemTitle>{otherParticipantName}</ItemTitle>
						<p className="text-muted-foreground text-xs">{conversation.lastMessageAt.toLocaleTimeString('en-us', { hour: '2-digit', minute: '2-digit' }) ?? conversation.createdAt.toLocaleTimeString('en-us', { hour: '2-digit', minute: '2-digit' })}</p>
					</div>
					<p className="text-xs">{conversation.listingSnapshot.title}</p>
					<ItemDescription className="line-clamp-1">{conversation.buyerSnapshot.displayName}: {conversation.lastMessage ?? "No messages yet"}</ItemDescription>
				</ItemContent>
			</Item>
		</Link>
	);
}
