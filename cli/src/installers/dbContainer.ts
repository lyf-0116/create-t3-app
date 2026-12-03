import fs from "fs";
import path from "path";

import { PKG_ROOT } from "~/consts.js";
import { type Installer } from "~/installers/index.js";

export const dbContainerInstaller: Installer = ({
  projectDir,
  databaseProvider,
  databaseName,
}) => {
  const scriptSrc = path.join(
    PKG_ROOT,
    `template/extras/start-database/${databaseProvider}.sh`
  );
  const scriptText = fs.readFileSync(scriptSrc, "utf-8");
  const scriptDest = path.join(projectDir, "start-database.sh");

  // The same sanitized identifier is used for the DATABASE_URL, so the
  // container and the database it hosts always refer to the same project.
  fs.writeFileSync(
    scriptDest,
    scriptText.replaceAll("__DB_NAME__", databaseName)
  );
  fs.chmodSync(scriptDest, "755");
};
