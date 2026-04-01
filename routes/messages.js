const express = require('express');
const router = express.Router();
const { Message, User } = require('../models');
const { CheckLogin } = require('../utils/authHandler'); // Import đúng cách
const { Op } = require('sequelize');

// GET /api/v1/messages/:userID - lấy tất cả tin nhắn giữa user hiện tại và userID
router.get('/:userID', CheckLogin, async (req, res, next) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = parseInt(req.params.userID);

        // Kiểm tra user tồn tại
        const targetUser = await User.findByPk(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Lấy tất cả tin nhắn giữa 2 user (cả chiều)
        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { fromId: currentUserId, toId: targetUserId },
                    { fromId: targetUserId, toId: currentUserId }
                ]
            },
            include: [
                { model: User, as: 'fromUser', attributes: ['id', 'username', 'fullName', 'avatarUrl'] },
                { model: User, as: 'toUser', attributes: ['id', 'username', 'fullName', 'avatarUrl'] }
            ],
            order: [['createdAt', 'ASC']]
        });

        res.json(messages);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// POST /api/v1/messages - gửi tin nhắn mới
router.post('/', CheckLogin, async (req, res, next) => {
    try {
        const currentUserId = req.user.id;
        const { toId, type, text } = req.body;

        // Validation
        if (!toId) {
            return res.status(400).json({ message: 'toId is required' });
        }

        if (!type || !['file', 'text'].includes(type)) {
            return res.status(400).json({ message: 'type must be "file" or "text"' });
        }

        if (!text) {
            return res.status(400).json({ message: 'text is required (file path or message content)' });
        }

        // Kiểm tra user nhận tin nhắn tồn tại
        const targetUser = await User.findByPk(toId);
        if (!targetUser) {
            return res.status(404).json({ message: 'Target user not found' });
        }

        // Không thể tự gửi tin nhắn cho chính mình
        if (currentUserId === parseInt(toId)) {
            return res.status(400).json({ message: 'Cannot send message to yourself' });
        }

        // Tạo tin nhắn mới
        const newMessage = await Message.create({
            fromId: currentUserId,
            toId: parseInt(toId),
            messageContent: {
                type: type,
                text: text
            }
        });

        // Include user info khi trả về
        const message = await Message.findByPk(newMessage.id, {
            include: [
                { model: User, as: 'fromUser', attributes: ['id', 'username', 'fullName', 'avatarUrl'] },
                { model: User, as: 'toUser', attributes: ['id', 'username', 'fullName', 'avatarUrl'] }
            ]
        });

        res.status(201).json(message);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/v1/messages - lấy tin nhắn cuối cùng của mỗi cuộc trò chuyện
router.get('/', CheckLogin, async (req, res, next) => {
    try {
        const currentUserId = req.user.id;

        // Lấy tất cả các user mà user hiện tại đã trò chuyện
        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { fromId: currentUserId },
                    { toId: currentUserId }
                ]
            },
            include: [
                { model: User, as: 'fromUser', attributes: ['id', 'username', 'fullName', 'avatarUrl'] },
                { model: User, as: 'toUser', attributes: ['id', 'username', 'fullName', 'avatarUrl'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Group messages by conversation partner
        const conversationMap = new Map();

        messages.forEach(msg => {
            // Xác định conversation partner
            const partnerId = msg.fromId === currentUserId ? msg.toId : msg.fromId;
            const partnerUser = msg.fromId === currentUserId ? msg.toUser : msg.fromUser;

            // Nếu chưa có cuộc trò chuyện này, lấy tin nhắn cuối cùng
            if (!conversationMap.has(partnerId)) {
                conversationMap.set(partnerId, {
                    partnerId: partnerId,
                    partnerName: partnerUser ? partnerUser.username : null,
                    partnerFullName: partnerUser ? partnerUser.fullName : null,
                    partnerAvatar: partnerUser ? partnerUser.avatarUrl : null,
                    lastMessage: msg.messageContent,
                    lastMessageTime: msg.createdAt,
                    messageId: msg.id
                });
            }
        });

        // Convert to array and sort by lastMessageTime
        const conversations = Array.from(conversationMap.values()).sort(
            (a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
        );

        res.json(conversations);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;