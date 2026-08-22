// The one place that knows which page-level drawings the site can show.
//
// Separate from screens.ts on purpose. Those are phone screens: traced from a
// real app, framed as a device, and labelled with the app they came from.
// This is a drawing of how the parts are wired together — no frame, no app
// badge, and the page's own palette rather than --dev-*.

import system from '../illustrations/system.svg?raw';

/** Diagram name -> SVG source. The name is what `data-diagram` asks for. */
export const DIAGRAMS: Record<string, string> = {
  system,
};
