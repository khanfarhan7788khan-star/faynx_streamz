export interface PlaybackSyncAdapter {
  readonly supportsSynchronizedControls: boolean;
  attach(_frame: HTMLIFrameElement): () => void;
}

// The current nxsha.space iframe has no verified active playback-control API.
// Do not send guessed postMessage commands through this adapter.
export const nxshaPlaybackSyncAdapter: PlaybackSyncAdapter = {
  supportsSynchronizedControls: false,
  attach: () => () => undefined,
};
