export type InstallHintInput = {
  /** Already opened from the home screen (standalone). */
  installed: boolean;
  dismissed: boolean;
  isIos: boolean;
  /** The browser has offered its own install prompt (Android Chrome and similar). */
  canPrompt: boolean;
};

/** What the home-screen hint on Home should say: a button, steps for iPhone, or nothing at all. */
export function installHint({ installed, dismissed, isIos, canPrompt }: InstallHintInput): "none" | "prompt" | "ios" {
  if (installed || dismissed) return "none";
  if (canPrompt) return "prompt";
  if (isIos) return "ios";
  return "none";
}

export function isIosDevice(userAgent: string, maxTouchPoints = 0): boolean {
  // iPadOS 13+ says it is a Mac, but has a touch screen
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}
