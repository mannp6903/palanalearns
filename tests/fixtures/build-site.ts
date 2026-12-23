// Builds the test site for the browser tests, with pretend link results, in its own folder.
import { spawnSync } from 'node:child_process';
import { everythingOpened, OPENED, save } from './pretend.ts';
const r = spawnSync('node', ['scripts/build.ts', 'test'], { stdio: 'inherit', env: { ...process.env, PALANA_OUT: 'site-for-tests', PALANA_TODAY: OPENED, PALANA_STATUS: save(everythingOpened()) } });
process.exit(r.status ?? 1);
