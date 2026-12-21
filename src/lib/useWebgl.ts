import { useSyncExternalStore } from "react";

let supported: boolean | null = null;

function detect() {
  if (supported === null) {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    supported = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext(); // free the test context
  }
  return supported;
}

/** True when the browser can draw WebGL. Always false on the server. */
export const useWebgl = () => useSyncExternalStore(() => () => {}, detect, () => false);
