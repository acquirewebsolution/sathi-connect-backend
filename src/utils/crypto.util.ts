import crypto from "crypto";

export function sha256(data: any, secret: string) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(data) + secret)
    .digest("hex");
}
