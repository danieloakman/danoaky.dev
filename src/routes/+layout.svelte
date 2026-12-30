<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';

	import { dev } from '$app/environment';
	import * as publicEnv from '$env/static/public';
	import {
		clickPath,
		isResumeSource,
		replaceUrlSilently,
		sourcePath,
		trackPageView
	} from '$lib/analytics';
	import HoverRadialGradient from '$lib/components/HoverRadialGradient.svelte';

	let { children } = $props();

	// Namespace import: a missing PUBLIC_CF_BEACON_TOKEN is undefined instead of a build error.
	const beaconToken = (publicEnv as Record<string, string | undefined>).PUBLIC_CF_BEACON_TOKEN;
	const analyticsEnabled = !dev && Boolean(beaconToken);

	onMount(() => {
		if (!analyticsEnabled) return;

		// Cloudflare Web Analytics cannot store query params, so record the resume
		// source as a page path, then strip the param to keep the URL clean.
		const url = new URL(window.location.href);
		const source = url.searchParams.get('source');
		if (isResumeSource(source)) {
			trackPageView(sourcePath(source, url.pathname));
			url.searchParams.delete('source');
			replaceUrlSilently(`${url.pathname}${url.search}${url.hash}`);
		}

		// Record resume downloads and outbound link clicks as page paths.
		const onClick = (event: MouseEvent) => {
			if (!(event.target instanceof Element)) return;
			const anchor = event.target.closest('a[href]');
			if (!(anchor instanceof HTMLAnchorElement)) return;
			const path = clickPath(anchor.href, window.location.origin);
			if (path) trackPageView(path);
		};
		document.addEventListener('click', onClick, true);
		return () => document.removeEventListener('click', onClick, true);
	});
</script>

<HoverRadialGradient />
{@render children()}

<svelte:head>
	<title>Daniel Brown</title>
	<meta name="description" content="Daniel Brown's portfolio website." />
	{#if analyticsEnabled}
		<script
			defer
			src="https://static.cloudflareinsights.com/beacon.min.js"
			data-cf-beacon={JSON.stringify({ token: beaconToken })}
		></script>
	{/if}
</svelte:head>
