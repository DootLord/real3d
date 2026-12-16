// Entry for <script src="real3d.js">: exposes window.Real3D and starts itself.
import * as api from './index.js';

if (!globalThis.Real3D) {
  globalThis.Real3D = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => api.start());
  else api.start();
}
