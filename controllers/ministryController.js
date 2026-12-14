const Ministry = require("../models/Ministry");

// GET /api/ministries?tenantId=002&status=0&search=fin&page=1&limit=20
exports.getAll = async (req, res) => {
  try {
    const { tenantId, status, search } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 50, 1), 200);

    const filter = {};
    if (tenantId) filter.tenantId = tenantId;
    if (status !== undefined && status !== "") filter.status = Number(status);
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.ministry_name = { $regex: escaped, $options: "i" };
    }

    const [ministries, total] = await Promise.all([
      Ministry.find(filter)
        .sort({ ministry_name: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Ministry.countDocuments(filter),
    ]);

    res.json({ ministries, total, page, limit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/ministries/:id
exports.getOne = async (req, res) => {
  try {
    const ministry = await Ministry.findOne({ id: req.params.id });
    if (!ministry) return res.status(404).json({ message: "Ministry not found" });
    res.json(ministry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/ministries
exports.create = async (req, res) => {
  try {
    const { ministry_name, status, tenantId, id } = req.body;
    const ministry = await Ministry.create({ ministry_name, status, tenantId, id });
    res.status(201).json(ministry);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Ministry already exists for this tenant (or id duplicated)" });
    }
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/ministries/:id
exports.update = async (req, res) => {
  try {
    const { ministry_name, status, tenantId } = req.body; // id cannot be changed
    const changes = {};
    if (ministry_name !== undefined) changes.ministry_name = ministry_name;
    if (status !== undefined) changes.status = status;
    if (tenantId !== undefined) changes.tenantId = tenantId;

    const ministry = await Ministry.findOneAndUpdate({ id: req.params.id }, changes, {
      new: true,
      runValidators: true,
    });
    if (!ministry) return res.status(404).json({ message: "Ministry not found" });
    res.json(ministry);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Ministry already exists for this tenant" });
    }
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/ministries/:id
exports.remove = async (req, res) => {
  try {
    const ministry = await Ministry.findOneAndDelete({ id: req.params.id });
    if (!ministry) return res.status(404).json({ message: "Ministry not found" });
    res.json({ message: "Deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
