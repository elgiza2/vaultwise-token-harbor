import { useState } from "react";
import { motion } from "framer-motion";
import { useTonAddress, useTonConnectUI } from "@tonconnect/ui-react";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";
import SpotlightHero from "@/components/hero/SpotlightHero";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAirdrop } from "@/hooks/use-airdrop";
import { PaymentError, sendTonPayment } from "@/lib/ton";
import { createTransaction } from "@/lib/game-api";
import { AIRDROP_USD, NOVA_PRICE_USD, WITHDRAW_FEE_GRAM, addWithdrawn } from "@/lib/airdrop";

const TON_ICON = "/images/gram-icon.png";
const USDT_ICON = "/images/usdt.png";

const fmt = (n: number, d = 2) => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: d });

const MiningPage = () => {
  const { user } = useApp();
  const { toast } = useToast();
  const [tonConnectUI] = useTonConnectUI();
  const address = useTonAddress();
  const drop = useAirdrop();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleWithdrawClick = async () => {
    if (!tonConnectUI.connected) {
      try { await tonConnectUI.openModal(); } catch {}
      return;
    }
    if (drop.available <= 0) {
      toast({ title: "Nothing to withdraw", variant: "destructive" });
      return;
    }
    setOpen(true);
  };

  const handlePayFee = async () => {
    const amount = Math.floor(drop.available * 100) / 100;
    setBusy(true);
    try {
      const tx = await sendTonPayment(tonConnectUI, {
        amountTon: WITHDRAW_FEE_GRAM,
        telegramId: user.telegramUser.id,
        action: "wallet_verification",
        metadata: { kind: "nova_withdrawal", amount_nova: amount, wallet: address },
      });
      await createTransaction({
        telegramId: user.telegramUser.id,
        type: "withdrawal",
        amount,
        currency: "siri",
        walletAddress: address,
        txHash: tx.intentId,
      }).catch(() => null);
      addWithdrawn(user.telegramUser.id, amount);
      void drop.reload();
      setOpen(false);
      toast({ title: "Withdrawal sent", description: `${fmt(amount)} $NOVA is on its way to your wallet` });
    } catch (err) {
      toast({
        title: "Payment failed",
        description: err instanceof PaymentError ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const rows = [
    { label: `Airdrop ($${AIRDROP_USD})`, value: drop.airdrop },
    { label: "Invite rewards", value: drop.referrals + drop.invited },
    { label: "NFT rewards", value: drop.nft },
    { label: "Previous balance", value: user.siriBalance },
  ];

  return (
    <SpotlightHero title="NOVA AI" center>
      <div className="flex w-full flex-col px-5 pb-28 pt-2">
        <motion.div
          className="nv-card p-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="nv-eyebrow block text-center">Claim your airdrop</p>
          <p className="hero-title mt-1.5 text-center text-[52px] leading-none tracking-tight">
            {fmt(drop.available)}
          </p>
          <p className="mt-2 text-center text-[12px] text-white/70">
            $NOVA · ≈ ${fmt(drop.available * NOVA_PRICE_USD)} · 1 NOVA = ${NOVA_PRICE_USD}
          </p>

          <button onClick={() => void handleWithdrawClick()} className="nv-pill mt-6 w-full">
            {tonConnectUI.connected ? "Withdraw to wallet" : "Connect wallet to claim"}
          </button>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center justify-between text-[12px]">
                <span className="text-white/60">{r.label}</span>
                <span className="font-medium text-white">{fmt(r.value)} NOVA</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="mt-3 grid grid-cols-2 gap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {[
            { label: "Gram", value: user.tonBalance, icon: TON_ICON },
            { label: "USDT", value: user.usdtBalance, icon: USDT_ICON },
          ].map((s) => (
            <div key={s.label} className="nv-card flex items-center gap-3 p-4">
              <img src={s.icon} alt={s.label} className="h-8 w-8 shrink-0 rounded-full object-cover" loading="lazy" decoding="async" />
              <div className="min-w-0">
                <p className="nv-eyebrow">{s.label}</p>
                <p className="nv-stat-num truncate">{fmt(s.value, 4)}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
        <DialogContent className="fixed bottom-auto left-1/2 right-auto top-1/2 w-[calc(100%-2rem)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[32px] border-0 bg-transparent p-0 shadow-none">
          <div className="wallet-dialog-surface relative rounded-[32px] px-7 pb-8 pt-9 text-center">
            <DialogHeader>
              <DialogTitle className="text-center text-[10px] font-normal uppercase tracking-[0.34em] text-muted-foreground">
                Withdraw $NOVA
              </DialogTitle>
              <DialogDescription className="mt-3 text-center text-[12px] leading-relaxed text-muted-foreground">
                Pay a {WITHDRAW_FEE_GRAM} Gram network fee and your coins are sent to your connected wallet.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-5 rounded-2xl border border-border bg-secondary px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">You receive</p>
              <p className="mt-1 font-display text-[22px] font-medium text-foreground">{fmt(drop.available)} NOVA</p>
            </div>
            <div className="mt-3 rounded-2xl border border-border bg-secondary px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Withdrawal fee</p>
              <p className="mt-1 font-display text-[18px] font-medium text-gradient-primary">{WITHDRAW_FEE_GRAM} Gram</p>
            </div>
            <button
              onClick={() => void handlePayFee()}
              disabled={busy}
              className="btn-ink mt-4 h-12 w-full rounded-2xl text-[15px] font-medium disabled:opacity-60"
            >
              {busy ? "Waiting for wallet…" : `Pay ${WITHDRAW_FEE_GRAM} Gram & withdraw`}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </SpotlightHero>
  );
};

export default MiningPage;
