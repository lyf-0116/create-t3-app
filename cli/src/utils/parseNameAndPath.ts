import crypto from "node:crypto";
import pathModule from "path";

import { removeTrailingSlash } from "./removeTrailingSlash.js";

const MAX_IDENTIFIER_LENGTH = 63;

/**
 * Derives a safe identifier from a (possibly scoped) app name that can be used
 * both as a database name and as part of a Docker container name.
 *
 * Every character outside of `[a-z0-9_]` is normalized to `_`, and a short
 * digest of the full original name is appended so that names which collapse to
 * the same sanitized value (e.g. `@a/app` and `@b/app`) stay distinct. The
 * result is truncated to at most 63 characters, matching the PostgreSQL
 * identifier limit.
 */
export const getDatabaseName = (appName: string): string => {
  const sanitized = appName
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  const suffix = `_${crypto
    .createHash("sha1")
    .update(appName)
    .digest("hex")
    .slice(0, 8)}`;

  return `${sanitized.slice(
    0,
    MAX_IDENTIFIER_LENGTH - suffix.length
  )}${suffix}`;
};

/**
 * Parses the appName and its path from the user input.
 *
 * Returns a tuple of `[appName, path, databaseName]`, where `appName` is the
 * name put in the "package.json" file, `path` is the path to the directory
 * where the app will be created, and `databaseName` is a sanitized identifier
 * shared by the database and its Docker container.
 *
 * If `appName` is ".", the name of the directory will be used instead. Handles the case where the
 * input includes a scoped package name in which case that is being parsed as the name, but not
 * included as the path.
 *
 * For example:
 *
 * - dir/@mono/app => ["@mono/app", "dir/app"]
 * - dir/app => ["app", "dir/app"]
 */
export const parseNameAndPath = (rawInput: string) => {
  const input = removeTrailingSlash(rawInput);

  const paths = input.split("/");

  let appName = paths[paths.length - 1]!;

  // If the user ran `npx create-t3-app .` or similar, the appName should be the current directory
  if (appName === ".") {
    const parsedCwd = pathModule.resolve(process.cwd());
    appName = pathModule.basename(parsedCwd);
  }

  // If the first part is a @, it's a scoped package
  const indexOfDelimiter = paths.findIndex((p) => p.startsWith("@"));
  if (paths.findIndex((p) => p.startsWith("@")) !== -1) {
    appName = paths.slice(indexOfDelimiter).join("/");
  }

  const path = paths.filter((p) => !p.startsWith("@")).join("/");

  return [appName, path, getDatabaseName(appName)] as const;
};
