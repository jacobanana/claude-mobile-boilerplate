// Wiring only. Everything with logic in it lives in its own module and is
// tested; everything with prose in it lives in index.html.

import './styles.css';
import { mountCodeBlocks } from './code';
import { mountCopyButtons } from './copy';
import { mountDiagrams } from './diagram';
import { mountMotion } from './motion';
import { mountNav } from './nav';
import { mountScreens } from './screens';
import { mountShare } from './share';

mountCodeBlocks();
mountCopyButtons();
mountScreens();
mountDiagrams();
mountShare();
mountNav();
// Last, and after the screens in particular: the reveal sets a start state on
// elements it has measured, and a drawing dropped into a step afterwards
// would change the height it was measured at.
mountMotion();
