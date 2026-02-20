const { ApiResponse } = require('../utils/apiResponse');

const ROLES = [
  'SUPER_ADMIN',
  'HOSPITAL_ADMIN',
  'DOCTOR',
  'NURSE',
  'LAB_TECHNICIAN',
  'PHARMACIST',
  'BILLING_OFFICER',
  'ACCOUNTS_FINANCE',
  'RECORDS_OFFICER',
  'CARE_COORDINATOR',
  'PATIENT',
];

const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 'Not authenticated.', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return ApiResponse.error(res, 'You do not have permission to perform this action.', 403);
    }
    next();
  };
};

const isSuperAdmin = restrictTo('SUPER_ADMIN');
const isHospitalAdminOrAbove = restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN');
const isStaff = restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN', 'PHARMACIST', 'BILLING_OFFICER', 'ACCOUNTS_FINANCE', 'RECORDS_OFFICER', 'CARE_COORDINATOR');

module.exports = {
  restrictTo,
  isSuperAdmin,
  isHospitalAdminOrAbove,
  isStaff,
  ROLES,
};
