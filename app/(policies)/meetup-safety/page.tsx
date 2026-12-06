import { locations } from "@/types/market.types"

export default function MeetupSafetyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 pb-16 pt-20 sm:px-8 sm:pb-20">
      <header className="max-w-2xl border-b border-border pb-6">
        <p className="text-sm font-medium text-primary">Meet in public</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Meetup safety
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Buyers and sellers arrange meetups themselves. Choose a place where
          other people are around, and make a plan that feels comfortable to
          both of you.
        </p>
      </header>

      <div className="grid gap-10 pt-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section aria-labelledby="suggested-spots">
          <h2 id="suggested-spots" className="text-lg font-semibold">
            Suggested meetup spots
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Listings can suggest these locations:
          </p>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {locations.map((location) => (
              <li key={location} className="py-3 text-sm font-medium">
                {location}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            These are user-selected suggestions. EscolarTrade does not operate,
            inspect, or approve these locations. Check the place for yourself
            and agree on the exact spot in messages.
          </p>
        </section>

        <section aria-labelledby="before-you-meet">
          <h2 id="before-you-meet" className="text-lg font-semibold">
            Before and during a meetup
          </h2>
          <ul className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">
                Choose a visible place.
              </span>{" "}
              Meet where other people can see you. Avoid private homes,
              isolated areas, and places that feel uncomfortable.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Tell someone you trust.
              </span>{" "}
              Share the time and general location of your meetup. If you are
              under 18, involve a parent or guardian and do not go alone.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Confirm the details.
              </span>{" "}
              Agree on the item, price, time, and place in messages before
              leaving.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Inspect before paying.
              </span>{" "}
              Check the item and included parts first. EscolarTrade does not
              process payments or hold money.
            </li>
            <li>
              <span className="font-medium text-foreground">
                Leave if plans change in a way that feels unsafe.
              </span>{" "}
              You can cancel or choose another public place. Do not share your
              home address or financial account details.
            </li>
          </ul>
        </section>
      </div>
    </main>
  )
}
