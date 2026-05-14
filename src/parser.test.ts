import * as fs from "fs";
import { parseCV } from "./parser";

jest.mock("fs");

describe("parseCV", () => {
  it("returns a parsed object from a valid .yaml file", () => {
    const validYamlString = 'cv:\n name: "John Doe"';
    jest.spyOn(fs, "readFileSync").mockReturnValue(validYamlString);
    expect(parseCV("valid-cv.yaml")).toEqual({ name: "John Doe" });
  });
  it("does not catch errors thrown by readFileSync", () => {
    jest.spyOn(fs, "readFileSync").mockImplementation(() => {
      throw new Error();
    });
    expect(() => parseCV("not-exist.yaml")).toThrow();
  });
  it("throws if .yaml file has no 'cv' key at the top level", () => {
    const invalidYamlString = "not-cv:";
    jest.spyOn(fs, "readFileSync").mockReturnValue(invalidYamlString);
    expect(() => parseCV("invalid.yaml")).toThrow(
      'Invalid YAML: expected a top-level "cv" key in invalid.yaml',
    );
  });
});
