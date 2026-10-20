import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ReferralsPage";

export const Route = createFileRoute("/referrals")({
  component: Page,
  head: () => ({
    meta: [
      { title: "Invite Friends - Nova AI" },
      { name: "description", content: "Invite friends to Nova AI: earn $5 in NOVA per friend, they get $100 in NOVA." },
      { property: "og:title", content: "Invite Friends - Nova AI" },
      { property: "og:description", content: "Earn $5 in NOVA per friend, they get $100 in NOVA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
