const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body ?? {};
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    normalizedName.length < 1 ||
    normalizedName.length > 100 ||
    normalizedEmail.length > 254 ||
    !emailPattern.test(normalizedEmail) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    return res.status(400).json({
      error:
        "Nama (1-100 karakter), email valid, dan password (8-128 karakter) wajib diisi.",
    });
  }

  req.validatedRegistration = {
    name: normalizedName,
    email: normalizedEmail,
    password,
  };
  return next();
};
