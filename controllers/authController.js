import { hashPassword } from "../utils/password.js";

export const createAuthController = (users) => ({
  async register(req, res, next) {
    try {
      const { name, email, password } = req.validatedRegistration;
      const passwordHash = await hashPassword(password);
      const user = await users.create({ name, email, passwordHash });
      return res.status(201).json({ data: user });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ error: "Email sudah terdaftar." });
      }
      return next(error);
    }
  },
});
