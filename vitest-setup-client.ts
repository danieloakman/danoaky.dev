import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// required for svelte5 + jsdom as jsdom does not support matchMedia
Object.defineProperty(window, 'matchMedia', {
	writable: true,
	enumerable: true,
	value: vi.fn().mockImplementation((query) => ({
		matches: false,
		media: query,
		onchange: null,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn()
	}))
});

// jsdom does not implement Web Animations API used by Svelte transitions
Element.prototype.animate ??= function animate() {
	return {
		finished: Promise.resolve(),
		cancel: vi.fn(),
		finish: vi.fn(),
		pause: vi.fn(),
		play: vi.fn(),
		reverse: vi.fn(),
		updatePlaybackRate: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn()
	} as unknown as Animation;
};

// jsdom does not expose localStorage for opaque origins; provide an in-memory stub
let hasLocalStorage: boolean;
try {
	hasLocalStorage = typeof window.localStorage !== 'undefined';
} catch {
	hasLocalStorage = false;
}
if (!hasLocalStorage) {
	const store = new Map<string, string>();
	const storage: Storage = {
		get length() {
			return store.size;
		},
		clear: () => store.clear(),
		getItem: (key) => store.get(key) ?? null,
		key: (index) => [...store.keys()][index] ?? null,
		removeItem: (key) => {
			store.delete(key);
		},
		setItem: (key, value) => {
			store.set(key, String(value));
		}
	};
	Object.defineProperty(window, 'localStorage', {
		configurable: true,
		enumerable: true,
		value: storage
	});
}

// add more mocks here if you need them
