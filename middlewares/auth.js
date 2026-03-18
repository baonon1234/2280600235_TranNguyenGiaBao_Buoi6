const { verifyAccessToken } = require("../utils/jwt");
const userModel = require("../schemas/users");

function getBearerToken(req) {
  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || typeof header !== "string") return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

module.exports = async function authRequired(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) {
      return res.status(404).send({ message: "ban chua dang nhap" });
    }

    const payload = verifyAccessToken(token);
    const userId = payload.sub || payload.id;
    if (!userId) {
      return res.status(404).send({ message: "token khong hop le" });
    }

    const user = await userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      return res.status(404).send({ message: "nguoi dung khong ton tai" });
    }

    req.user = user;
    req.jwtPayload = payload;
    next();
  } catch (err) {
    return res.status(404).send({ message: "token khong hop le" });
  }
};

