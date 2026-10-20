import { describe, expect, it } from "vitest";
import { computeAirdrop, nftBonusNova, nftSalePrice, usdToNova } from "./airdrop";

const base = { baseNova: 0, referralCount: 0, wasInvited: false, nftBonus: 0, withdrawn: 0 };

describe("airdrop rules", () => {
  it("gives every user $500 of NOVA at $0.1 = 5,000 NOVA", () => {
    expect(computeAirdrop(base).airdrop).toBe(5000);
  });
  it("adds the airdrop on top of the existing NOVA balance", () => {
    expect(computeAirdrop({ ...base, baseNova: 120 }).total).toBe(5120);
  });
  it("pays the inviter $5 (50 NOVA) per successful referral", () => {
    expect(computeAirdrop({ ...base, referralCount: 3 }).referrals).toBe(150);
  });
  it("pays the invited user $100 (1,000 NOVA)", () => {
    expect(computeAirdrop({ ...base, wasInvited: true }).invited).toBe(1000);
  });
  it("sells NFTs at 50% off", () => {
    expect(nftSalePrice(10)).toBe(5);
  });
  it("grants NOVA equal to the NFT's full value", () => {
    expect(nftBonusNova(10, 2)).toBe(usdToNova(20));
  });
  it("subtracts withdrawn NOVA from the available balance", () => {
    expect(computeAirdrop({ ...base, withdrawn: 5000 }).available).toBe(0);
  });
});
