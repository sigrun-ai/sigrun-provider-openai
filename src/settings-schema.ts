/**
 * The provider-openai settings schema (settings rework follow-up): the
 * parser-era keys declared as JSON Schema for core's generated settings
 * form and checked read. Authored as raw JSON Schema, the gateway
 * precedent (TypeBox wraps table shapes in a way the generator cannot
 * read).
 *
 * Every field is `live`: the factory re-reads settings per boot and the
 * readiness/locality checks resolve `baseUrl` per call — nothing here
 * requires a restart. No credentials live in this schema (the OpenAI key
 * is the Providers-page/auth.json `openai` entry, not a settings field).
 */

export const live = { "x-sigrun-apply": "live" } as const;

const onOff = (title: string, description: string) => ({
	type: "boolean",
	default: true,
	title,
	description,
	...live,
}) as const;

/**
 * The `x-sigrun-*` keywords are sigrun's own settings contract: the settings
 * form reads them, and pi-schema's `Annotations` type names none of them.
 * Merging them into that interface widens what every builder accepts, so the
 * schema below reads exactly as its JSON does — no cast, and `Static<...>`
 * keeps describing the settings object.
 */
declare module "@earendil-works/pi-schema" {
	interface Annotations<T = unknown> {
		"x-sigrun-apply"?: "live" | "restart";
		"x-sigrun-summary"?: readonly string[];
		"x-sigrun-key"?: string;
		"x-sigrun-env"?: string;
		"x-sigrun-overridable"?: boolean;
		"x-sigrun-model"?: string;
		"x-sigrun-inherit"?: boolean;
	}
}

export const OPENAI_SETTINGS_JSON_SCHEMA = {
	type: "object",
	properties: {
		baseUrl: {
			type: "string",
			format: "uri",
			minLength: 1,
			default: "https://api.openai.com/v1",
			title: "Base URL",
			description:
				"The API base URL (any OpenAI-compatible server; the Responses API's ChatGPT branch keys on the exact default string, so leave it unchanged unless pointing elsewhere).",
			...live,
		},
		chat: {
			type: "object",
			properties: {
				enabled: onOff("Chat enabled", "Contribute the OpenAI chat provider (model catalog from pi-ai)."),
			},
			default: {},
			...live,
		},
		decisions: {
			type: "object",
			properties: {
				enabled: onOff("Decisions enabled", "Contribute the OpenAI decision provider (/v1/decisions)."),
			},
			default: {},
			...live,
		},
		embeddings: {
			type: "object",
			properties: {
				enabled: onOff("Embeddings enabled", "Contribute the OpenAI embedding provider (/v1/embeddings)."),
				maxBatch: {
					type: "integer",
					minimum: 1,
					default: 2048,
					title: "Max batch",
					description: "Inputs per provider request; core splits larger calls.",
					...live,
				},
			},
			default: {},
			...live,
		},
	},
} as const;
