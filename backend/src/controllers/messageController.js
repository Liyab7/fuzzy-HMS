const Message = require('../models/Message');
const User = require('../models/User');
const { ApiResponse } = require('../utils/apiResponse');

const getMessages = async (req, res, next) => {
  try {
    const filter = { $or: [{ sender: req.user._id }, { recipient: req.user._id }] };
    const messages = await Message.find(filter)
      .populate('sender', 'firstName lastName')
      .populate('recipient', 'firstName lastName')
      .sort('-createdAt')
      .limit(100);
    return ApiResponse.success(res, messages);
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { recipientId, content } = req.body;
    const message = await Message.create({
      sender: req.user._id,
      recipient: recipientId,
      content,
    });
    const populated = await Message.findById(message._id)
      .populate('sender', 'firstName lastName')
      .populate('recipient', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Message sent.', 201);
  } catch (err) {
    next(err);
  }
};

const getConversation = async (req, res, next) => {
  try {
    const otherUserId = req.params.userId;
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: otherUserId },
        { sender: otherUserId, recipient: req.user._id },
      ],
    })
      .populate('sender', 'firstName lastName')
      .populate('recipient', 'firstName lastName')
      .sort('createdAt');
    return ApiResponse.success(res, messages);
  } catch (err) {
    next(err);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const message = await Message.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { read: true, readAt: new Date() },
      { new: true }
    );
    if (!message) return ApiResponse.error(res, 'Message not found.', 404);
    return ApiResponse.success(res, message, 'Message marked as read.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getMessages, sendMessage, getConversation, markAsRead };
