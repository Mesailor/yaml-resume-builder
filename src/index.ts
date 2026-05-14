import * as path from "path";
import { parseCV } from "./parser";
import { renderCV } from "./renderer";
import { parseArgs } from "./args";

const { input, output } = parseArgs();
const inputPath = path.resolve(input);
const outputPath = path.resolve(output);

console.log(`Parsing: ${inputPath}`);
const cv = parseCV(inputPath);
console.log(`Rendering PDF for: ${cv.name}`);
renderCV(cv, outputPath);
