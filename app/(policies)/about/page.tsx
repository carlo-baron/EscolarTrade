export default function AboutPage() {
  return (
    <main className="min-h-100 mx-auto w-full max-w-3xl px-5 pb-16 pt-20 sm:px-8 sm:pb-20">
      <header className="border-b border-border pb-6">
        <p className="text-sm font-medium text-primary">About the project</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          About EscolarTrade
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          EscolarTrade is an independent, student-built marketplace for the CEU
          Malolos community.
        </p>
      </header>

      <div className="space-y-6 pt-6 text-sm leading-6 text-muted-foreground">
        <p>
          The site helps people post items, browse listings, save favorites, and
          message each other about a possible sale. Buyers and sellers decide
          directly whether to meet and complete a transaction.
        </p>
        <p>
          EscolarTrade does not process payments, provide delivery, or guarantee
          a listing or meetup. Check an item and agree on the details with the
          other person before paying.
        </p>
        <p>
          EscolarTrade is not affiliated with, endorsed by, or operated by
          Centro Escolar University. A verified school email is used for
          account access; it does not verify a person’s identity or guarantee
          their conduct.
        </p>
      </div>
    </main>
  )
}
