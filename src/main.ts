// Wiring only. Everything with logic in it lives in its own module and is
// tested; everything with prose in it lives in index.html.

import './styles.css';
import { mountCarousels } from './carousel';
import { mountCodeBlocks } from './code';
import { mountCopyButtons } from './copy';
import { mountNav } from './nav';
import { mountScreens } from './screens';

mountCodeBlocks();
mountCopyButtons();
mountScreens();
// After the screens: the carousel measures frames, and a frame with no
// drawing in it yet is the wrong height.
mountCarousels();
mountNav();
