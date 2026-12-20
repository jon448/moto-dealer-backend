import { randomBytes, scrypt } from "node:crypto";

const keyLength = 64;

const deriveKey = (password, salt) =>
  new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      keyLength,
      { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 },
      (error, key) => {
        if (error) return reject(error);
        return resolve(key);
      },
    );
  });

export const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("base64url");
  const key = await deriveKey(password, salt);
  return `scrypt$${salt}$${key.toString("base64url")}`;
};
