// Integration with the pinned RetroArch 1.22.2 Emscripten runtime. Its native
// fast-forward limiter uses emscripten_thread_sleep, which busy-waits on the
// main browser thread. Pair fastforward_ratio: 0 with a yielding JS deadline
// scheduler so 2× means ~119.455 emulated frames/second without spinning.
// Do not change the vendor version without re-running phone-performance tests.
const FRAME_MS = 1000 / 59.727500569606;

export function manageEmulatorPerformance(emulator, partyReady) {
  const module = emulator.getEmscriptenModule();
  const loop = module.Browser?.mainLoop;
  if (!loop?.func || !module.pauseMainLoop || !module.resumeMainLoop) {
    throw new Error('The emulator runtime does not support efficient frame pacing.');
  }
  let rate = 1, paused = false, stopped = false, deadline = 0, timer, batching=false;
  // Only batch the non-interactive startup. The party is generated before
  // player control begins. Keep a frame ceiling in case the marker is absent.
  let booting = Boolean(partyReady), frames = 0, nextCheck = 120;
  let fast = false;
  const previousPost = module.postMainLoop;
  module.postMainLoop = () => {
    previousPost?.();
    if (batching) return;
    if (paused || stopped) { deadline = 0; return; }
    frames++;
    if (booting && frames >= nextCheck) {
      booting = frames < 360 && !partyReady();
      nextCheck = frames + 16;
    }
    // An early native toggle can be swallowed during RetroArch setup. Give
    // the command queue several ordinary frames, then reconcile once per tick.
    const wantFast = frames >= 8 && (booting || rate > 1);
    if (fast !== wantFast) {
      emulator.sendCommand('FAST_FORWARD');
      fast = wantFast;
      deadline = 0;
    }
    if (fast) {
      const limit = booting ? 12 : rate;
      const yieldAt = performance.now() + 10;
      batching = true;
      try {
        for (let i = 1; i < limit; i++) {
          if (booting && performance.now() >= yieldAt) break;
          loop.func();
          frames++;
          module.postMainLoop?.();
        }
      } finally { batching = false; }
    }
    const stepMs = FRAME_MS;
    const now = performance.now();
    // No catch-up burst after a long frame or returning from the background.
    if (!deadline || now - deadline > stepMs) deadline = now;
    deadline += stepMs;
    loop.scheduler = () => {
      clearTimeout(timer);
      timer = setTimeout(loop.runner, Math.max(0, deadline - performance.now()));
    };
  };
  return {
    get paused() { return paused; },
    setSpeed(next) {
      if(![1,2,4].includes(next)||stopped||next===rate)return;
      rate = next;
      deadline = 0;
    },
    setFast(enabled){this.setSpeed(enabled?2:1);},
    pause() {
      if (stopped || paused) return;
      paused = true;
      // Freeze execution itself. RetroArch's PAUSE_TOGGLE leaves a running
      // loop that can busy-wait, so it is deliberately not used here.
      module.pauseMainLoop();
      clearTimeout(timer);
    },
    resume() {
      if (stopped || !paused) return;
      paused = false;
      deadline = 0;
      module.resumeMainLoop();
    },
    stop() {
      stopped = true;
      clearTimeout(timer);
      module.pauseMainLoop();
      module.postMainLoop = previousPost;
    },
  };
}
