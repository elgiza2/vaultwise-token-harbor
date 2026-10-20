import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import SpotlightHero from "@/components/hero/SpotlightHero";
import { getReferralSummaryForTelegram, type ReferralSummary } from "@/lib/game-api";
import { INVITED_REWARD_USD, REFERRER_REWARD_USD, usdToNova } from "@/lib/airdrop";

const ReferralsPage = () => {
  const { user } = useApp();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [summary, setSummary] = useState<ReferralSummary>({ count: 0, ton_earned: 0, users: [], rewards: [] });
  const referralLink = `https://t.me/Noveaibot/App?startapp=${user.referralCode}`;
  const shareText = `Join Nova AI and claim $${INVITED_REWARD_USD} in $NOVA!`;

  useEffect(() => {
    void getReferralSummaryForTelegram(user.telegramUser.id).then(setSummary).catch(() => {});
  }, [user.telegramUser.id, user.profileId]);

  const copy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast({ title: "Copied!", description: "Referral link copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const share = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareText)}`;
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.openTelegramLink) tg.openTelegramLink(url);
    else window.open(url, "_blank");
  };

  const earned = usdToNova(REFERRER_REWARD_USD) * summary.count;

  return (
    <div className="min-h-screen pb-28">
      <SpotlightHero title="Invite">
        <div className="space-y-4 px-5 pt-6">
          <div className="grid grid-cols-2 gap-3">
            <motion.div className="glass rounded-2xl p-4 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-3xl font-display font-bold text-primary">{summary.count}</p>
              <p className="mt-1 text-xs text-muted-foreground">Invited users</p>
            </motion.div>
            <motion.div className="glass rounded-2xl p-4 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <p className="text-3xl font-display font-bold text-primary">{earned.toLocaleString("en-US")}</p>
              <p className="mt-1 text-xs text-muted-foreground">NOVA earned</p>
            </motion.div>
          </div>

          <motion.div className="glass rounded-2xl p-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 className="mb-2 text-sm font-display font-bold text-foreground">Your referral link</h3>
            <div className="glass mb-3 break-all rounded-xl p-3 font-mono text-xs text-muted-foreground">{referralLink}</div>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={copy} variant="outline" className="h-10 rounded-xl font-display text-xs">
                {copied ? "Copied!" : "Copy link"}
              </Button>
              <Button onClick={share} className="h-10 rounded-xl font-display text-xs glow-primary">Share</Button>
            </div>
          </motion.div>

          <motion.div className="glass rounded-2xl p-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 className="mb-3 text-sm font-display font-bold text-foreground">How it works</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>Share your link with friends.</li>
              <li>
                You get <span className="font-bold text-primary">${REFERRER_REWARD_USD}</span> in $NOVA for every friend who joins.
              </li>
              <li>
                Your friend gets <span className="font-bold text-primary">${INVITED_REWARD_USD}</span> in $NOVA.
              </li>
            </ul>
          </motion.div>

          <motion.div className="glass rounded-2xl p-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h3 className="mb-3 text-sm font-display font-bold text-foreground">Invited users</h3>
            {summary.users.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No referrals yet</p>
            ) : (
              <div className="space-y-2">
                {summary.users.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 border-b border-border/30 py-2 last:border-0">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{m.first_name}</p>
                      <p className="text-xs text-muted-foreground">{m.username ? `@${m.username}` : "Player"}</p>
                    </div>
                    <span className="font-display text-[11px] text-primary">+{usdToNova(REFERRER_REWARD_USD)} NOVA</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </SpotlightHero>
    </div>
  );
};

export default ReferralsPage;
