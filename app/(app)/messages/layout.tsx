import React from "react";
import { MessagesLayoutContent } from "@/components/Messages/MessagesLayoutContent";

export default function MessagesLayout({ children } : { children: React.ReactNode }){
	return <MessagesLayoutContent>{children}</MessagesLayoutContent>;
}
