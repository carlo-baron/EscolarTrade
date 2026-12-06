const sections = [
  {
    title: "Information used by the app",
    paragraphs: [
      "When you create an account, the app uses your school email, name, program, and year level. Your profile may also include a bio and suggested meetup locations.",
      "The app stores listing details and photos, messages you send, and items you save to Likes. Do not put passwords, financial account details, home addresses, or other sensitive information in a profile, listing, or message.",
      "A sign-in cookie keeps your session active. The app also uses a preference cookie to remember the sidebar setting.",
    ],
  },
  {
    title: "How the information is used",
    paragraphs: [
      "EscolarTrade uses this information to create and secure accounts, check the school-email requirement, show listings and profiles, support messages between buyers and sellers, and provide features such as Likes and listing management.",
    ],
  },
  {
    title: "Who can see it",
    paragraphs: [
      "Other signed-in users can see information shown on your profile and listings, including listing photos. Messages are available to the people in that conversation. Information may also be processed by the service providers that help run the app.",
    ],
  },
  {
    title: "Service providers",
    paragraphs: [
      "The app uses Firebase for account and database services and Cloudinary to host listing photos. Those providers process information as part of delivering their services. Their own privacy terms also apply to their services.",
    ],
  },
  {
    title: "Your choices and privacy rights",
    paragraphs: [
      "You can edit profile and listing information using the app’s available controls. Philippine privacy law also provides rights such as access to and correction of personal information, and in some cases erasure or blocking.",
      "The app does not name the person or organization responsible for this information, publish a privacy contact, explain how long information is kept, or provide an account-deletion process. The project operator needs to add those details so people know where to direct privacy requests and how their information is handled over time.",
    ],
  },
  {
    title: "If you are under 18",
    paragraphs: [
      "Ask a parent or guardian before sharing personal information or arranging an in-person meetup. Do not post private contact details or your home address.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-16 pt-20 sm:px-8 sm:pb-20">
      <header className="border-b border-border pb-6">
        <p className="text-sm font-medium text-primary">Your information</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Privacy policy
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          This page explains what information EscolarTrade uses and how it
          appears in the app.
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          Last updated: December 7, 2026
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
