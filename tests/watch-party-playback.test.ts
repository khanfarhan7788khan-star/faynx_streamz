import { test } from "node:test";
import assert from "node:assert/strict";
import { nxshaPlaybackSyncAdapter } from "../src/lib/watch-party-playback.ts";

test("Nxsha Watch Party synchronization stays disabled without active player controls", () => {
  assert.equal(nxshaPlaybackSyncAdapter.supportsSynchronizedControls, false);
  const cleanup = nxshaPlaybackSyncAdapter.attach({} as HTMLIFrameElement);
  assert.doesNotThrow(cleanup);
});
