// Wiring only. Everything with logic in it lives in its own module and is
// tested; everything with prose in it lives in index.html.

import './styles.css';
import { mountCarousels } from './carousel';
import { mountCodeBlocks } from './code';
import { mountCopyButtons } from './copy';
import { mountNav } from './nav';
import { mountScreens } from './screens';
import { mountTabs } from './tabs';

mountCodeBlocks();
mountCopyButtons();
mountScreens();
// Before the carousels: a carousel measures its frames, and a frame is the
// wrong size until the drawing is in it and the panel holding it is the one
// on screen. (A carousel in a panel that is hidden measures zero and corrects
// itself when the tab is chosen — its ResizeObserver is watching for exactly
// that.)
mountTabs();
mountCarousels();
mountNav();
