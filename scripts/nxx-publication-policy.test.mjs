import assert from 'node:assert/strict';
import test from 'node:test';
import { mayReadConfession, mayShareConfession, mayIncludeEcho, mayLinkRipple } from '../lib/nxx/publication-policy.mjs';

const adult = { verified: true, band: 'adult', expiresAt: Date.now() + 3600000 };
const review = { status: 'approved', activeCrisis: false, identifiersRemoved: true,
  harmfulContent: false, teenSuitable: true, shareSuitable: true };
const consent = { raw: true, light: true, externalShare: true, revoked: false };
const adaptation = { authorApproved: true, moderatorApproved: true, aiLabel: true };
const raw = { audience: 'raw', age: adult, review, consent, adaptation };
test('approved raw adult access', () => assert.equal(mayReadConfession(raw), true));
test('teen cannot read raw', () => assert.equal(mayReadConfession({...raw, age:{...adult,band:'teen'}}),false));
test('unverified or expired age denied', () => {
  assert.equal(mayReadConfession({...raw,age:{...adult,verified:false}}),false);
  assert.equal(mayReadConfession({...raw,age:{...adult,expiresAt:0}}),false);
});
test('missing data fails closed', () => assert.equal(mayReadConfession(),false));
test('active crisis and harmful content not published', () => {
  for (const patch of [{activeCrisis:true},{harmfulContent:true},{identifiersRemoved:false},{status:'pending'}])
    assert.equal(mayReadConfession({...raw,review:{...review,...patch}}),false);
});
test('revocation blocks access and sharing', () => {
  const ctx={...raw,consent:{...consent,revoked:true}};
  assert.equal(mayReadConfession(ctx),false);
  assert.equal(mayShareConfession(ctx),false);
});
test('light requires approved labeled adaptation and teen suitability', () => {
  const ctx={...raw,audience:'light',age:{...adult,band:'teen'}};
  assert.equal(mayReadConfession(ctx),true);
  for (const key of ['authorApproved','moderatorApproved','aiLabel'])
    assert.equal(mayReadConfession({...ctx,adaptation:{...adaptation,[key]:false}}),false);
  assert.equal(mayReadConfession({...ctx,review:{...review,teenSuitable:false}}),false);
});
test('external sharing separately consented', () => {
  assert.equal(mayShareConfession(raw),true);
  assert.equal(mayShareConfession({...raw,consent:{...consent,externalShare:false}}),false);
});
test('echo requires human consent and review', () => {
  const story={source:'human-contribution',consent:true,revoked:false,review:'approved',identifiersRemoved:true,activeCrisis:false,harmfulContent:false};
  assert.equal(mayIncludeEcho(story),true);
  assert.equal(mayIncludeEcho({...story,source:'generated'}),false);
  assert.equal(mayIncludeEcho({...story,revoked:true}),false);
});
test('ripple rejects unconfirmed, identifiable or incentivized links', () => {
  const event={voluntary:true,confirmed:true,consent:true,revoked:false,containsPersonalData:false,incentivized:false};
  assert.equal(mayLinkRipple(event),true);
  for(const patch of [{confirmed:false},{containsPersonalData:true},{incentivized:true},{revoked:true}])
    assert.equal(mayLinkRipple({...event,...patch}),false);
});
