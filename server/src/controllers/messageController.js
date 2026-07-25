import { mockDb, logActivity } from '../services/mockDb.js';

/**
 * Send Message (POST /api/messages)
 */
export const sendMessage = async (req, res) => {
  try {
    const senderId = req.user?.id || 'usr-101';
    const senderName = req.user?.name || 'User';
    const senderRole = req.user?.role || 'user';
    const { conversationId, receiverId, text, audioUrl, imageUrl } = req.body;

    const targetReceiverId = receiverId || (senderRole === 'user' ? 'usr-caregiver' : 'usr-101');
    const convId = conversationId || [senderId, targetReceiverId].sort().join('_');

    const newMsg = {
      id: 'msg-' + Date.now().toString(36),
      conversationId: convId,
      senderId,
      receiverId: targetReceiverId,
      text: text || '',
      audioUrl: audioUrl || '',
      imageUrl: imageUrl || '',
      status: 'Delivered',
      timestamp: new Date().toISOString()
    };

    mockDb.messages.push(newMsg);

    logActivity(
      senderId,
      senderRole,
      senderName,
      'MESSAGE_SENT',
      `Sent message to ${targetReceiverId}: "${(text || 'Attachment').substring(0, 40)}..."`
    );

    res.status(201).json({
      success: true,
      message: newMsg
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Get Conversation History (GET /api/messages/:conversationId)
 */
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user?.id || 'usr-101';

    // Fetch messages matching conversationId or user participants
    const convMessages = mockDb.messages.filter(m => 
      m.conversationId === conversationId || 
      (m.senderId === userId || m.receiverId === userId)
    );

    // Mark unread messages as 'Read'
    convMessages.forEach(m => {
      if (m.receiverId === userId && m.status !== 'Read') {
        m.status = 'Read';
      }
    });

    res.json({
      success: true,
      count: convMessages.length,
      messages: convMessages
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
