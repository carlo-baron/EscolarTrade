"use client";

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface MarkListingSoldDialogProps {
	open: boolean;
	listingTitle: string | null;
	isPending?: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: () => void;
}

export function MarkListingSoldDialog({
	open,
	listingTitle,
	isPending = false,
	onOpenChange,
	onConfirm,
}: MarkListingSoldDialogProps) {
	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Mark this listing as sold?</AlertDialogTitle>
					<AlertDialogDescription>
						{listingTitle && (
							<>
								Marking “{listingTitle}” as sold is final. It will no longer appear
								in Marketplace browsing, and this action cannot be undone.
							</>
						)}
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
					<AlertDialogAction disabled={isPending} onClick={onConfirm}>
						Confirm Sold
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
