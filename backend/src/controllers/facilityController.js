const Ward = require('../models/Ward');
const Room = require('../models/Room');
const Bed = require('../models/Bed');
const ServicePrice = require('../models/ServicePrice');
const { ApiResponse } = require('../utils/apiResponse');
const { audit } = require('../utils/auditLogger');

const applyHospitalFilter = (req, base = {}) => {
  if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) base.hospital = req.user.hospital;
  return base;
};

// ---- Wards ----
const getWards = async (req, res, next) => {
  try {
    const filter = applyHospitalFilter(req, { isActive: true });
    if (req.query.hospitalId) filter.hospital = req.query.hospitalId;
    const wards = await Ward.find(filter).populate('hospital', 'name').populate('department', 'name').sort('name');
    return ApiResponse.success(res, wards);
  } catch (err) {
    next(err);
  }
};

const createWard = async (req, res, next) => {
  try {
    const { name, code, hospitalId, departmentId, description } = req.body;
    const hospitalIdFinal = hospitalId || req.user.hospital;
    if (!hospitalIdFinal) return ApiResponse.error(res, 'Hospital is required.', 400);
    const ward = await Ward.create({
      name,
      code,
      hospital: hospitalIdFinal,
      department: departmentId,
      description,
    });
    await audit(req, { action: 'create', resource: 'Ward', resourceId: ward._id.toString() });
    const populated = await Ward.findById(ward._id).populate('hospital', 'name').populate('department', 'name');
    return ApiResponse.success(res, populated, 'Ward created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateWard = async (req, res, next) => {
  try {
    const ward = await Ward.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('hospital', 'name').populate('department', 'name');
    if (!ward) return ApiResponse.error(res, 'Ward not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && ward.hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    await audit(req, { action: 'update', resource: 'Ward', resourceId: ward._id.toString() });
    return ApiResponse.success(res, ward, 'Ward updated.');
  } catch (err) {
    next(err);
  }
};

// ---- Rooms ----
const getRooms = async (req, res, next) => {
  try {
    const filter = applyHospitalFilter(req, { isActive: true });
    if (req.query.hospitalId) filter.hospital = req.query.hospitalId;
    if (req.query.wardId) filter.ward = req.query.wardId;
    const rooms = await Room.find(filter).populate('hospital', 'name').populate('ward', 'name').populate('department', 'name').sort('name');
    return ApiResponse.success(res, rooms);
  } catch (err) {
    next(err);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const { name, code, hospitalId, wardId, departmentId, roomType } = req.body;
    const hospitalIdFinal = hospitalId || req.user.hospital;
    if (!hospitalIdFinal) return ApiResponse.error(res, 'Hospital is required.', 400);
    const room = await Room.create({
      name,
      code,
      hospital: hospitalIdFinal,
      ward: wardId,
      department: departmentId,
      roomType: roomType || 'consultation',
    });
    await audit(req, { action: 'create', resource: 'Room', resourceId: room._id.toString() });
    const populated = await Room.findById(room._id).populate('hospital', 'name').populate('ward', 'name');
    return ApiResponse.success(res, populated, 'Room created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('hospital', 'name')
      .populate('ward', 'name');
    if (!room) return ApiResponse.error(res, 'Room not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && room.hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    await audit(req, { action: 'update', resource: 'Room', resourceId: room._id.toString() });
    return ApiResponse.success(res, room, 'Room updated.');
  } catch (err) {
    next(err);
  }
};

// ---- Beds ----
const getBeds = async (req, res, next) => {
  try {
    const filter = applyHospitalFilter(req, { isActive: true });
    if (req.query.hospitalId) filter.hospital = req.query.hospitalId;
    if (req.query.roomId) filter.room = req.query.roomId;
    if (req.query.wardId) filter.ward = req.query.wardId;
    if (req.query.status) filter.status = req.query.status;
    const beds = await Bed.find(filter).populate('room', 'name').populate('ward', 'name').populate('hospital', 'name').sort('bedNumber');
    return ApiResponse.success(res, beds);
  } catch (err) {
    next(err);
  }
};

const createBed = async (req, res, next) => {
  try {
    const { bedNumber, roomId, wardId, hospitalId } = req.body;
    const room = await Room.findById(roomId);
    if (!room) return ApiResponse.error(res, 'Room not found.', 404);
    const hospitalIdFinal = hospitalId || room.hospital;
    const bed = await Bed.create({
      bedNumber,
      room: roomId,
      ward: wardId || room.ward,
      hospital: hospitalIdFinal,
      status: 'available',
    });
    await audit(req, { action: 'create', resource: 'Bed', resourceId: bed._id.toString() });
    const populated = await Bed.findById(bed._id).populate('room', 'name').populate('ward', 'name');
    return ApiResponse.success(res, populated, 'Bed created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateBed = async (req, res, next) => {
  try {
    const bed = await Bed.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('room', 'name')
      .populate('ward', 'name');
    if (!bed) return ApiResponse.error(res, 'Bed not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && bed.hospital.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    await audit(req, { action: 'update', resource: 'Bed', resourceId: bed._id.toString() });
    return ApiResponse.success(res, bed, 'Bed updated.');
  } catch (err) {
    next(err);
  }
};

// ---- Service prices ----
const getServicePrices = async (req, res, next) => {
  try {
    const filter = applyHospitalFilter(req, { isActive: true });
    if (req.query.hospitalId) filter.hospital = req.query.hospitalId;
    if (req.query.category) filter.category = req.query.category;
    const prices = await ServicePrice.find(filter).populate('hospital', 'name').populate('department', 'name').sort('category name');
    return ApiResponse.success(res, prices);
  } catch (err) {
    next(err);
  }
};

const createServicePrice = async (req, res, next) => {
  try {
    const { name, code, hospitalId, departmentId, category, amount, currency, description } = req.body;
    const hospitalIdFinal = hospitalId || req.user.hospital;
    if (!hospitalIdFinal) return ApiResponse.error(res, 'Hospital is required.', 400);
    const service = await ServicePrice.create({
      name,
      code,
      hospital: hospitalIdFinal,
      department: departmentId,
      category: category || 'other',
      amount: Number(amount),
      currency: currency || 'NGN',
      description,
    });
    await audit(req, { action: 'create', resource: 'ServicePrice', resourceId: service._id.toString() });
    const populated = await ServicePrice.findById(service._id).populate('hospital', 'name');
    return ApiResponse.success(res, populated, 'Service price created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateServicePrice = async (req, res, next) => {
  try {
    const service = await ServicePrice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('hospital', 'name');
    if (!service) return ApiResponse.error(res, 'Service price not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && service.hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    await audit(req, { action: 'update', resource: 'ServicePrice', resourceId: service._id.toString() });
    return ApiResponse.success(res, service, 'Service price updated.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWards,
  createWard,
  updateWard,
  getRooms,
  createRoom,
  updateRoom,
  getBeds,
  createBed,
  updateBed,
  getServicePrices,
  createServicePrice,
  updateServicePrice,
};
