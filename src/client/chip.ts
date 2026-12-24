// Runs beside the page, not in it: asks if this phone has a real graphics chip.
// The answer can take a moment, above all on a weak phone. This way the page never stands still while it waits.
let good = false;
try {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (gl) {
    // Without a real graphics chip the phone would draw the village by hand, slowly.
    const name = gl.getExtension('WEBGL_debug_renderer_info'), chip = String(name ? gl.getParameter(name.UNMASKED_RENDERER_WEBGL) : '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    good = !/swiftshader|llvmpipe|software/i.test(chip);
  }
} catch { /* An old browser. The simple village stays. */ }
postMessage(good);
