import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { getReferralSummaryForTelegram } from "@/lib/game-api";
import { useCoinPrices } from "@/hooks/use-coin-prices";
import { computeAirdrop, nftBonusNova, readWithdrawn } from "@/lib/airdrop";

/** Combines the player's NOVA balance with airdrop, referral and NFT rewards. */
export const useAirdrop = () => {
  const { user } = useApp();
  const markets = useCoinPrices();
  const gramUsd = Number(markets["the-open-network"]?.price ?? 0);
  const [referralCount, setReferralCount] = useState(0);
  const [nftGram, setNftGram] = useState(0);
  const [withdrawn, setWithdrawn] = useState(0);

  const reload = useCallback(async () => {
    setWithdrawn(readWithdrawn(user.telegramUser.id));
    try {
      const summary = await getReferralSummaryForTelegram(user.telegramUser.id);
      setReferralCount(Number(summary?.count ?? 0));
    } catch {
      /* keep previous */
    }
    if (!user.profileId) return;
    try {
      const { data: owned } = await supabase.from("user_servers").select("server_id").eq("user_id", user.profileId);
      const ids = (owned ?? []).map((r: any) => r.server_id).filter(Boolean);
      if (ids.length === 0) return setNftGram(0);
      const { data: prices } = await supabase.from("servers").select("id, price_ton").in("id", ids);
      const priceById = new Map((prices ?? []).map((s: any) => [s.id, Number(s.price_ton ?? 0)]));
      setNftGram(ids.reduce((sum: number, id: string) => sum + (priceById.get(id) ?? 0), 0));
    } catch {
      /* keep previous */
    }
  }, [user.profileId, user.telegramUser.id]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const breakdown = computeAirdrop({
    baseNova: user.siriBalance,
    referralCount,
    wasInvited: Boolean(user.referredBy),
    nftBonus: nftBonusNova(nftGram, gramUsd),
    withdrawn,
  });

  return { ...breakdown, referralCount, reload };
};
