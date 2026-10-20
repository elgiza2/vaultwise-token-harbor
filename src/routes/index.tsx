import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/MiningPage";

export const Route = createFileRoute("/")({
  component: Page,
  head: () => ({
    meta: [
      { title: "Claim Your NOVA Airdrop - Nova AI" },
      { name: "description", content: "Claim $500 in NOVA and withdraw it straight to your TON wallet." },
      { property: "og:title", content: "Claim Your NOVA Airdrop - Nova AI" },
      { property: "og:description", content: "Claim $500 in NOVA and withdraw it straight to your TON wallet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
