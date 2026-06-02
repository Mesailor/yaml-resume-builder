export function parseArgs(): { input: string; output: string | null } {
  const args = process.argv.slice(2);
  let input = "cv.yaml";
  let output: string | null = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--input" && args[i + 1]) input = args[++i];
    else if (args[i] === "--output" && args[i + 1]) output = args[++i];
  }

  return { input, output };
}
