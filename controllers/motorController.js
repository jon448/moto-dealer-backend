export const createMotorController = (motorModel) => ({
  async list(req, res, next) {
    try {
      const motors = await motorModel.findAll();
      return res.status(200).json({ data: motors });
    } catch (error) {
      return next(error);
    }
  },

  async get(req, res, next) {
    try {
      const motor = await motorModel.findById(req.motorId);
      if (!motor) {
        return res.status(404).json({ error: "Motor tidak ditemukan." });
      }
      return res.status(200).json({ data: motor });
    } catch (error) {
      return next(error);
    }
  },

  async create(req, res, next) {
    try {
      const motor = await motorModel.create(req.validatedMotor);
      return res.status(201).json({ data: motor });
    } catch (error) {
      return next(error);
    }
  },

  async update(req, res, next) {
    try {
      const motor = await motorModel.update(
        req.motorId,
        req.validatedMotor,
      );
      if (!motor) {
        return res.status(404).json({ error: "Motor tidak ditemukan." });
      }
      return res.status(200).json({ data: motor });
    } catch (error) {
      return next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const removed = await motorModel.remove(req.motorId);
      if (!removed) {
        return res.status(404).json({ error: "Motor tidak ditemukan." });
      }
      return res.status(200).json({ message: "Motor berhasil dihapus." });
    } catch (error) {
      return next(error);
    }
  },
});
