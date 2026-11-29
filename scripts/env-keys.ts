import { $ } from 'bun';
import { writeFileSync } from 'fs';
import * as Path from 'path';

const PASS_PATH = 'api_keys/personal/danoaky_dev/dotenvx_private_key_dev';
const keysPath = Path.join(import.meta.dir, '../.env.keys');

// `pull` writes .env.keys from pass; `push` stores the DOTENV_PRIVATE_KEY_DEV from .env.keys in pass.
const cmd = process.argv[2];
if (cmd === 'pull') {
	const key = (await $`pass show ${PASS_PATH}`.text()).trim();
	writeFileSync(keysPath, `DOTENV_PRIVATE_KEY_DEV="${key}"\n`, { mode: 0o600 });
	console.log(`Wrote ${keysPath}`);
} else if (cmd === 'push') {
	const text = await Bun.file(keysPath).text();
	const key = text.match(/^DOTENV_PRIVATE_KEY_DEV="?([^"\n]+)"?/m)?.[1];
	if (!key) throw new Error('DOTENV_PRIVATE_KEY_DEV not found in .env.keys');
	await $`echo ${key} | pass insert -e ${PASS_PATH}`;
} else {
	throw new Error('Usage: bun run scripts/env-keys.ts <pull|push>');
}
