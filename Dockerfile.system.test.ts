import {testing_} from "./testing/module.ts";
import type {StartedTestContainer} from "testcontainers";
import {describe, test} from "vitest";
describe(`Docker image`, function executeTests(): void {
	test(`The built image is runnable`, async function executeTest(): Promise<void> {
		const container =
			(await testing_.instances_.dockerImageOfApplication_.dockerImage.start()) satisfies StartedTestContainer;
		await container.stop();
		return;
	});
	test(`The server responds to a request`, async function executeTest(): Promise<void> {
		const numberOfPortOfBindOfServer = 5173;
		const container = (await testing_.core_.docker_.runningImage_.run(
			testing_.instances_.dockerImageOfApplication_.dockerImage,
			numberOfPortOfBindOfServer,
		)) satisfies StartedTestContainer;
		try {
			const numberOfMappedPort = container.getMappedPort(
				numberOfPortOfBindOfServer,
			) satisfies number;
			(await fetch(
				`http://${container.getHost()}:${numberOfMappedPort.toString(10)}`,
			)) satisfies Response;
			return;
		} finally {
			await container.stop();
		}
	});
	return;
});
