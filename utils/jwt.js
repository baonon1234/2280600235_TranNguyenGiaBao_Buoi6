const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const PRIVATE_KEY_PATH =
  process.env.JWT_PRIVATE_KEY_PATH ||
  path.join(__dirname, "..", "keys", "private.pem");
const PUBLIC_KEY_PATH =
  process.env.JWT_PUBLIC_KEY_PATH ||
  path.join(__dirname, "..", "keys", "public.pem");

function readKey(p) {
  return fs.readFileSync(p, "utf8");
}

function signAccessToken(payload, options = {}) {
  const privateKey = readKey(PRIVATE_KEY_PATH);
  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn: options.expiresIn || "1h",
    issuer: options.issuer || "nnptud-c4",
  });
}

function verifyAccessToken(token, options = {}) {
  const publicKey = readKey(PUBLIC_KEY_PATH);
  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    issuer: options.issuer || "nnptud-c4",
  });
}

module.exports = {
  PRIVATE_KEY_PATH,
  PUBLIC_KEY_PATH,
  signAccessToken,
  verifyAccessToken,
};

