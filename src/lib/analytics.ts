import { RESUME_SOURCE_VALUES, type ResumeSource } from './assets/resume-content';

/**
 * Cloudflare Web Analytics ignores query strings and has no custom events, so
 * tracked values are recorded as page paths. The beacon hooks
 * `history.replaceState` (SPA mode is on by default) and reports the path it
 * is given, so a virtual path can be reported and the real URL restored before
 * the browser paints.
 */

export const isResumeSource = (value: string | null | undefined): value is ResumeSource =>
	RESUME_SOURCE_VALUES.includes(value as ResumeSource);

/** Page path reported for a visit that landed with `?source=<source>`. */
export const sourcePath = (source: ResumeSource, pathname: string): string =>
	pathname && pathname !== '/' ? `/from/${source}${pathname}` : `/from/${source}`;

const RESUME_FILE = /^resume(?:-[a-z0-9]+)?\.(?:pdf|docx)$/i;

/** Page path reported for a click, or `undefined` when the click is not tracked. */
export const clickPath = (href: string, currentOrigin: string): string | undefined => {
	let url: URL;
	try {
		url = new URL(href, currentOrigin);
	} catch {
		return undefined;
	}

	if (url.protocol === 'mailto:') return '/outbound/email';
	if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;

	const filename = url.pathname.split('/').pop() ?? '';
	if (RESUME_FILE.test(filename)) {
		return `/downloads/${filename.replace(/\./g, '-').toLowerCase()}`;
	}

	const host = url.hostname.replace(/^www\./, '');
	const ownHost = new URL(currentOrigin).hostname.replace(/^www\./, '');
	if (host === ownHost || host === 'danoaky.dev') return undefined;
	return `/outbound/${host}`;
};

/** Report a page view for `path` through the beacon, then restore the real URL. */
export const trackPageView = (path: string): void => {
	const { history, location } = window;
	const restoreUrl = `${location.pathname}${location.search}${location.hash}`;
	const originalReplaceState = History.prototype.replaceState;
	try {
		history.replaceState(history.state, '', path);
	} finally {
		originalReplaceState.call(history, history.state, '', restoreUrl);
	}
};

/** Change the URL without the beacon reporting it as a new page view. */
export const replaceUrlSilently = (url: string): void => {
	History.prototype.replaceState.call(window.history, window.history.state, '', url);
};
