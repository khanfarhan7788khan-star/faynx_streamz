export function shouldSuppressAds(adsFree: boolean, entitlementLoading: boolean): boolean {
  return adsFree || entitlementLoading;
}
