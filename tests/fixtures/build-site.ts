// Builds two sites for the browser tests, each in its own folder, with pretend link results:
// the test site, and the live site with pretend approvals.
import { spawn } from 'node:child_process';
import { DAY, everythingApproved, everythingOpened, OPENED, save } from './pretend.ts';
const status = save(everythingOpened());
const build = (mode: 'test' | 'live', env: Record<string, string>) => new Promise<number>((done) => {
  spawn('node', ['scripts/build.ts', mode], { stdio: 'inherit', env: { ...process.env, PALANA_STATUS: status, ...env } }).on('close', (code) => done(code ?? 1));
});
const codes = await Promise.all([
  build('test', { PALANA_OUT: 'site-for-tests', PALANA_TODAY: OPENED }),
  build('live', { PALANA_OUT: '.live-browser', PALANA_TODAY: DAY, PALANA_APPROVALS: save(everythingApproved()) }),
]);
process.exit(Math.max(...codes));
