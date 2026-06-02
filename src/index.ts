import * as path from "path";
import { parseCV } from "./parser";
import { renderCV } from "./renderer";
import { parseArgs } from "./args";

const { input, output: outputArg } = parseArgs();
const inputPath = path.resolve(input);

console.log(`Parsing: ${inputPath}`);
const cv = parseCV(inputPath);

const role = cv.headline.split("|")[0].trim();
const outputPath = path.resolve(outputArg ?? `output/${cv.name} ${role}.pdf`);
console.log(`Rendering PDF for: ${cv.name}`);
renderCV(cv, outputPath);
