import { $ } from 'bun';
import { existsSync } from 'fs';
import * as Path from 'path';

if (import.meta.main) {
	const env = process.argv[2] || process.env.APP_ENV;
	if (!env) throw new Error('No environment specified');

	const envPath = Path.join(import.meta.dir, `../.env.${env}`);
	if (!existsSync(envPath)) throw new Error(`Could not find "${envPath}"`);

	const editor = process.env.EDITOR;
	if (!editor) throw new Error('$EDITOR is not set');

	await $`bunx dotenvx decrypt -f ${envPath}`;
	// Expand $EDITOR via the shell so values like `code --wait` work.
	await $`bash -c '$EDITOR "$1"' _ ${envPath}`;
	await $`bunx dotenvx encrypt -f ${envPath}`;
}
