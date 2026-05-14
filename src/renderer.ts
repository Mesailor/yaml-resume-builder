import * as fs from "fs";
import * as path from "path";
import PDFDocument from "pdfkit";
import { CV, ExperienceEntry, EducationEntry, SkillEntry } from "./types";

const MARGIN_LEFT = 50;
const MARGIN_RIGHT = 50;
const MARGIN_TOP = 40;
const MARGIN_BOTTOM = 50;
const PAGE_WIDTH = 595.28; // A4
const PAGE_HEIGHT = 841.89; // A4
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

const COLOR_BLACK = "#1a1a1a";
const COLOR_GRAY = "#555555";
const COLOR_LIGHT_GRAY = "#888888";
const COLOR_RULE = "#cccccc";
const COLOR_LINK = "#1a56db";

export function formatDate(dateStr: string): string {
  if (!dateStr || dateStr.toLowerCase() === "present") return "Present";
  const [year, month] = dateStr.split("-");
  if (!month) return year;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[parseInt(month, 10) - 1]} ${year}`;
}

export function socialUrl(network: string, username: string): string {
  switch (network.toLowerCase()) {
    case "linkedin":
      return `https://linkedin.com/in/${username}`;
    case "github":
      return `https://github.com/${username}`;
    case "telegram":
      return `https://t.me/${username}`;
    default:
      return username;
  }
}

function needsNewPage(
  doc: PDFKit.PDFDocument,
  requiredHeight: number,
): boolean {
  return doc.y + requiredHeight > PAGE_HEIGHT - MARGIN_BOTTOM;
}

function rule(doc: PDFKit.PDFDocument, y?: number): void {
  const lineY = y ?? doc.y;
  doc
    .moveTo(MARGIN_LEFT, lineY)
    .lineTo(PAGE_WIDTH - MARGIN_RIGHT, lineY)
    .lineWidth(0.5)
    .strokeColor(COLOR_RULE)
    .stroke();
}

function drawHeader(doc: PDFKit.PDFDocument, cv: CV): void {
  // Name
  doc
    .font("Helvetica-Bold")
    .fontSize(24)
    .fillColor(COLOR_BLACK)
    .text(cv.name, MARGIN_LEFT, MARGIN_TOP, {
      align: "center",
      width: CONTENT_WIDTH,
    });

  // Headline
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(COLOR_GRAY)
    .text(cv.headline, MARGIN_LEFT, doc.y + 4, {
      align: "center",
      width: CONTENT_WIDTH,
    });

  // Contact row
  const contact = [cv.location, cv.email, cv.phone].join("  ·  ");
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLOR_LIGHT_GRAY)
    .text(contact, MARGIN_LEFT, doc.y + 6, {
      align: "center",
      width: CONTENT_WIDTH,
    });

  // Social row — manually center, then add link annotations separately
  doc.font("Helvetica").fontSize(9);
  const separator = "  ·  ";
  const parts = cv.social_networks.map((s) => ({
    text: `${s.network}: ${s.username}`,
    url: socialUrl(s.network, s.username),
  }));
  const sepWidth = doc.widthOfString(separator);
  const totalWidth =
    parts.reduce((sum, p) => sum + doc.widthOfString(p.text), 0) +
    sepWidth * (parts.length - 1);

  const socialY = doc.y + 5;
  let x = MARGIN_LEFT + (CONTENT_WIDTH - totalWidth) / 2;
  const lineH = doc.currentLineHeight();

  parts.forEach((p, i) => {
    const w = doc.widthOfString(p.text);
    doc.fillColor(COLOR_LINK).text(p.text, x, socialY, { lineBreak: false });
    // Add clickable annotation manually — avoids pdfkit NaN bug with link option
    doc.link(x, socialY, w, lineH, p.url);
    x += w;

    if (i < parts.length - 1) {
      doc
        .fillColor(COLOR_LIGHT_GRAY)
        .text(separator, x, socialY, { lineBreak: false });
      x += sepWidth;
    }
  });

  // Advance past the social row
  doc.y = socialY + lineH + 6;
  rule(doc);
  doc.y += 8;
}

function drawSectionTitle(doc: PDFKit.PDFDocument, title: string): void {
  if (needsNewPage(doc, 30)) doc.addPage();
  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(COLOR_BLACK)
    .text(title.toUpperCase(), MARGIN_LEFT, doc.y, { width: CONTENT_WIDTH });
  rule(doc, doc.y + 2);
  doc.y += 8;
}

function drawSummary(doc: PDFKit.PDFDocument, items: string[]): void {
  drawSectionTitle(doc, "Summary");
  doc
    .font("Helvetica")
    .fontSize(9.5)
    .fillColor(COLOR_BLACK)
    .text(items.join(" "), MARGIN_LEFT, doc.y, {
      width: CONTENT_WIDTH,
      align: "justify",
    });
  doc.y += 12;
}

function drawExperience(
  doc: PDFKit.PDFDocument,
  entries: ExperienceEntry[],
): void {
  drawSectionTitle(doc, "Experience");

  entries.forEach((entry, idx) => {
    if (needsNewPage(doc, 60)) doc.addPage();

    doc.font("Helvetica").fontSize(9);
    const dateRange = `${formatDate(entry.start_date)} – ${formatDate(entry.end_date)}`;
    const dateWidth = doc.widthOfString(dateRange);
    const locWidth = doc.widthOfString(entry.location);
    const lineH = doc.currentLineHeight();

    // Row 1: Company (left) + Date range (right)
    const row1Y = doc.y;
    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor(COLOR_BLACK)
      .text(entry.company, MARGIN_LEFT, row1Y, {
        width: CONTENT_WIDTH - dateWidth - 4,
        lineBreak: false,
      });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLOR_LIGHT_GRAY)
      .text(dateRange, PAGE_WIDTH - MARGIN_RIGHT - dateWidth, row1Y, {
        lineBreak: false,
      });

    // Row 2: Position (left) + Location (right)
    const row2Y = row1Y + lineH + 2;
    doc
      .font("Helvetica-Oblique")
      .fontSize(9)
      .fillColor(COLOR_GRAY)
      .text(entry.position, MARGIN_LEFT, row2Y, {
        width: CONTENT_WIDTH - locWidth - 4,
        lineBreak: false,
      });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLOR_LIGHT_GRAY)
      .text(entry.location, PAGE_WIDTH - MARGIN_RIGHT - locWidth, row2Y, {
        lineBreak: false,
      });

    doc.y = row2Y + lineH + 4;

    // Highlights
    entry.highlights.forEach((h) => {
      if (needsNewPage(doc, 20)) doc.addPage();
      const bulletX = MARGIN_LEFT + 10;
      const textX = bulletX + 9;
      const bulletY = doc.y;

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(COLOR_GRAY)
        .text("•", bulletX, bulletY, { lineBreak: false });

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(COLOR_BLACK)
        .text(h, textX, bulletY, {
          width: CONTENT_WIDTH - (textX - MARGIN_LEFT),
          align: "justify",
        });
    });

    if (idx < entries.length - 1) doc.y += 7;
  });

  doc.y += 10;
}

function drawEducation(
  doc: PDFKit.PDFDocument,
  entries: EducationEntry[],
): void {
  drawSectionTitle(doc, "Education");

  entries.forEach((entry, idx) => {
    if (needsNewPage(doc, 40)) doc.addPage();

    doc.font("Helvetica").fontSize(9);
    const dateRange = `${formatDate(entry.start_date)} – ${formatDate(entry.end_date)}`;
    const dateWidth = doc.widthOfString(dateRange);
    const lineH = doc.currentLineHeight();

    const row1Y = doc.y;
    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor(COLOR_BLACK)
      .text(entry.institution, MARGIN_LEFT, row1Y, {
        width: CONTENT_WIDTH - dateWidth - 4,
        lineBreak: false,
      });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLOR_LIGHT_GRAY)
      .text(dateRange, PAGE_WIDTH - MARGIN_RIGHT - dateWidth, row1Y, {
        lineBreak: false,
      });

    const row2Y = row1Y + lineH + 2;
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLOR_GRAY)
      .text(`${entry.degree} — ${entry.area}`, MARGIN_LEFT, row2Y, {
        width: CONTENT_WIDTH,
      });

    if (idx < entries.length - 1) doc.y += 6;
  });

  doc.y += 10;
}

function drawSkills(doc: PDFKit.PDFDocument, entries: SkillEntry[]): void {
  drawSectionTitle(doc, "Skills");

  entries.forEach((entry) => {
    if (needsNewPage(doc, 16)) doc.addPage();
    const labelText = `${entry.label}: `;
    const labelWidth = doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .widthOfString(labelText);

    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor(COLOR_BLACK)
      .text(labelText, MARGIN_LEFT, doc.y, {
        lineBreak: false,
        continued: true,
      });
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor(COLOR_GRAY)
      .text(entry.details, { width: CONTENT_WIDTH - labelWidth });
  });
}

export function renderCV(cv: CV, outputPath: string): void {
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const doc = new PDFDocument({
    size: "A4",
    margins: {
      top: MARGIN_TOP,
      left: MARGIN_LEFT,
      right: MARGIN_RIGHT,
      bottom: MARGIN_BOTTOM,
    },
    info: { Title: `${cv.name} — Resume`, Author: cv.name },
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  drawHeader(doc, cv);
  drawSummary(doc, cv.sections.summary);
  drawExperience(doc, cv.sections.experience);
  drawEducation(doc, cv.sections.education);
  drawSkills(doc, cv.sections.skills);

  doc.end();

  stream.on("finish", () => {
    console.log(`PDF written to: ${path.resolve(outputPath)}`);
  });
}
