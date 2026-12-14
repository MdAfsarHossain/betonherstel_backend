// What a file really is, from its first bytes (the browser's Content-Type can be
// wrong or forged). Only JPEG, PNG, WebP and PDF are accepted anywhere in the CRM.
export const detectFileType = (buffer: Buffer): { mime: string } | null => {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg" };
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mime: "image/png" };
  }
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("latin1") === "%PDF-") {
    return { mime: "application/pdf" };
  }
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString("latin1") === "RIFF" && buffer.subarray(8, 12).toString("latin1") === "WEBP") {
    return { mime: "image/webp" };
  }
  return null;
};

// Video, only for places that ask for it (the project chat). MP4, MOV and 3GP share the "ftyp" box;
// the brand tells them apart from the HEIC/AVIF images and M4A audio that use the same box.
const MP4_BRANDS = ["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "M4VH", "M4VP", "mmp4", "dash", "MSNV"];
const GP3_BRANDS = ["3gp4", "3gp5", "3gp6", "3gp7", "3g2a", "3g2b"];

export const detectVideoType = (buffer: Buffer): { mime: string } | null => {
  if (buffer.length >= 12 && buffer.subarray(4, 8).toString("latin1") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("latin1");
    if (brand === "qt  ") return { mime: "video/quicktime" };
    if (MP4_BRANDS.includes(brand)) return { mime: "video/mp4" };
    if (GP3_BRANDS.includes(brand)) return { mime: "video/3gpp" };
  }
  if (buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return { mime: "video/webm" };
  }
  return null;
};
