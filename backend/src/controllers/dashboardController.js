const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Prescription = require('../models/Prescription');
const Task = require('../models/Task');
const LabRequest = require('../models/LabRequest');
const PharmacyOrder = require('../models/PharmacyOrder');
const Notification = require('../models/Notification');
const { ApiResponse } = require('../utils/apiResponse');

/**
 * Dashboard stats for the current user by role. Single endpoint that returns role-appropriate counts.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const user = req.user;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const baseFilter = { hospital: user.hospital };

    switch (user.role) {
      case 'SUPER_ADMIN': {
        const Hospital = require('../models/Hospital');
        const User = require('../models/User');
        const WellnessProgram = require('../models/WellnessProgram');
        const { RewardClaim } = require('../models/Reward');
        const [hospitalsCount, usersCount, appointmentsToday, pendingClaims, patientsCount, programsCount, rewardsClaimedCount] = await Promise.all([
          Hospital.countDocuments({ isActive: true }),
          User.countDocuments({ isActive: true }),
          Appointment.countDocuments({ appointmentDate: { $gte: todayStart, $lte: todayEnd }, status: { $in: ['pending', 'confirmed'] } }),
          require('../models/Claim').countDocuments({ status: { $in: ['submitted', 'processing'] } }),
          Patient.countDocuments({}),
          WellnessProgram.countDocuments({ isActive: true }),
          RewardClaim.countDocuments({}),
        ]);
        return ApiResponse.success(res, {
          hospitalsCount,
          usersCount,
          appointmentsToday,
          pendingClaims,
          patientsCount,
          programsCount,
          rewardsClaimedCount,
        });
      }

      case 'HOSPITAL_ADMIN': {
        const User = require('../models/User');
        const Claim = require('../models/Claim');
        const [staffCount, appointmentsToday, appointmentsThisWeek, pendingClaims, labPending, labCompletedToday, pharmacyPending, pharmacyCompletedToday] = await Promise.all([
          User.countDocuments({ hospital: user.hospital, isActive: true, role: { $ne: 'PATIENT' } }),
          Appointment.countDocuments({ hospital: user.hospital, appointmentDate: { $gte: todayStart, $lte: todayEnd }, status: { $in: ['pending', 'confirmed'] } }),
          Appointment.countDocuments({
            hospital: user.hospital,
            appointmentDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            status: { $in: ['pending', 'confirmed', 'in-progress'] },
          }),
          Claim.countDocuments({ hospital: user.hospital, status: { $in: ['submitted', 'processing'] } }),
          LabRequest.countDocuments({ hospital: user.hospital, status: 'pending' }),
          LabRequest.countDocuments({ hospital: user.hospital, status: 'completed', updatedAt: { $gte: todayStart, $lte: todayEnd } }),
          PharmacyOrder.countDocuments({ hospital: user.hospital, status: 'pending' }),
          PharmacyOrder.countDocuments({ hospital: user.hospital, status: 'dispensed', dispensedAt: { $gte: todayStart, $lte: todayEnd } }),
        ]);
        return ApiResponse.success(res, {
          staffCount,
          appointmentsToday,
          appointmentsThisWeek,
          pendingClaims,
          labPending,
          labCompletedToday,
          pharmacyPending,
          pharmacyCompletedToday,
        });
      }

      case 'DOCTOR': {
        const User = require('../models/User');
        const [myAppointmentsToday, myAppointmentsUpcoming, myPatientsCount, pendingPrescriptions, staffCount, labPending, labCompletedToday, pharmacyPending, pharmacyCompletedToday] = await Promise.all([
          Appointment.countDocuments({ doctor: user._id, appointmentDate: { $gte: todayStart, $lte: todayEnd }, status: { $in: ['pending', 'confirmed', 'in-progress'] } }),
          Appointment.countDocuments({ doctor: user._id, appointmentDate: { $gte: todayStart }, status: { $in: ['pending', 'confirmed'] } }),
          Appointment.distinct('patient', { doctor: user._id }).then((ids) => ids.length),
          Prescription.countDocuments({ doctor: user._id, status: 'pending' }),
          user.hospital ? User.countDocuments({ hospital: user.hospital, isActive: true, role: { $ne: 'PATIENT' } }) : Promise.resolve(0),
          user.hospital ? LabRequest.countDocuments({ hospital: user.hospital, status: 'pending' }) : Promise.resolve(0),
          user.hospital ? LabRequest.countDocuments({ hospital: user.hospital, status: 'completed', updatedAt: { $gte: todayStart, $lte: todayEnd } }) : Promise.resolve(0),
          user.hospital ? PharmacyOrder.countDocuments({ hospital: user.hospital, status: 'pending' }) : Promise.resolve(0),
          user.hospital ? PharmacyOrder.countDocuments({ hospital: user.hospital, status: 'dispensed', dispensedAt: { $gte: todayStart, $lte: todayEnd } }) : Promise.resolve(0),
        ]);
        return ApiResponse.success(res, {
          myAppointmentsToday,
          myAppointmentsUpcoming,
          myPatientsCount,
          pendingPrescriptions,
          staffCount,
          labPending,
          labCompletedToday,
          pharmacyPending,
          pharmacyCompletedToday,
        });
      }

      case 'CARE_COORDINATOR': {
        const [myTasksPending, myTasksToday, programsCount, unreadNotifications] = await Promise.all([
          Task.countDocuments({ assignedTo: user._id, status: { $in: ['pending', 'in-progress'] } }),
          Task.countDocuments({
            assignedTo: user._id,
            dueDate: { $gte: todayStart, $lte: todayEnd },
            status: { $ne: 'completed' },
          }),
          require('../models/WellnessProgram').countDocuments({ isActive: true, $or: [{ coordinator: user._id }, { hospital: user.hospital }] }),
          Notification.countDocuments({ user: user._id, read: false }),
        ]);
        return ApiResponse.success(res, {
          myTasksPending,
          myTasksToday,
          programsCount,
          unreadNotifications,
        });
      }

      case 'LAB_TECHNICIAN': {
        const [pendingRequests, sampleCollectedToday, resultsPendingApproval] = await Promise.all([
          LabRequest.countDocuments({ hospital: user.hospital, status: 'pending' }),
          LabRequest.countDocuments({ hospital: user.hospital, sampleCollectedBy: user._id, sampleCollectedAt: { $gte: todayStart, $lte: todayEnd } }),
          require('../models/LabResult').countDocuments({ status: 'pending', performedBy: user._id }),
        ]);
        return ApiResponse.success(res, {
          pendingRequests,
          sampleCollectedToday,
          resultsPendingApproval,
        });
      }

      case 'PHARMACIST': {
        const [pendingOrders, dispensedToday, lowStockCount, outForDelivery] = await Promise.all([
          PharmacyOrder.countDocuments({ hospital: user.hospital, status: 'pending' }),
          PharmacyOrder.countDocuments({ hospital: user.hospital, dispensedBy: user._id, dispensedAt: { $gte: todayStart, $lte: todayEnd } }),
          require('../models/Medication').countDocuments({
            hospital: user.hospital,
            isActive: true,
            $expr: { $lte: ['$quantityInStock', '$reorderLevel'] },
          }),
          PharmacyOrder.countDocuments({ hospital: user.hospital, status: 'out-for-delivery' }),
        ]);
        return ApiResponse.success(res, {
          pendingOrders,
          dispensedToday,
          lowStockCount,
          outForDelivery,
        });
      }

      case 'PATIENT': {
        const [myAppointmentsUpcoming, myPrescriptionsPending, unreadNotifications] = await Promise.all([
          Appointment.countDocuments({ patient: user._id, appointmentDate: { $gte: todayStart }, status: { $in: ['pending', 'confirmed'] } }),
          Prescription.countDocuments({ patient: user._id, status: 'pending' }),
          Notification.countDocuments({ user: user._id, read: false }),
        ]);
        return ApiResponse.success(res, {
          myAppointmentsUpcoming,
          myPrescriptionsPending,
          unreadNotifications,
        });
      }

      default: {
        const unreadNotifications = await Notification.countDocuments({ user: user._id, read: false });
        return ApiResponse.success(res, { unreadNotifications });
      }
    }
  } catch (err) {
    next(err);
  }
};

/**
 * Department-level counts for hospital (staff, lab, pharmacy). Used by DepartmentStatus UI.
 * Returns zeros when user has no hospital (e.g. SUPER_ADMIN).
 */
const getDepartmentStats = async (req, res, next) => {
  try {
    const user = req.user;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const hospitalId = user.hospital;

    if (!hospitalId) {
      return ApiResponse.success(res, {
        staffCount: 0,
        labPending: 0,
        labCompletedToday: 0,
        pharmacyPending: 0,
        pharmacyCompletedToday: 0,
      });
    }

    const User = require('../models/User');
    const [staffCount, labPending, labCompletedToday, pharmacyPending, pharmacyCompletedToday] = await Promise.all([
      User.countDocuments({ hospital: hospitalId, isActive: true, role: { $ne: 'PATIENT' } }),
      LabRequest.countDocuments({ hospital: hospitalId, status: 'pending' }),
      LabRequest.countDocuments({ hospital: hospitalId, status: 'completed', updatedAt: { $gte: todayStart, $lte: todayEnd } }),
      PharmacyOrder.countDocuments({ hospital: hospitalId, status: 'pending' }),
      PharmacyOrder.countDocuments({ hospital: hospitalId, status: 'dispensed', dispensedAt: { $gte: todayStart, $lte: todayEnd } }),
    ]);

    return ApiResponse.success(res, {
      staffCount,
      labPending,
      labCompletedToday,
      pharmacyPending,
      pharmacyCompletedToday,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats, getDepartmentStats };
