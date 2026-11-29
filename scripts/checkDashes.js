/* ESLint reads only .ts, .tsx and .js. This checks every other file git tracks
 * (index.html, README.md, CSS, JSON) for em and en dashes, matched by code point. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const DASH_PATTERN = /[\u2013\u2014]/;
const SKIPPED = new Set(['package-lock.json']);

const listTrackedFiles = () => {
	const output = execFileSync('git', ['ls-files'], { encoding: 'utf8' });
	return output.split('\n').filter((path) => path !== '' && !SKIPPED.has(path));
};

const findDashLines = (path) => {
	const lines = readFileSync(path, 'utf8').split('\n');
	return lines.flatMap((line, index) => (DASH_PATTERN.test(line) ? [`${path}:${index + 1}`] : []));
};

const hits = listTrackedFiles().flatMap(findDashLines);
for (const hit of hits) {
	process.stderr.write(`em or en dash: ${hit}\n`);
}
process.exitCode = hits.length > 0 ? 1 : 0;
