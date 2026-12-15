const test = require("node:test");
const assert = require("node:assert/strict");
const { statusLabel, displayGloss } = require("../assets/js/i18n.js");

const RAW = "source-documented-needs-community-review";

test("review status is a readable label in English and Burmese", () => {
  const english = statusLabel(RAW, "en");
  const burmese = statusLabel(RAW, "my");
  assert.notEqual(english, RAW);
  assert.notEqual(burmese, RAW);
  assert.match(english, /community review/i);
  assert.notEqual(english, burmese);
  assert.match(statusLabel("source-imported-needs-community-review", "en"), /community review/i);
});

test("placeholder glosses display a label without changing the record", () => {
  const lemma = {
    gloss: "gss:lemma",
    id: "easier-gss-1",
    source: { synset: "00001740-a" },
  };
  assert.match(displayGloss(lemma, "en"), /00001740-a/);
  assert.doesNotMatch(displayGloss(lemma, "en"), /:lemma/);
  assert.equal(lemma.gloss, "gss:lemma");

  const none = {
    gloss: "None",
    id: "easier-swl-11329",
    sourceData: {
      signidwordnet: "sts.00008",
      video: "https://teckensprakslexikon.su.se/movies/00/mimik-00008-tecken.mp4",
    },
  };
  assert.equal(displayGloss(none, "en"), "mimik");
  assert.equal(none.gloss, "None");

  const url = {
    gloss: "https://bslsignbank.ucl.ac.uk/dictionary/gloss/2577'",
    id: "easier-bfi-1",
    sourceData: {
      signidwordnet: "bsl.2577",
      links: "'https://bslsignbank.ucl.ac.uk/dictionary/words/about-1.html",
    },
  };
  assert.equal(displayGloss(url, "en"), "about");
  assert.equal(displayGloss({ gloss: "FIRE HOOK", id: "msl-1" }, "en"), "FIRE HOOK");
  assert.notEqual(displayGloss(lemma, "my"), displayGloss({ gloss: "FIRE HOOK", id: "msl-1" }, "my"));
});
