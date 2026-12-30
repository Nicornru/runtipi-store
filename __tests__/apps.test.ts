import { expect, test, describe } from "bun:test";
import { appInfoSchema } from "@runtipi/common/schemas";
import { fromError } from "zod-validation-error";
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";
import { type } from "arktype";

// Server-side YAML dynamic compose schema (Runtipi v4.13.0,
// packages/common/src/schemas/compose-yaml.ts in runtipi/runtipi).
// The published @runtipi/common@1.1.3 still ships the older shape
// (x-runtipi.overrides required, no schema_version), so validate
// against the schema the server actually enforces at install time.
const xRuntipiService = type({
  is_main: "boolean?",
  internal_port: "number|string?",
  add_to_main_network: "boolean?",
});

const serviceObject = type({
  image: "string",
  networks: type({
    "[string]": "unknown",
  })
    .or("string[]")
    .optional(),
  ports: "unknown[]?",
  labels: type({
    "[string]": "string|number|boolean",
  })
    .or("string[]")
    .optional(),
  "x-runtipi": xRuntipiService.optional(),
  "[string]": "unknown",
});

const dynamicComposeSchemaYaml = type({
  services: type({ "[string]": serviceObject }),
  networks: type({ "[string]": "unknown" }).optional(),
  "x-runtipi": type({
    schema_version: "1|2",
    migrations: type("never").configure({ message: "Define app migrations in migrations/*.yml files" }).optional(),
    overrides: type({
      architecture: '"arm64"|"amd64"',
      services: type({ "[string]": serviceObject.partial().and({ image: "string" }) }),
    })
      .array()
      .optional(),
  }).optional(),
  "[string]": "unknown",
});

const getApps = async () => {
  const appsDir = path.join(process.cwd(), "apps");
  return (await fs.promises.readdir(appsDir)).filter((app) => {
    return fs.statSync(path.join(appsDir, app)).isDirectory();
  });
};

const getFile = async (app: string, file: string) => {
  try {
    return await fs.promises.readFile(path.join(process.cwd(), "apps", app, file), "utf-8");
  } catch {
    return null;
  }
};

describe("each app should have the required files", async () => {
  const apps = await getApps();

  for (const app of apps) {
    const files = ["config.json", "docker-compose.yml", "metadata/logo.jpg", "metadata/description.md"];

    for (const file of files) {
      test(`app ${app} should have ${file}`, async () => {
        expect(await getFile(app, file)).not.toBeNull();
      });
    }
  }
});

describe("each app should have a valid config.json", async () => {
  const apps = await getApps();

  for (const app of apps) {
    test(`app ${app} should have a valid config.json`, async () => {
      const parsed = appInfoSchema.omit("urn")(JSON.parse((await getFile(app, "config.json")) || "{}"));

      if (parsed instanceof type.errors) {
        console.error(`Error parsing config.json for app ${app}:`, fromError(parsed).toString());
      }

      expect(parsed instanceof type.errors).toBe(false);
    });
  }
});

describe("each app should have a valid docker-compose.yml", async () => {
  const apps = await getApps();

  for (const app of apps) {
    test(`app ${app} should have a valid docker-compose.yml`, async () => {
      const parsed = dynamicComposeSchemaYaml(yaml.load((await getFile(app, "docker-compose.yml")) || ""));

      if (parsed instanceof type.errors) {
        console.error(`Error parsing docker-compose.yml for app ${app}:`, (parsed as any).summary ?? fromError(parsed).toString());
      }

      expect(parsed instanceof type.errors).toBe(false);
    });
  }
});
