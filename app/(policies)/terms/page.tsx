const sections = [
  {
    title: "1. What EscolarTrade does",
    paragraphs: [
      "EscolarTrade is an independent, student-built marketplace that helps the CEU Malolos community find one another and discuss items. It is not affiliated with, endorsed by, or operated by Centro Escolar University.",
      "EscolarTrade provides listings and messaging. Buyers and sellers make their own decisions and agreements. A verified school email confirms access to that email account; it does not verify a person's identity, the accuracy of a listing, or anyone's safety.",
    ],
  },
  {
    title: "2. Who may use it and account security",
    paragraphs: [
      "To create an account, you need a verified @mls.ceu.edu.ph email address. Keep your account information accurate and your password private. You are responsible for activity through your account.",
      "If you are under 18, use EscolarTrade only with a parent or guardian's permission and involvement. Have them help you make decisions about purchases, payments, and in-person meetups.",
    ],
  },
  {
    title: "3. Listings and acceptable use",
    paragraphs: [
      "Sellers must have the right to offer an item and must describe it honestly, including its condition, price, photos, and important defects or missing parts. Update a listing when its availability changes.",
      "Do not post stolen or counterfeit goods, illegal items, exam leaks, materials intended for cheating, misleading listings, or content that violates another person's rights. Do not harass, threaten, scam, impersonate, or misuse another person's information. Follow applicable laws and respect other users.",
      "You keep ownership of the content you submit. You allow EscolarTrade to store and display it as needed to operate the marketplace and show your listing to users.",
    ],
  },
  {
    title: "4. Buying, payment, and meetups",
    paragraphs: [
      "EscolarTrade does not process payments, hold money, arrange delivery, or guarantee a sale. Buyers and sellers agree directly on price, payment, item handoff, and any return or refund. A listing's status or a like does not reserve an item.",
      "Check an item and confirm the final details with the seller before paying. Arrange meetups in a public place, tell someone you trust where you are going, and do not share your home address or sensitive personal information. If you are under 18, have a parent or guardian involved and do not meet alone.",
    ],
  },
  {
    title: "5. User-to-user transactions",
    paragraphs: [
      "EscolarTrade is not the buyer or seller in a transaction and does not take possession of items. We cannot confirm that a listing is accurate, that an item is safe or lawful, that another user will complete a transaction, or that a meetup will happen as planned. Use care and make your own checks.",
      "These terms do not remove any rights or responsibilities that cannot legally be excluded. Users remain responsible for their own conduct and agreements, subject to applicable law.",
    ],
  },
  {
    title: "6. Your information and content",
    paragraphs: [
      "EscolarTrade uses account details, profile information, listings, uploaded photos, and messages to run the service. Some profile and listing details are shown to other users; messages are for the conversation participants. Firebase provides account and data services, and Cloudinary hosts listing photos. Do not include passwords, financial account details, home addresses, or other sensitive information in listings or messages.",
      "See the Privacy Policy for more information about the app's data practices and current privacy-request limitations.",
    ],
  },
  {
    title: "7. Service changes and access",
    paragraphs: [
      "Features may change or be unavailable from time to time. EscolarTrade may remove content or limit access when needed to protect users, the service, or comply with law. We will try to keep the information on this page current.",
    ],
  },
  {
    title: "8. Updates and applicable law",
    paragraphs: [
      "If these terms change, the updated version will be posted here with a new effective date. By continuing to use EscolarTrade after an update, you agree to the updated terms, to the extent allowed by law.",
      "These terms are governed by the laws of the Philippines, without limiting any mandatory rights available to you under applicable law.",
    ],
  },
]

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-16 pt-20 sm:px-8 sm:pb-20">
      <header className="border-b border-border pb-6">
        <p className="text-sm font-medium text-primary">EscolarTrade</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Please read these rules before using the marketplace. By creating an
          account or using EscolarTrade, you agree to follow them.
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          Effective date: December 7, 2026
        </p>
      </header>

      <div className="divide-y divide-border">
        {sections.map((section) => (
          <section key={section.title} className="py-6">
            <h2 className="text-lg font-semibold tracking-tight">
              {section.title}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
