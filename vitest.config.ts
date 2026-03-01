import {defineConfig} from "vitest/config";
export default defineConfig({
	test: {
		coverage: {
			exclude: [`**/*.test.*`, `node_modules/**/*`, `testing/**/*`],
			include: [`source/**/*`],
			provider: `v8`,
			reporter: [`text`],
		},
		environment: `node`,
		globalSetup: [`./testing/entrypoint.ts`],
		hookTimeout: 600000,
		projects: [
			{
				test: {
					fileParallelism: false,
					include: [`**/*.integration.test.ts`],
					name: `integration`,
				},
			},
			{
				test: {
					fileParallelism: false,
					include: [`**/*.system.test.ts`],
					name: `system`,
				},
			},
			{
				test: {
					fileParallelism: true,
					include: [`**/*.unit.test.ts`],
					name: `unit`,
				},
			},
		],
		testTimeout: 600000,
	},
});
