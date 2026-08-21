// Wiring only. Everything with logic in it lives in its own module and is
// tested; everything with prose in it lives in index.html.

import './styles.css';
import { mountCodeBlocks } from './code';
import { mountCopyButtons } from './copy';
import { mountNav } from './nav';

mountCodeBlocks();
mountCopyButtons();
mountNav();
