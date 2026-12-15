import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  evaluatePluginCompatibility,
  getDshRuntimeVersion,
} from "@deepseek-ai/dsh-app-boot";

const manifest = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
const dshRange = ">=0.3.0-rc.1 <0.4.0-0";
const baseline = "0.3.0-rc.2";
const peers = Object.entries(manifest.peerDependencies).filter(([name]) =>
  name.startsWith("@deepseek-ai/dsh-"),
);

test("installed DSH accepts the shipped manifest without an exemption", () => {
  const runtime = getDshRuntimeVersion();
  assert.equal(evaluatePluginCompatibility(manifest, {}), undefined, runtime);
});

test("runtime and optional DSH peers share one range, development uses one exact release", () => {
  assert.equal(manifest.engines.dsh, dshRange);
  assert.equal(peers.length, 10);
  for (const [name, range] of peers) {
    assert.equal(range, dshRange, name);
    assert.equal(manifest.devDependencies[name], baseline, name);
  }
  assert.equal(manifest.devDependencies["@deepseek-ai/cordis"], "4.2.0");
  for (const [name, version] of Object.entries(manifest.devDependencies)) {
    if (name.startsWith("@deepseek-ai/dsh-"))
      assert.equal(version, baseline, name);
  }
});

// Exercise DSH's actual range rules. Future versions here are inputs to
// the guard only, not claims that the corresponding runtimes were tested.
const { engines, ...legacy } = manifest;
for (const [label, candidate, expected] of [
  ["engines.dsh", manifest, { "engines.dsh": dshRange }],
  ["peer fallback", legacy, Object.fromEntries(peers)],
] as const) {
  test(`${label} admits later 0.3 releases and excludes 0.4 prereleases`, () => {
    for (const version of [
      "0.3.0-rc.1",
      baseline,
      "0.3.0-rc.10",
      "0.3.0",
      "0.3.1-alpha.1",
      "0.3.1-rc.1",
      "0.3.1",
      "0.3.99",
    ]) {
      assert.equal(
        evaluatePluginCompatibility(candidate, {}, version),
        undefined,
        version,
      );
    }
    for (const version of [
      "0.1.7-rc.2",
      "0.2.3-alpha.4",
      "0.3.0-alpha.1",
      "0.3.0-rc.0",
      "0.4.0-0",
      "0.4.0-alpha.1",
      "0.4.0-rc.1",
      "0.4.0",
      "1.0.0",
    ]) {
      const issue = evaluatePluginCompatibility(candidate, {}, version);
      assert.ok(issue, version);
      assert.equal(issue.exempted, false, version);
      assert.deepEqual(issue.requirements, expected, version);
    }
  });
}

test("an explicit engine range takes priority over legacy peers", () => {
  const changedPeers = {
    ...manifest,
    peerDependencies: { "@deepseek-ai/dsh-tools": "99.0.0" },
  };
  assert.equal(
    evaluatePluginCompatibility(changedPeers, {}, baseline),
    undefined,
  );
});
