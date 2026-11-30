import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import QRCode from "qrcode";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { certificateUrl, formatIssuedOn, type PublicCertificate } from "../certificates";

const asset = (file: string) => readFile(path.join(process.cwd(), "assets/certificates", file));

async function prepare(cert: PublicCertificate) {
  const [template, fontBytes, background, qr] = await Promise.all([
    asset("volunteer.pdf"), asset("Montserrat-Bold.ttf"), asset("background.png"),
    QRCode.toBuffer(certificateUrl(cert.code), { width: 400, margin: 4, errorCorrectionLevel: "M" }),
  ]);
  const pdf = await PDFDocument.load(template);
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  let nameSize = 38;
  while (font.widthOfTextAtSize(cert.recipient_name, nameSize) > 842 * 0.78 && nameSize > 10) nameSize -= 0.5;
  const details = [
    { text: cert.recipient_name, size: nameSize, x: (842 - font.widthOfTextAtSize(cert.recipient_name, nameSize)) / 2, y: 631.5 * 0.535 },
    { text: formatIssuedOn(cert.issued_on), size: 12, x: 114, y: 142 },
    { text: cert.code, size: 12, x: 114, y: 103 },
  ];
  for (const detail of details.slice(1)) {
    while (font.widthOfTextAtSize(detail.text, detail.size) > 143 && detail.size > 6) detail.size -= 0.25;
  }
  return { pdf, font, fontBytes, background, qr, details };
}

export async function renderVolunteerPdf(cert: PublicCertificate) {
  const { pdf, font, qr, details } = await prepare(cert);
  const page = pdf.getPage(0);
  for (const detail of details) page.drawText(detail.text, { ...detail, font, color: rgb(0, 0, 0) });
  page.drawRectangle({ x: 312, y: 99, width: 86, height: 82, color: rgb(1, 1, 1) });
  page.drawImage(await pdf.embedPng(qr), { x: 312, y: 99, width: 86, height: 82 });
  pdf.setTitle(`Volyontyorlik sertifikati — ${cert.recipient_name} (${cert.code})`);
  pdf.setAuthor("YoshlarWiki");
  return pdf.save();
}

export async function renderVolunteerImage(cert: PublicCertificate): Promise<Buffer> {
  const { fontBytes, background, qr, details } = await prepare(cert);
  const response = new ImageResponse(
    <div style={{ width: 1684, height: 1263, display: "flex", background: "white" }}>
      <div style={{ width: 842, height: 631.5, display: "flex", position: "relative", transform: "scale(2)", transformOrigin: "top left", fontFamily: "Montserrat" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${background.toString("base64")}`} alt="" width={842} height={631.5} />
        {details.map((detail, index) => <div key={index} style={{ position: "absolute", left: detail.x, top: 631.5 - detail.y - detail.size, fontSize: detail.size, fontWeight: 700, lineHeight: 1, color: "black", whiteSpace: "nowrap" }}>{detail.text}</div>)}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${qr.toString("base64")}`} alt="QR" width={86} height={82} style={{ position: "absolute", left: 312, top: 450.5, background: "white" }} />
      </div>
    </div>,
    { width: 1684, height: 1263, fonts: [{ name: "Montserrat", data: fontBytes, weight: 700, style: "normal" }] },
  );
  return sharp(Buffer.from(await response.arrayBuffer())).jpeg({ quality: 95 }).toBuffer();
}
