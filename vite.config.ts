import {sveltekit} from "@sveltejs/kit/vite";
import {vitePreprocess} from "@sveltejs/vite-plugin-svelte";
import type {ConfigEnv, Plugin, UserConfig} from "vite";
import type {ViteUserConfig} from "vitest/config";
const vitePreprocessor = vitePreprocess({});
export default async function determineConfig(
	env: ConfigEnv,
): Promise<UserConfig> {
	const {building_} = await import(`./building/module.ts`);
	const svelteKitPlugins = (await sveltekit({
		compilerOptions: {runes: true},
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
		...(building_.instances_.environment_.environment.adapter === null ?
			{}
		:	{adapter: building_.instances_.environment_.environment.adapter}),
		csrf: {trustedOrigins: []},
		env: {dir: `.`},
		// eslint-disable-next-line @typescript-eslint/no-deprecated
		files: {
			// eslint-disable-next-line @typescript-eslint/no-deprecated
			appTemplate: `./source/client/HTML-templates/success/success-HTML-template.html`,
			// eslint-disable-next-line @typescript-eslint/no-deprecated
			assets: `./source/static-assets`,
			// eslint-disable-next-line @typescript-eslint/no-deprecated
			errorTemplate: `./source/client/HTML-templates/error/error-HTML-template.html`,
			hooks: {
				// eslint-disable-next-line @typescript-eslint/no-deprecated
				client: `./source/client/hooks.ts`,
				// eslint-disable-next-line @typescript-eslint/no-deprecated
				server: `./source/server/hooks.ts`,
			},
			// eslint-disable-next-line @typescript-eslint/no-deprecated
			routes: `./source/routes`,
			// eslint-disable-next-line @typescript-eslint/no-deprecated
			serviceWorker: `./source/service-worker/entrypoint.ts`,
			// eslint-disable-next-line @typescript-eslint/no-deprecated
			src: `./source`,
		},
		paths: {
			assets: ``,
			base:
				(
					building_.instances_.environment_.environment.configurationOfHosting
						.basePath === null
				) ?
					``
				:	building_.instances_.environment_.environment.configurationOfHosting
						.basePath,
			relative: false,
		},
		prebundleSvelteLibraries: false,
		preprocess: [vitePreprocessor],
	})) satisfies readonly Plugin<unknown>[];
	const plugins = [...svelteKitPlugins] satisfies readonly Plugin<unknown>[];
	switch (env.mode) {
		case `development`: {
			const {development_} = await import(`./development/module.ts`);
			return {
				build: {rolldownOptions: {external: [], treeshake: false}},
				define: {__SHOULD_PRERENDER__: false},
				experimental: {},
				optimizeDeps: {},
				plugins: plugins,
				server: {
					allowedHosts: [],
					host: development_.instances_.environment_.environment
						.configurationOfServer.bind.address,
					...((
						development_.instances_.environment_.environment
							.configurationOfServer.bind.port.tls === null
					) ?
						{}
					:	{
							https: {
								ca: development_.instances_.environment_.environment
									.configurationOfServer.bind.port.tls.intermediateCa
									.certificate,
								cert: development_.instances_.environment_.environment
									.configurationOfServer.bind.port.tls.server.certificate,
								key: development_.instances_.environment_.environment
									.configurationOfServer.bind.port.tls.server.privateKey,
							},
						}),
					fs: {allow: []},
					port: development_.instances_.environment_.environment
						.configurationOfServer.bind.port.number,
				},
				ssr: {external: true},
			} as const satisfies UserConfig;
		}
		case `production`: {
			return {
				build: {
					minify: false,
					rolldownOptions: {
						experimental: {chunkOptimization: false},
						external: [],
						treeshake: true,
					},
				},
				define: {
					__SHOULD_PRERENDER__: ({none: `\`auto\``} as const)[
						building_.instances_.environment_.environment.typeOfAdapter
					],
				},
				experimental: {},
				plugins: plugins,
				ssr: {external: true},
			} as const satisfies UserConfig;
		}
		case `test`: {
			return {
				define: {__SHOULD_PRERENDER__: false},
				plugins: plugins,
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
			} as const satisfies ViteUserConfig;
		}
		default: {
			const error: Error = new Error(`Unknown Vite mode: ${env.mode}`);
			throw error;
		}
	}
}
