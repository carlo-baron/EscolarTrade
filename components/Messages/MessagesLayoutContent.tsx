"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ConversationList } from "@/components/Messages/ConversationList";
import { MessageScroller } from "@/components/Messages/MessageScroller";
import { Separator } from "@/components/ui/separator";

export function MessagesLayoutContent({ children }: { children: ReactNode }) {
	const isInboxPage = usePathname() === "/messages";

	return (
		<main
			id="messages-main"
			className="snap-start flex h-screen min-w-0 px-4 lg:pl-8 lg:pr-0"
		>
			<MessageScroller />
			<ConversationList className={isInboxPage ? undefined : "hidden lg:flex"} />
			<Separator className="ml-4 hidden lg:block" orientation="vertical" />
			<div className={cn("min-w-0 flex-1", isInboxPage ? "hidden lg:flex" : "flex")}>
				{children}
			</div>
		</main>
	);
}
