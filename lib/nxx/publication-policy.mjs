// NXX publication policy: server-side use only. Inputs MUST come from verified
// session/age assurance, stored author consents and trusted moderation records.
// This module does not verify age, authenticate users, or classify crisis text.
export function mayReadConfession({ audience, age, review, consent, adaptation } = {}) {
  if (!age || age.verified !== true || !Number.isFinite(age.expiresAt) ||
      age.expiresAt <= Date.now() || !review || !consent ||
      consent.revoked !== false || review.status !== 'approved' ||
      review.activeCrisis !== false || review.identifiersRemoved !== true ||
      review.harmfulContent !== false) return false;
  if (audience === 'raw') {
    return age.band === 'adult' && consent.raw === true;
  }
  if (audience === 'light') {
    return (age.band === 'teen' || age.band === 'adult') &&
      consent.light === true && review.teenSuitable === true &&
      adaptation?.authorApproved === true && adaptation?.moderatorApproved === true &&
      adaptation?.aiLabel === true;
  }
  return false;
}

export function mayShareConfession(context) {
  return context?.audience === 'raw' && mayReadConfession(context) &&
    context.consent.externalShare === true && context.review.shareSuitable === true;
}

export function mayIncludeEcho(story) {
  return story?.source === 'human-contribution' &&
    story?.consent === true && story?.revoked === false &&
    story?.review === 'approved' && story?.identifiersRemoved === true &&
    story?.activeCrisis === false && story?.harmfulContent === false;
}

export function mayLinkRipple(event) {
  return event?.voluntary === true && event?.confirmed === true &&
    event?.consent === true && event?.revoked === false &&
    event?.containsPersonalData === false && event?.incentivized === false;
}
