export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan." });
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Body JSON tidak valid." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Ukuran body melebihi batas 10 KB." });
  }
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ error: "Data motor tersebut sudah ada." });
  }

  console.error("API request failed:", error.message);
  return res.status(500).json({ error: "Terjadi kesalahan pada server." });
};
