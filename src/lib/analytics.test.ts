import { describe, expect, it } from 'vitest';

import { clickPath, isResumeSource, sourcePath } from './analytics';

describe('analytics paths', () => {
	it('recognises known resume sources only', () => {
		expect(isResumeSource('resume-pdf')).toBe(true);
		expect(isResumeSource('resume-docx')).toBe(true);
		expect(isResumeSource('other')).toBe(false);
		expect(isResumeSource(null)).toBe(false);
	});

	it('builds source landing paths', () => {
		expect(sourcePath('resume-pdf', '/')).toBe('/from/resume-pdf');
		expect(sourcePath('resume-docx', '/projects')).toBe('/from/resume-docx/projects');
	});

	it('maps resume downloads to page paths', () => {
		expect(clickPath('https://danoaky.dev/resume.pdf', 'https://danoaky.dev')).toBe(
			'/downloads/resume-pdf'
		);
		expect(clickPath('./resume.docx', 'https://danoaky.dev')).toBe('/downloads/resume-docx');
		expect(clickPath('https://danoaky.dev/resume-app.pdf', 'https://danoaky.dev')).toBe(
			'/downloads/resume-app-pdf'
		);
	});

	it('maps outbound clicks and ignores internal links', () => {
		expect(clickPath('https://github.com/danieloakman', 'https://danoaky.dev')).toBe(
			'/outbound/github.com'
		);
		expect(clickPath('https://www.linkedin.com/in/daniel-brown', 'https://danoaky.dev')).toBe(
			'/outbound/linkedin.com'
		);
		expect(clickPath('mailto:doakman94@gmail.com', 'https://danoaky.dev')).toBe('/outbound/email');
		expect(clickPath('https://danoaky.dev/projects', 'https://danoaky.dev')).toBeUndefined();
		expect(clickPath('/projects', 'https://danoaky.dev')).toBeUndefined();
		expect(clickPath('#EXPERIENCE', 'https://danoaky.dev')).toBeUndefined();
	});
});
