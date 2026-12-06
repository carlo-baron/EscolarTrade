export default function ListingGuidelinesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-16 pt-20 sm:px-8 sm:pb-20">
      <header className="max-w-2xl border-b border-border pb-6">
        <p className="text-sm font-medium text-primary">For sellers</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Honest listing policy
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Clear, accurate listings help buyers decide whether an item is right
          for them. Use these tips whenever you post or update an item.
        </p>
      </header>

      <div className="divide-y divide-border">
        <section className="py-6">
          <h2 className="text-lg font-semibold">Show the item clearly</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Use recent photos of the actual item. Make sure the photos are clear
            and do not hide damage, markings, or missing parts.
          </p>
        </section>
        <section className="py-6">
          <h2 className="text-lg font-semibold">Describe its real condition</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Mention wear, stains, writing, defects, missing pieces, included
            accessories, and other details a buyer should know. For textbooks,
            include the edition when you know it.
          </p>
        </section>
        <section className="py-6">
          <h2 className="text-lg font-semibold">Set a clear price</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Enter the amount you are asking for and discuss any change directly
            with the buyer before meeting.
          </p>
        </section>
        <section className="py-6">
          <h2 className="text-lg font-semibold">Only list items you may sell</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Do not list stolen or counterfeit goods, illegal items, exam leaks,
            or materials intended for cheating. Do not use photos or text that
            belong to someone else without permission.
          </p>
        </section>
        <section className="py-6">
          <h2 className="text-lg font-semibold">Keep availability current</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Reply clearly, update the listing when its status changes, and
            promptly let interested buyers know if the item is no longer
            available.
          </p>
        </section>
      </div>
    </main>
  )
}
