import * as fs from "fs";
import * as yaml from "js-yaml";
import { CV, CVFile } from "./types";

export function parseCV(filePath: string): CV {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = yaml.load(raw) as CVFile;
  if (!parsed?.cv) {
    throw new Error(
      `Invalid YAML: expected a top-level "cv" key in ${filePath}`,
    );
  }
  return parsed.cv;
}
