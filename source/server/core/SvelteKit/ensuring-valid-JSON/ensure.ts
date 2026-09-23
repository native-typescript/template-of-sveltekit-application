import type {schema_} from "./schema/module.ts";
import {error} from "@sveltejs/kit";
import {ArkErrors} from "arktype";
export function ensure<Data>(
	json: unknown,
	schema: schema_.Schema<Data>,
): Data {
	const resultOfValidating = schema(json) satisfies ArkErrors | Data;
	if (resultOfValidating instanceof ArkErrors) {
		error(400);
	} else {
		return resultOfValidating;
	}
}
