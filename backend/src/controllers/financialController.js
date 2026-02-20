const Payment = require('../models/Payment');
const Transaction = require('../models/Transaction');
const Claim = require('../models/Claim');
const { ApiResponse } = require('../utils/apiResponse');

/**
 * Financial summary: revenue, counts, by period. For Super Admin / Hospital Admin.
 */
const getFinancialSummary = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId } = req.query;
    const match = { status: 'completed' };
    if (startDate) match.paidAt = { ...match.paidAt, $gte: new Date(startDate) };
    if (endDate) match.paidAt = { ...match.paidAt, $lte: new Date(endDate) };

    const [revenueResult, paymentCount, transactionStats, claimStats] = await Promise.all([
      Payment.aggregate([
        { $match: match },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]).then((r) => r[0] || { totalRevenue: 0, count: 0 }),
      Payment.countDocuments(match),
      Transaction.aggregate([
        { $match: { ...match, status: 'success' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]).then((r) => r[0] || { total: 0, count: 0 }),
      Claim.aggregate([
        { $match: { status: { $in: ['approved', 'paid'] } } },
        { $group: { _id: null, totalClaimed: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]).then((r) => r[0] || { totalClaimed: 0, count: 0 }),
    ]);

    return ApiResponse.success(res, {
      revenue: revenueResult.totalRevenue,
      paymentCount: revenueResult.count,
      transactionCount: transactionStats.count,
      claimsApprovedTotal: claimStats.totalClaimed,
      claimsApprovedCount: claimStats.count,
      period: { startDate: match.paidAt?.$gte, endDate: match.paidAt?.$lte },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Revenue by type (consultation, prescription, lab, pharmacy, insurance)
 */
const getRevenueByType = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = { status: 'completed', paidAt: { $exists: true, $ne: null } };
    if (startDate) match.paidAt = { ...match.paidAt, $gte: new Date(startDate) };
    if (endDate) match.paidAt = { ...match.paidAt, $lte: new Date(endDate) };

    const data = await Payment.aggregate([
      { $match: match },
      { $group: { _id: '$metadata.type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);

    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Recent contributions (completed payments) for financial overview
 */
const getRecentContributions = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;
    const payments = await Payment.find({ status: 'completed' })
      .populate('patient', 'firstName lastName')
      .sort('-paidAt')
      .limit(parseInt(limit, 10))
      .lean();
    const HealthPlanMember = require('../models/HealthPlanMember');
    const patientIds = payments.map((p) => p.patient?._id).filter(Boolean);
    const members = patientIds.length
      ? await HealthPlanMember.find({ patient: { $in: patientIds } }).populate('plan', 'name').lean()
      : [];
    const memberByPatient = Object.fromEntries(
      members.map((m) => [String(m.patient), m])
    );
    const items = payments.map((p) => {
      const patient = p.patient;
      const member = patient ? memberByPatient[String(patient._id)] : null;
      const planName = member?.plan?.name || '—';
      const memberName = patient ? [patient.firstName, patient.lastName].filter(Boolean).join(' ') : '—';
      return {
        _id: p._id,
        member: memberName,
        plan: planName,
        date: p.paidAt ? new Date(p.paidAt).toISOString().slice(0, 10) : '—',
        amount: p.amount,
      };
    });
    return ApiResponse.success(res, items);
  } catch (err) {
    next(err);
  }
};

/**
 * Transaction list with filters for financial oversight
 */
const getTransactionReport = async (req, res, next) => {
  try {
    const { startDate, endDate, status, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (startDate) filter.createdAt = { ...filter.createdAt, $gte: new Date(startDate) };
    if (endDate) filter.createdAt = { ...filter.createdAt, $lte: new Date(endDate) };
    if (status) filter.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit, 10)).lean(),
      Transaction.countDocuments(filter),
    ]);

    return ApiResponse.success(res, { transactions, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFinancialSummary,
  getRevenueByType,
  getRecentContributions,
  getTransactionReport,
};
