import './styles/theme.css';

import { refreshIcons } from './engine/icons';
import { initTheme } from './engine/theme';

initTheme();
const el = document.getElementById('missing-path');
if (el) el.textContent = window.location.pathname || '/unknown';
refreshIcons();
