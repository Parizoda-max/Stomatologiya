const { Op } = require("sequelize");
const { Appointment, User, Doctor, Branch, Service } = require("../model");
const {
  validateAppointment,
  validateAppointmentUpdate,
  validateAppointmentStatus,
} = require("../validation/appointmentValidation");

const appointmentIncludes = [
  { model: User, as: "patient", attributes: ["id", "username", "firstname", "lastname", "phone"] },
  {
    model: Doctor,
    as: "doctor",
    include: [{ model: User, as: "user", attributes: ["id", "username", "firstname", "lastname"] }],
  },
  { model: Branch, as: "branch" },
  { model: Service, as: "service" },
];

async function canAccessAppointment(appointment, user) {
  if (["admin", "super_admin"].includes(user.role)) return true;
  if (user.role === "patient") return String(appointment.userId) === String(user.id);
  if (user.role === "doctor") {
    return Boolean(await Doctor.findOne({ where: { id: appointment.doctorId, userId: user.id } }));
  }
  return false;
}

exports.createAppointment = async (req, res) => {
  const appointmentData = { ...req.body, userId: req.user?.id || null };
  const { error } = validateAppointment(appointmentData);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const branch = await Branch.findByPk(appointmentData.branchId);
    if (!branch) return res.status(404).send("Branch not found");

    const doctor = await Doctor.findByPk(appointmentData.doctorId);
    if (!doctor) return res.status(404).send("Doctor not found");
    if (doctor.branchId !== appointmentData.branchId) {
      return res.status(400).send("Doctor does not belong to this branch");
    }

    const service = await Service.findByPk(appointmentData.serviceId);
    if (!service) return res.status(404).send("Service not found");
    const serviceBranches = await service.getBranches({
      where: { id: appointmentData.branchId },
    });
    if (serviceBranches.length === 0) {
      return res.status(400).send("Service is not available at this branch");
    }

    if (appointmentData.userId) {
      const user = await User.findByPk(appointmentData.userId);
      if (!user) return res.status(404).send("User not found");
    }

    const conflict = await Appointment.findOne({
      where: {
        doctorId: appointmentData.doctorId,
        date: appointmentData.date,
        slot: appointmentData.slot,
        status: { [Op.in]: ["pending", "confirmed"] },
      },
    });
    if (conflict) return res.status(409).send("Slot already booked");

    const appointment = await Appointment.create(appointmentData);
    const createdAppointment = await Appointment.findByPk(appointment.id, {
      include: appointmentIncludes,
    });
    res.status(201).send(createdAppointment);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getBookedSlots = async (req, res) => {
  const { doctorId, date } = req.query;
  if (!/^\d+$/.test(String(doctorId || "")) || !/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) {
    return res.status(400).send("Valid doctorId and date are required");
  }

  try {
    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) return res.status(404).send("Doctor not found");
    const appointments = await Appointment.findAll({
      where: {
        doctorId,
        date,
        status: { [Op.in]: ["pending", "confirmed"] },
      },
      attributes: ["slot"],
      raw: true,
    });
    return res.status(200).send(appointments.map((appointment) => appointment.slot));
  } catch (error) {
    return res.status(500).send(error.message);
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === "patient") {
      where.userId = req.user.id;
    } else if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
      if (!doctor) return res.status(200).send([]);
      where.doctorId = doctor.id;
    } else {
      if (req.query.userId) where.userId = req.query.userId;
      if (req.query.doctorId) where.doctorId = req.query.doctorId;
    }
    if (req.query.status) where.status = req.query.status;

    const appointments = await Appointment.findAll({
      where,
      include: appointmentIncludes,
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
      include: appointmentIncludes,
    });
    if (!appointment) return res.status(404).send("Appointment not found");
    if (!(await canAccessAppointment(appointment, req.user))) {
      return res.status(403).send("Insufficient permissions");
    }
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
      include: appointmentIncludes,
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

    const isAdmin = ["admin", "super_admin"].includes(req.user.role);
    const isOwnCancellation = req.user.role === "patient" &&
      String(appointment.userId) === String(req.user.id) &&
      req.body.status === "cancelled";
    const isAssignedDoctor = req.user.role === "doctor" &&
      await Doctor.findOne({ where: { id: appointment.doctorId, userId: req.user.id } });
    if (!isAdmin && !isOwnCancellation && !isAssignedDoctor) {
      return res.status(403).send("Insufficient permissions");
    }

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

    const isAdmin = ["admin", "super_admin"].includes(req.user.role);
    const isPatientOwner = req.user.role === "patient" &&
      String(appointment.userId) === String(req.user.id);
    if (!isAdmin && !isPatientOwner) {
      return res.status(403).send("Insufficient permissions");
    }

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
