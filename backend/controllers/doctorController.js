const { Doctor, User } = require("../model");
const {
  validateDoctor,
  validateDoctorUpdate,
} = require("../validation/doctorValidation");
const { Op } = require("sequelize");

exports.createDoctor = async (req, res) => {
  const { error } = validateDoctor(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const user = await User.findByPk(req.body.userId);
    if (!user) return res.status(404).send("User not found");
    if (user.role !== "doctor") {
      return res.status(400).send("Selected user must have doctor role");
    }

    const doctor = await Doctor.create(req.body);
    const createdDoctor = await Doctor.findByPk(doctor.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "username", "firstname", "lastname"],
        },
      ],
    });
    res.status(201).send(createdDoctor);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getDoctor = async (req, res) => {
  try {
    const doctors = await Doctor.findAll({
      include: [{
        model: User,
        as: "user",
        attributes: ["id", "username", "firstname", "lastname"],
      }],
    });
    res.status(200).send(doctors);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id, {
      include: [{
        model: User,
        as: "user",
        attributes: ["id", "username", "firstname", "lastname"],
      }],
    });
    if (!doctor) return res.status(404).send("Doctor not found");
    res.status(200).send(doctor);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.updateDoctor = async (req, res) => {
  const { error } = validateDoctorUpdate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const doctor = await Doctor.findByPk(req.params.id);
    if (!doctor) return res.status(404).send("Doctor not found");

    await doctor.update(req.body);
    const updatedDoctor = await Doctor.findByPk(doctor.id, {
      include: [{
        model: User,
        as: "user",
        attributes: ["id", "username", "firstname", "lastname"],
      }],
    });
    res.status(200).send(updatedDoctor);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id);
    if (!doctor) return res.status(404).send("Doctor not found");

    const doctorData = doctor.toJSON();

    await doctor.destroy();
    res.status(200).send(doctorData);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.searchDoctor = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).send("Search query is required");
    }

    const doctors = await Doctor.findAll({
      where: {
        [Op.or]: [
          { license: { [Op.iLike]: `%${query}%` } },
          { specialtyUz: { [Op.iLike]: `%${query}%` } },
          { specialtyRu: { [Op.iLike]: `%${query}%` } },
          { specialtyEn: { [Op.iLike]: `%${query}%` } },
        ],
      },
      include: [{
        model: User,
        as: "user",
        attributes: ["id", "username", "firstname", "lastname"],
      }],
    });

    res.status(200).send(doctors);
  } catch (error) {
    res.status(500).send(error.message);
  }
};
