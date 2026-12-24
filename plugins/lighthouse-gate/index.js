// Netlify allows only event handlers as exports here; the logic is in gate.js.
import { runGate } from './gate.js';

export const onPostBuild = (context) => runGate(context);
