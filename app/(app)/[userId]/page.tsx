"use client";

import { use, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { auth, db } from "@/lib/firebase";
import { ListingSchema, type ListingType } from "@/schemas/listing.schema";
import { PROGRAMS, YEAR_LEVELS } from "@/types/school.types";
import { locations } from "@/types/market.types";

type PublicProfile = {
  displayName: string;
  program: string;
  yearLevel: string;
  bio: string;
  meetupLocations: string[];
};

type ProfileState = "loading" | "ready" | "not-found" | "error";

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

function shortName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length < 2) return parts[0] || "Student";
  return `${parts[0]} ${parts.at(-1)?.[0].toUpperCase()}.`;
}

function toPublicProfile(data: Record<string, unknown>): PublicProfile {
  const meetupLocations = data.meetupLocations;

  return {
    displayName:
      typeof data.displayName === "string" && data.displayName.trim()
        ? data.displayName.trim()
        : "Student",
    program:
      typeof data.program === "string" &&
      PROGRAMS.some((program) => program.value === data.program)
        ? data.program
        : "",
    yearLevel:
      typeof data.yearLevel === "string" &&
      YEAR_LEVELS.some((yearLevel) => yearLevel.value === data.yearLevel)
        ? data.yearLevel
        : "",
    bio: typeof data.bio === "string" ? data.bio.slice(0, 300) : "",
    meetupLocations: Array.isArray(meetupLocations)
      ? locations.filter((location) => meetupLocations.includes(location))
      : [],
  };
}

function toListing(docId: string, data: Record<string, unknown>) {
  const timestampToDate = (value: unknown) => {
    if (value && typeof value === "object" && "toDate" in value) {
      const toDate = value.toDate;
      if (typeof toDate === "function") return toDate.call(value) as Date;
    }
    return null;
  };

  return ListingSchema.parse({
    id: docId,
    ...data,
    createdAt: timestampToDate(data.createdAt),
    publishedAt: timestampToDate(data.publishedAt),
    updatedAt: timestampToDate(data.updatedAt),
    priceChangedAt: timestampToDate(data.priceChangedAt),
    soldAt: timestampToDate(data.soldAt),
  });
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const router = useRouter();
  const [viewer, setViewer] = useState<User | null>(null);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [listings, setListings] = useState<ListingType[]>([]);
  const [state, setState] = useState<ProfileState>("loading");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.replace("/auth?tab=login");
        return;
      }

      setViewer(currentUser);

      setState("loading");
      try {
        const profileSnapshot = await getDoc(doc(db, "users", userId));
        if (!active) return;
        if (!profileSnapshot.exists()) {
          setState("not-found");
          return;
        }

        setProfile(toPublicProfile(profileSnapshot.data()));

        const listingsQuery = query(
          collection(db, "listings"),
          where("sellerId", "==", userId),
          where("moderationStatus", "==", "visible"),
          where("status", "in", ["Available", "Pending"]),
          limit(50)
        );
        const listingsSnapshot = await getDocs(listingsQuery);
        if (!active) return;

        const publicListings = listingsSnapshot.docs.flatMap((listingDoc) => {
          try {
            return [toListing(listingDoc.id, listingDoc.data())];
          } catch {
            return [];
          }
        });

        publicListings.sort(
          (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()
        );
        setListings(publicListings);
        setState("ready");
      } catch {
        if (active) setState("error");
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router, userId]);

  if (state === "loading") {
    return (
      <main
        className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:py-10"
        aria-busy="true"
        role="status"
      >
        <span className="sr-only">Loading profile…</span>
        <div className="flex items-end justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-48" />
          </div>
          <Skeleton className="h-9 w-32" />
        </div>

        <section className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 sm:p-6">
          <Skeleton className="size-16 shrink-0 rounded-lg sm:size-20" />
          <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
            <Skeleton className="h-6 w-40 max-w-full" />
            <Skeleton className="h-4 w-56 max-w-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5 max-w-full" />
            </div>
          </div>
        </section>

        <section className="space-y-4" aria-hidden="true">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <Skeleton className="aspect-video w-full rounded-none" />
                <div className="flex flex-col gap-3 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="h-5 w-4/5 max-w-full" />
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/5 max-w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (state === "error") {
    return (
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-8 sm:py-12">
        <h1 className="text-2xl font-bold tracking-tight">
          Could not load profile
        </h1>
        <p className="text-sm text-muted-foreground">
          Please try again in a moment.
        </p>
        <Button
          type="button"
          variant="secondary"
          onClick={() => window.location.reload()}
        >
          Try again
        </Button>
      </main>
    );
  }

  if (state === "not-found" || !profile) {
    return (
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-8 sm:py-12">
        <h1 className="text-2xl font-bold tracking-tight">Profile not found</h1>
        <p className="text-sm text-muted-foreground">
          This profile may no longer be available.
        </p>
        <Button nativeButton={false} render={<Link href="/marketplace" />}>
          Browse marketplace
        </Button>
      </main>
    );
  }

  const programLabel = PROGRAMS.find(
    (program) => program.value === profile.program
  )?.label;
  const yearLabel = YEAR_LEVELS.find(
    (yearLevel) => yearLevel.value === profile.yearLevel
  )?.label;
  const subtitle = [programLabel, yearLabel].filter(Boolean).join(" · ");
  const isOwnProfile = viewer?.uid === userId;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="text-sm text-muted-foreground">Student profile</p>
          <h1 className="text-2xl font-bold tracking-tight">
            {shortName(profile.displayName)}
          </h1>
        </div>
        {isOwnProfile && (
          <Button
            nativeButton={false}
            render={<Link href="/profile" />}
            variant="secondary"
          >
            Edit my profile
          </Button>
        )}
      </header>

      <section className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 sm:p-6">
        <Avatar className="size-16 shrink-0 rounded-lg sm:size-20">
          {isOwnProfile && viewer?.photoURL && (
            <AvatarImage
              src={viewer.photoURL}
              alt={shortName(profile.displayName)}
            />
          )}
          <AvatarFallback>{initials(profile.displayName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h2 className="text-xl font-bold">{profile.displayName}</h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
            {profile.bio || "No bio added yet."}
          </p>
        </div>
      </section>

      {profile.meetupLocations.length > 0 && (
        <section className="rounded-lg border border-border bg-card p-4 sm:p-6">
          <h2 className="font-semibold">Preferred meetup locations</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm the final place and time in chat.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.meetupLocations.map((location) => (
              <Badge key={location} variant="secondary">
                {location}
              </Badge>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Available listings</h2>
            <p className="text-sm text-muted-foreground">
              Items this student currently has available or pending.
            </p>
          </div>
          <span className="shrink-0 text-sm text-muted-foreground">
            {listings.length}
          </span>
        </div>

        {listings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center">
            <p className="font-medium">No active listings yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check back later to see what they have listed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <Link
                key={listing.id}
                href={`/marketplace/${listing.slug}`}
                className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full">
                  <div className="relative">
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="aspect-video w-full object-cover"
                    />
                    {listing.status === "Pending" && (
                      <Badge className="absolute left-2 top-2">Pending</Badge>
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-muted-foreground">
                        {listing.category}
                      </p>
                      <p className="shrink-0 font-semibold">
                        ₱
                        {(listing.priceCentavos / 100).toLocaleString(
                          "en-PH",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}
                      </p>
                    </div>
                    <CardTitle className="line-clamp-1">
                      {listing.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
                      {listing.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
