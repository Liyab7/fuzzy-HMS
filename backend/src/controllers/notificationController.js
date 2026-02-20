const Notification = require('../models/Notification');
const { ApiResponse } = require('../utils/apiResponse');

const getNotifications = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.unreadOnly === 'true') filter.read = false;
    const notifications = await Notification.find(filter).sort('-createdAt').limit(50);
    return ApiResponse.success(res, notifications);
  } catch (err) {
    next(err);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true, readAt: new Date() },
      { new: true }
    );
    if (!notification) return ApiResponse.error(res, 'Notification not found.', 404);
    return ApiResponse.success(res, notification, 'Notification marked as read.');
  } catch (err) {
    next(err);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id }, { read: true, readAt: new Date() });
    return ApiResponse.success(res, null, 'All notifications marked as read.');
  } catch (err) {
    next(err);
  }
};

const updatePreferences = async (req, res, next) => {
  try {
    // Could use a UserNotificationPreference model
    return ApiResponse.success(res, { message: 'Preferences updated.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, updatePreferences };
