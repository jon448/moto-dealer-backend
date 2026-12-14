const allowedFields = new Set([
  "name",
  "brand",
  "year",
  "price",
  "description",
  "image",
]);

const textField = (value, field, maxLength, { optional = false } = {}) => {
  if (value === undefined && optional) return "";
  if (typeof value !== "string") {
    throw new Error(`${field} harus berupa teks.`);
  }

  const normalized = value.trim();
  if (!normalized && !optional) {
    throw new Error(`${field} wajib diisi.`);
  }
  if (normalized.length > maxLength) {
    throw new Error(`${field} maksimal ${maxLength} karakter.`);
  }
  return normalized;
};

export const validateMotor = (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Body harus berupa object JSON." });
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.has(field),
  );
  if (unknownFields.length > 0) {
    return res.status(400).json({
      error: `Field tidak dikenal: ${unknownFields.join(", ")}.`,
    });
  }

  try {
    const name = textField(body.name, "name", 150);
    const brand = textField(body.brand, "brand", 100);
    const description = textField(body.description, "description", 2000, {
      optional: true,
    });

    if (
      !Number.isInteger(body.year) ||
      body.year < 1885 ||
      body.year > new Date().getFullYear() + 1
    ) {
      throw new Error("year harus berupa tahun yang valid.");
    }
    if (
      typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price <= 0 ||
      body.price > 999999999999.99
    ) {
      throw new Error("price harus berupa angka positif yang valid.");
    }

    let image = body.image ?? null;
    if (image !== null) {
      if (typeof image !== "string" || image.trim().length > 2048) {
        throw new Error(
          "image harus berupa URL atau path maksimal 2048 karakter.",
        );
      }
      image = image.trim() || null;
      if (image !== null) {
        const isRelativePath = image.startsWith("/") && !image.startsWith("//");
        let isHttpUrl = false;
        try {
          const parsed = new URL(image);
          isHttpUrl = parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          isHttpUrl = false;
        }
        if (!isRelativePath && !isHttpUrl) {
          throw new Error(
            "image harus menggunakan URL http(s) atau path relatif.",
          );
        }
      }
    }

    req.validatedMotor = {
      name,
      brand,
      year: body.year,
      price: body.price,
      description,
      image,
    };
    return next();
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const validateMotorId = (req, res, next) => {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res
      .status(400)
      .json({ error: "id harus berupa bilangan bulat positif." });
  }
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) {
    return res.status(400).json({ error: "id tidak valid." });
  }
  req.motorId = id;
  return next();
};
