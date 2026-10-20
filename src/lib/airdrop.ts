/** Airdrop economics. All rewards are expressed in USD and paid in $NOVA. */
export const NOVA_PRICE_USD = 0.1;
export const AIRDROP_USD = 500;
export const REFERRER_REWARD_USD = 5;
export const INVITED_REWARD_USD = 100;
export const NFT_DISCOUNT_PCT = 50;
export const WITHDRAW_FEE_GRAM = 2;
/** Used only when the live Gram price can't be loaded. */
export const GRAM_PRICE_FALLBACK_USD = 3;

export const usdToNova = (usd: number) => Math.round((usd / NOVA_PRICE_USD) * 100) / 100;

export const nftSalePrice = (priceGram: number) =>
  Math.round(priceGram * (1 - NFT_DISCOUNT_PCT / 100) * 1e4) / 1e4;

/** NOVA granted for owning an NFT: its full (pre-discount) value in USD, paid in NOVA. */
export const nftBonusNova = (priceGram: number, gramUsd: number) =>
  usdToNova(priceGram * (gramUsd > 0 ? gramUsd : GRAM_PRICE_FALLBACK_USD));

export interface AirdropInput {
  baseNova: number;
  referralCount: number;
  wasInvited: boolean;
  nftBonus: number;
  withdrawn: number;
}

export const computeAirdrop = (i: AirdropInput) => {
  const airdrop = usdToNova(AIRDROP_USD);
  const referrals = usdToNova(REFERRER_REWARD_USD) * Math.max(0, i.referralCount);
  const invited = i.wasInvited ? usdToNova(INVITED_REWARD_USD) : 0;
  const total = Math.max(0, i.baseNova) + airdrop + referrals + invited + Math.max(0, i.nftBonus);
  const available = Math.max(0, total - Math.max(0, i.withdrawn));
  return { airdrop, referrals, invited, nft: Math.max(0, i.nftBonus), total, available };
};

const withdrawnKey = (telegramId: number) => `nova_withdrawn_${telegramId}`;

export const readWithdrawn = (telegramId: number): number => {
  try {
    return Number(localStorage.getItem(withdrawnKey(telegramId)) ?? 0) || 0;
  } catch {
    return 0;
  }
};

export const addWithdrawn = (telegramId: number, amount: number) => {
  try {
    localStorage.setItem(withdrawnKey(telegramId), String(readWithdrawn(telegramId) + amount));
  } catch {
    /* ignore */
  }
};
