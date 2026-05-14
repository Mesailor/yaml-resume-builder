import { parseArgs } from "./args";

const originalArgv = process.argv;

afterEach(() => {
  process.argv = originalArgv;
});

describe("parseArgs", () => {
  it("returns correct input and output from args", () => {
    process.argv = [
      "node",
      "index.ts",
      "--input",
      "my.yaml",
      "--output",
      "output.pdf",
    ];
    expect(parseArgs()).toEqual({ input: "my.yaml", output: "output.pdf" });
  });
  it("returns default values if args are skipped", () => {
    process.argv = ["node", "index.ts"];
    expect(parseArgs()).toEqual({
      input: "cv.yaml",
      output: "output/resume.pdf",
    });
  });
  it("returns default input if input arg is skipped", () => {
    process.argv = ["node", "index.ts", "--output", "output.pdf"];
    expect(parseArgs()).toEqual({
      input: "cv.yaml",
      output: "output.pdf",
    });
  });
  it("returns default output if output arg is skipped", () => {
    process.argv = ["node", "index.ts", "--input", "my.yaml"];
    expect(parseArgs()).toEqual({
      input: "my.yaml",
      output: "output/resume.pdf",
    });
  });
});
