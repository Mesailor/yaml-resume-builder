import * as path from "path";
import { parseCV } from "./parser";
import { renderCV } from "./renderer";

function parseArgs(): { input: string; output: string } {
  const args = process.argv.slice(2);
  let input = "cv.yaml";
  let output = "output/resume.pdf";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--input" && args[i + 1]) input = args[++i];
    else if (args[i] === "--output" && args[i + 1]) output = args[++i];
  }

  return { input, output };
}

const { input, output } = parseArgs();
const inputPath = path.resolve(input);
const outputPath = path.resolve(output);

console.log(`Parsing: ${inputPath}`);
const cv = parseCV(inputPath);
console.log(`Rendering PDF for: ${cv.name}`);
renderCV(cv, outputPath);
