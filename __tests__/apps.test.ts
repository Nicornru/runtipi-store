import { expect, test, describe } from "bun:test";
import { appInfoSchema, dynamicComposeSchemaYaml } from "@runtipi/common/schemas";
import { fromError } from "zod-validation-error";
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";
import { type } from "arktype";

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
