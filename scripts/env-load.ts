import { $ } from 'bun';
import { existsSync } from 'fs';
import * as Path from 'path';

if (import.meta.main) {
	const env = process.argv[2] || process.env.APP_ENV;
	if (!env) throw new Error('No environment specified');

	const envPath = Path.join(import.meta.dir, `../.env.${env}`);
	if (!existsSync(envPath)) throw new Error(`Could not find "${envPath}"`);
	const rootEnvPath = Path.join(import.meta.dir, `../.env`);

	await $`bunx dotenvx decrypt -f ${envPath} --stdout > ${rootEnvPath}`;
	// convex writes to .env.local, so we need to decrypt it there too (annoyingly)
}
