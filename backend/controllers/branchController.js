const { Branch, Doctor, User } = require("../model");
const {
  validateBranch,
  validateBranchUpdate,
} = require("../validation/branchValidation");
const { Op } = require("sequelize");

exports.createBranch = async (req, res) => {
  const { error } = validateBranch(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const branch = await Branch.create(req.body);
    res.status(201).send(branch);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getBranch = async (req, res) => {
  try {
    const branches = await Branch.findAll({
      include: [
        {
          model: Doctor,
          as: "doctors",
          include: [{ model: User, as: "user", attributes: { exclude: ["passwordHash"] } }],
        },
      ],
    });
    res.status(200).send(branches);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getBranchById = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id, {
      include: [
        {
          model: Doctor,
          as: "doctors",
          include: [{ model: User, as: "user", attributes: { exclude: ["passwordHash"] } }],
        },
      ],
    });
    if (!branch) return res.status(404).send("Branch not found");
    res.status(200).send(branch);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.updateBranch = async (req, res) => {
  const { error } = validateBranchUpdate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) return res.status(404).send("Branch not found");

    await branch.update(req.body);
    res.status(200).send(branch);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.deleteBranch = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) return res.status(404).send("Branch not found");

    const branchData = branch.toJSON();

    await branch.destroy();
    res.status(200).send(branchData);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.searchBranch = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).send("Search query is required");
    }

    const branches = await Branch.findAll({
      where: {
        [Op.or]: [
          { code: { [Op.iLike]: `%${query}%` } },
          { nameUz: { [Op.iLike]: `%${query}%` } },
          { nameRu: { [Op.iLike]: `%${query}%` } },
          { nameEn: { [Op.iLike]: `%${query}%` } },
        ],
      },
    });

    res.status(200).send(branches);
  } catch (error) {
    res.status(500).send(error.message);
  }
};
