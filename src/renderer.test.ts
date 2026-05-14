import { formatDate, socialUrl } from "./renderer";

describe("formatDate", () => {
  it("formats a month-year date", () => {
    expect(formatDate("2020-03")).toBe("Mar 2020");
  });
  it("formats a year-only date", () => {
    expect(formatDate("2018")).toBe("2018");
  });
  it("formats 'present' into 'Present'", () => {
    expect(formatDate("present")).toBe("Present");
  });
});

describe("socialUrl", () => {
  it("returns a LinkedIn profile url for the LinkedIn network", () => {
    expect(socialUrl("LinkedIn", "john-doe")).toBe(
      "https://linkedin.com/in/john-doe",
    );
  });
  it("returns a GitHub profile url for the GitHub network", () => {
    expect(socialUrl("GitHub", "john-doe")).toBe("https://github.com/john-doe");
  });
  it("returns a Telegram profile url for the Telegram network", () => {
    expect(socialUrl("Telegram", "john-doe")).toBe("https://t.me/john-doe");
  });
  it("returns the username when the network is unknown", () => {
    expect(socialUrl("unknown", "username")).toBe("username");
  });
});
