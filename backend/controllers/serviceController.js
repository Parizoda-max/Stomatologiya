const { Op } = require("sequelize");
const { Service, Branch } = require("../model");
const {
  validateService,
  validateServiceUpdate,
} = require("../validation/serviceValidation");

exports.createService = async (req, res) => {
  const { error } = validateService(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const branches = await Branch.findAll({
      where: { id: req.body.branchIds },
    });
    if (branches.length !== req.body.branchIds.length) {
      return res.status(400).send("One or more branch IDs are invalid");
    }

    const createdService = await Service.sequelize.transaction(
      async (transaction) => {
        const service = await Service.create(
          {
            category: req.body.category,
            price: req.body.price,
            durationMin: req.body.durationMin,
            titleUz: req.body.titleUz,
            titleRu: req.body.titleRu,
            titleEn: req.body.titleEn,
            descUz: req.body.descUz,
            descRu: req.body.descRu,
            descEn: req.body.descEn,
            warrantyUz: req.body.warrantyUz,
            warrantyRu: req.body.warrantyRu,
            warrantyEn: req.body.warrantyEn,
            protocol: req.body.protocol,
          },
          { transaction },
        );
        await service.setBranches(branches, { transaction });

        return Service.findByPk(service.id, {
          include: [{ model: Branch, as: "branches" }],
          transaction,
        });
      },
    );
    res.status(201).send(createdService);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      include: [{ model: Branch, as: "branches" }],
    });
    res.status(200).send(services);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id, {
      include: [{ model: Branch, as: "branches" }],
    });
    if (!service) return res.status(404).send("Service not found");
    res.status(200).send(service);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.updateService = async (req, res) => {
  const { error } = validateServiceUpdate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).send("Service not found");

    let branches;
    if (req.body.branchIds) {
      branches = await Branch.findAll({
        where: { id: req.body.branchIds },
      });
      if (branches.length !== req.body.branchIds.length) {
        return res.status(400).send("One or more branch IDs are invalid");
      }
    }

    await service.update({
      category: req.body.category,
      price: req.body.price,
      durationMin: req.body.durationMin,
      titleUz: req.body.titleUz,
      titleRu: req.body.titleRu,
      titleEn: req.body.titleEn,
      descUz: req.body.descUz,
      descRu: req.body.descRu,
      descEn: req.body.descEn,
      warrantyUz: req.body.warrantyUz,
      warrantyRu: req.body.warrantyRu,
      warrantyEn: req.body.warrantyEn,
      protocol: req.body.protocol,
    });

    if (req.body.branchIds) {
      await service.setBranches(branches);
    }

    const updatedService = await Service.findByPk(service.id, {
      include: [{ model: Branch, as: "branches" }],
    });
    res.status(200).send(updatedService);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).send("Service not found");

    const serviceData = service.toJSON();
    await service.destroy();
    res.status(200).send(serviceData);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.searchServices = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).send("Search query is required");

    const services = await Service.findAll({
      where: {
        [Op.or]: [
          { category: { [Op.iLike]: `%${query}%` } },
          { titleUz: { [Op.iLike]: `%${query}%` } },
          { titleRu: { [Op.iLike]: `%${query}%` } },
          { titleEn: { [Op.iLike]: `%${query}%` } },
        ],
      },
      include: [{ model: Branch, as: "branches" }],
    });
    res.status(200).send(services);
  } catch (error) {
    res.status(500).send(error.message);
  }
};
