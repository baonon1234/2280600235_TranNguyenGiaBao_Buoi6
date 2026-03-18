const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const keysDir = path.join(__dirname, "..", "keys");
const privatePath = path.join(keysDir, "private.pem");
const publicPath = path.join(keysDir, "public.pem");

if (!fs.existsSync(keysDir)) fs.mkdirSync(keysDir, { recursive: true });

if (fs.existsSync(privatePath) || fs.existsSync(publicPath)) {
  console.log("Keys already exist:", { privatePath, publicPath });
  process.exit(0);
}

const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

fs.writeFileSync(privatePath, privateKey, "utf8");
fs.writeFileSync(publicPath, publicKey, "utf8");

console.log("Generated keys:", { privatePath, publicPath });

