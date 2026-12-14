const { Op } = require("sequelize");
const { Appointment, User, Doctor, Branch, Service } = require("../model");
const {
  validateAppointment,
  validateAppointmentUpdate,
  validateAppointmentStatus,
} = require("../validation/appointmentValidation");

exports.createAppointment = async (req, res) => {
  const { error } = validateAppointment(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const branch = await Branch.findByPk(req.body.branchId);
    if (!branch) return res.status(404).send("Branch not found");

    const doctor = await Doctor.findByPk(req.body.doctorId);
    if (!doctor) return res.status(404).send("Doctor not found");
    if (doctor.branchId !== req.body.branchId) {
      return res.status(400).send("Doctor does not belong to this branch");
    }

    const service = await Service.findByPk(req.body.serviceId);
    if (!service) return res.status(404).send("Service not found");
    const serviceBranches = await service.getBranches({
      where: { id: req.body.branchId },
    });
    if (serviceBranches.length === 0) {
      return res.status(400).send("Service is not available at this branch");
    }

    if (req.body.userId) {
      const user = await User.findByPk(req.body.userId);
      if (!user) return res.status(404).send("User not found");
    }

    const conflict = await Appointment.findOne({
      where: {
        doctorId: req.body.doctorId,
        date: req.body.date,
        slot: req.body.slot,
        status: { [Op.in]: ["pending", "confirmed"] },
      },
    });
    if (conflict) return res.status(409).send("Slot already booked");

    const appointment = await Appointment.create(req.body);
    const createdAppointment = await Appointment.findByPk(appointment.id, {
      include: [
        { model: User, as: "patient", attributes: { exclude: ["passwordHash"] } },
        {
          model: Doctor,
          as: "doctor",
          include: [{ model: User, as: "user", attributes: { exclude: ["passwordHash"] } }],
        },
        { model: Branch, as: "branch" },
        { model: Service, as: "service" },
      ],
    });
    res.status(201).send(createdAppointment);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const where = {};
    if (req.query.userId) where.userId = req.query.userId;
    if (req.query.doctorId) where.doctorId = req.query.doctorId;
    if (req.query.status) where.status = req.query.status;

    const appointments = await Appointment.findAll({
      where,
      include: [
        { model: User, as: "patient", attributes: { exclude: ["passwordHash"] } },
        {
          model: Doctor,
          as: "doctor",
          include: [{ model: User, as: "user", attributes: { exclude: ["passwordHash"] } }],
        },
        { model: Branch, as: "branch" },
        { model: Service, as: "service" },
      ],
      order: [["date", "DESC"], ["slot", "ASC"]],
    });
    res.status(200).send(appointments);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [
        { model: User, as: "patient", attributes: { exclude: ["passwordHash"] } },
        {
          model: Doctor,
          as: "doctor",
          include: [{ model: User, as: "user", attributes: { exclude: ["passwordHash"] } }],
        },
        { model: Branch, as: "branch" },
        { model: Service, as: "service" },
      ],
    });
    if (!appointment) return res.status(404).send("Appointment not found");
    res.status(200).send(appointment);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.updateAppointment = async (req, res) => {
  const { error } = validateAppointmentUpdate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).send("Appointment not found");

    const doctorId = req.body.doctorId || appointment.doctorId;
    const date = req.body.date || appointment.date;
    const slot = req.body.slot || appointment.slot;
    const status = req.body.status || appointment.status;
    if (status !== "cancelled") {
      const conflict = await Appointment.findOne({
        where: {
          doctorId,
          date,
          slot,
          status: { [Op.in]: ["pending", "confirmed"] },
          id: { [Op.ne]: appointment.id },
        },
      });
      if (conflict) return res.status(409).send("Slot already booked");
    }

    await appointment.update(req.body);
    const updatedAppointment = await Appointment.findByPk(appointment.id, {
      include: [
        { model: User, as: "patient", attributes: { exclude: ["passwordHash"] } },
        {
          model: Doctor,
          as: "doctor",
          include: [{ model: User, as: "user", attributes: { exclude: ["passwordHash"] } }],
        },
        { model: Branch, as: "branch" },
        { model: Service, as: "service" },
      ],
    });
    res.status(200).send(updatedAppointment);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  const { error } = validateAppointmentStatus(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).send("Appointment not found");

    if (req.body.status !== "cancelled") {
      const conflict = await Appointment.findOne({
        where: {
          doctorId: appointment.doctorId,
          date: appointment.date,
          slot: appointment.slot,
          status: { [Op.in]: ["pending", "confirmed"] },
          id: { [Op.ne]: appointment.id },
        },
      });
      if (conflict) return res.status(409).send("Slot already booked");
    }

    await appointment.update({ status: req.body.status });
    res.status(200).send(appointment);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).send("Appointment not found");

    await appointment.update({ status: "cancelled" });
    res.status(200).send(appointment);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).send("Appointment not found");

    const appointmentData = appointment.toJSON();
    await appointment.destroy();
    res.status(200).send(appointmentData);
  } catch (error) {
    res.status(500).send(error.message);
  }
};
