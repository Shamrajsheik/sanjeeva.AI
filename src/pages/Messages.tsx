import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, Send, Paperclip, Smile, Search,
  Phone, Video, MoreVertical, Check, CheckCheck,
  Clock, User, Users, Star, Archive, Trash2,
  Bell, BellOff, Pin, Circle, X, Image as ImageIcon,
  FileText, Mic, MicOff, Edit, Reply, Forward
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/lib/utils';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file' | 'voice';
  attachments?: Array<{
    type: string;
    url: string;
    name: string;
    size?: number;
  }>;
  replyTo?: Message;
  edited?: boolean;
  editedAt?: Date;
}

interface Conversation {
  id: string;
  participants: Array<{
    id: string;
    name: string;
    avatar?: string;
    role: string;
    isOnline: boolean;
    lastSeen?: Date;
  }>;
  lastMessage?: Message;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  type: 'direct' | 'group' | 'consultation';
  createdAt: Date;
}

interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
}

export const Messages: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingIndicators, setTypingIndicators] = useState<TypingIndicator[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();

  // Mock conversations data
  const mockConversations: Conversation[] = [
    {
      id: '1',
      participants: [
        {
          id: '2',
          name: 'Dr. Sarah Chen',
          avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
          role: 'doctor',
          isOnline: true
        }
      ],
      lastMessage: {
        id: 'm1',
        conversationId: '1',
        senderId: '2',
        senderName: 'Dr. Sarah Chen',
        content: 'Your test results look good. Let\'s discuss them in detail.',
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
        status: 'delivered',
        type: 'text'
      },
      unreadCount: 2,
      isPinned: true,
      isMuted: false,
      type: 'consultation',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24)
    },
    {
      id: '2',
      participants: [
        {
          id: '3',
          name: 'Nurse Johnson',
          avatar: 'https://ui-avatars.com/api/?name=Nurse+Johnson&background=fb923c&color=fff',
          role: 'nurse',
          isOnline: false,
          lastSeen: new Date(Date.now() - 1000 * 60 * 30)
        }
      ],
      lastMessage: {
        id: 'm2',
        conversationId: '2',
        senderId: '3',
        senderName: 'Nurse Johnson',
        content: 'Remember to take your medication at 8 PM',
        timestamp: new Date(Date.now() - 1000 * 60 * 60),
        status: 'read',
        type: 'text'
      },
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      type: 'direct',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)
    },
    {
      id: '3',
      participants: [
        {
          id: '4',
          name: 'Dr. Michael Ross',
          avatar: 'https://ui-avatars.com/api/?name=Michael+Ross&background=3b82f6&color=fff',
          role: 'doctor',
          isOnline: true
        },
        {
          id: '5',
          name: 'Dr. Emily Johnson',
          avatar: 'https://ui-avatars.com/api/?name=Emily+Johnson&background=a855f7&color=fff',
          role: 'doctor',
          isOnline: false,
          lastSeen: new Date(Date.now() - 1000 * 60 * 45)
        }
      ],
      lastMessage: {
        id: 'm3',
        conversationId: '3',
        senderId: '4',
        senderName: 'Dr. Michael Ross',
        content: 'The patient\'s condition has improved significantly',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
        status: 'read',
        type: 'text'
      },
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      type: 'group',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5)
    }
  ];

  // Mock messages
  const mockMessages: Message[] = [
    {
      id: 'msg1',
      conversationId: '1',
      senderId: '2',
      senderName: 'Dr. Sarah Chen',
      senderAvatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
      content: 'Hello! I\'ve reviewed your recent test results.',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      status: 'read',
      type: 'text'
    },
    {
      id: 'msg2',
      conversationId: '1',
      senderId: user?.id || '1',
      senderName: user?.name || 'You',
      content: 'Hi Dr. Chen, thank you for reviewing them. How do they look?',
      timestamp: new Date(Date.now() - 1000 * 60 * 25),
      status: 'read',
      type: 'text'
    },
    {
      id: 'msg3',
      conversationId: '1',
      senderId: '2',
      senderName: 'Dr. Sarah Chen',
      senderAvatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
      content: 'Your cholesterol levels have improved significantly. The HDL is now within normal range.',
      timestamp: new Date(Date.now() - 1000 * 60 * 20),
      status: 'read',
      type: 'text'
    },
    {
      id: 'msg4',
      conversationId: '1',
      senderId: '2',
      senderName: 'Dr. Sarah Chen',
      senderAvatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
      content: 'I\'m attaching your detailed report for reference.',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      status: 'delivered',
      type: 'file',
      attachments: [
        {
          type: 'pdf',
          url: '#',
          name: 'Blood_Test_Results.pdf',
          size: 245000
        }
      ]
    },
    {
      id: 'msg5',
      conversationId: '1',
      senderId: '2',
      senderName: 'Dr. Sarah Chen',
      senderAvatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
      content: 'Your test results look good. Let\'s discuss them in detail.',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      status: 'delivered',
      type: 'text'
    }
  ];

  useEffect(() => {
    // Initialize conversations
    setConversations(mockConversations);

    // Initialize WebSocket connection
    const websocket = new WebSocket('wss://api.sanjeeva.ai/chat');
    
    websocket.onopen = () => {
      console.log('Chat WebSocket connected');
      // Send authentication
      websocket.send(JSON.stringify({
        type: 'auth',
        userId: user?.id,
        token: localStorage.getItem('token')
      }));
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast.error('Connection Error', 'Unable to connect to chat server');
    };

    setWs(websocket);

    return () => {
      if (websocket.readyState === WebSocket.OPEN) {
        websocket.close();
      }
    };
  }, [user]);

  useEffect(() => {
    // Load messages when conversation is selected
    if (selectedConversation) {
      const conversationMessages = mockMessages.filter(
        msg => msg.conversationId === selectedConversation.id
      );
      setMessages(conversationMessages);
      
      // Mark messages as read
      markMessagesAsRead(selectedConversation.id);
      
      // Scroll to bottom
      scrollToBottom();
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case 'message':
        handleNewMessage(data.message);
        break;
      case 'typing':
        handleTypingIndicator(data);
        break;
      case 'status_update':
        updateMessageStatus(data.messageId, data.status);
        break;
      case 'user_status':
        updateUserStatus(data.userId, data.isOnline);
        break;
      default:
        break;
    }
  };

  const handleNewMessage = (message: Message) => {
    // Add message to the list
    setMessages(prev => [...prev, message]);
    
    // Update conversation's last message
    setConversations(prev => prev.map(conv => {
      if (conv.id === message.conversationId) {
        return {
          ...conv,
          lastMessage: message,
          unreadCount: selectedConversation?.id === conv.id ? 0 : conv.unreadCount + 1
        };
      }
      return conv;
    }));

    // Show notification if not in focus
    if (selectedConversation?.id !== message.conversationId) {
      toast.info(`New message from ${message.senderName}`, message.content);
    }
  };

  const handleTypingIndicator = (data: any) => {
    if (data.isTyping) {
      setTypingIndicators(prev => [
        ...prev.filter(t => t.userId !== data.userId),
        { conversationId: data.conversationId, userId: data.userId, userName: data.userName }
      ]);
    } else {
      setTypingIndicators(prev => prev.filter(t => t.userId !== data.userId));
    }
  };

  const updateMessageStatus = (messageId: string, status: Message['status']) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, status } : msg
    ));
  };

  const updateUserStatus = (userId: string, isOnline: boolean) => {
    setConversations(prev => prev.map(conv => ({
      ...conv,
      participants: conv.participants.map(p => 
        p.id === userId ? { ...p, isOnline, lastSeen: isOnline ? undefined : new Date() } : p
      )
    })));
  };

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!messageInput.trim() && !editingMessage) return;
    if (!selectedConversation) return;

    const newMessage: Message = {
      id: `msg${Date.now()}`,
      conversationId: selectedConversation.id,
      senderId: user?.id || '1',
      senderName: user?.name || 'You',
      content: messageInput,
      timestamp: new Date(),
      status: 'sent',
      type: 'text',
      replyTo: replyingTo || undefined,
      edited: editingMessage ? true : false,
      editedAt: editingMessage ? new Date() : undefined
    };

    if (editingMessage) {
      // Update existing message
      setMessages(prev => prev.map(msg => 
        msg.id === editingMessage.id ? { ...msg, content: messageInput, edited: true, editedAt: new Date() } : msg
      ));
      setEditingMessage(null);
    } else {
      // Add new message
      setMessages(prev => [...prev, newMessage]);
    }

    // Send via WebSocket
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: editingMessage ? 'edit_message' : 'message',
        message: newMessage
      }));
    }

    // Clear input and states
    setMessageInput('');
    setReplyingTo(null);
    setIsTyping(false);
  };

  const handleTyping = (value: string) => {
    setMessageInput(value);
    
    if (!isTyping && value.length > 0) {
      setIsTyping(true);
      sendTypingIndicator(true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTypingIndicator(false);
    }, 1000);
  };

  const sendTypingIndicator = (typing: boolean) => {
    if (ws && ws.readyState === WebSocket.OPEN && selectedConversation) {
      ws.send(JSON.stringify({
        type: 'typing',
        conversationId: selectedConversation.id,
        userId: user?.id,
        userName: user?.name,
        isTyping: typing
      }));
    }
  };

  const markMessagesAsRead = (conversationId: string) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'mark_read',
        conversationId
      }));
    }

    // Update local state
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
    ));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !selectedConversation) return;

    Array.from(files).forEach(file => {
      // In production, upload file to server
      console.log('Uploading file:', file.name);
      
      // Create file message
      const fileMessage: Message = {
        id: `msg${Date.now()}`,
        conversationId: selectedConversation.id,
        senderId: user?.id || '1',
        senderName: user?.name || 'You',
        content: `Sent a file: ${file.name}`,
        timestamp: new Date(),
        status: 'sent',
        type: file.type.startsWith('image/') ? 'image' : 'file',
        attachments: [{
          type: file.type,
          url: URL.createObjectURL(file),
          name: file.name,
          size: file.size
        }]
      };

      setMessages(prev => [...prev, fileMessage]);
      
      // Send via WebSocket
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'message',
          message: fileMessage
        }));
      }
    });
  };

  const togglePin = (conversationId: string) => {
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId ? { ...conv, isPinned: !conv.isPinned } : conv
    ));
  };

  const toggleMute = (conversationId: string) => {
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId ? { ...conv, isMuted: !conv.isMuted } : conv
    ));
    
    const conv = conversations.find(c => c.id === conversationId);
    toast.success(
      conv?.isMuted ? 'Notifications Enabled' : 'Notifications Muted',
      `Notifications ${conv?.isMuted ? 'enabled' : 'muted'} for this conversation`
    );
  };

  const deleteMessage = (messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
    
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'delete_message',
        messageId
      }));
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getTimeDisplay = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return formatDate(date);
  };

  const getStatusIcon = (status: Message['status']) => {
    switch (status) {
      case 'sent': return <Check className="h-3 w-3 text-text-tertiary" />;
      case 'delivered': return <CheckCheck className="h-3 w-3 text-text-tertiary" />;
      case 'read': return <CheckCheck className="h-3 w-3 text-brand" />;
      default: return <Clock className="h-3 w-3 text-text-tertiary" />;
    }
  };

  const filteredConversations = conversations
    .filter(conv => {
      if (!searchQuery) return true;
      const participantNames = conv.participants.map(p => p.name.toLowerCase()).join(' ');
      return participantNames.includes(searchQuery.toLowerCase());
    })
    .sort((a, b) => {
      // Pinned first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      // Then by last message time
      const aTime = a.lastMessage?.timestamp.getTime() || 0;
      const bTime = b.lastMessage?.timestamp.getTime() || 0;
      return bTime - aTime;
    });

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface flex">
      {/* Conversations List */}
      <div className="w-96 bg-surface dark:bg-surface-100 border-r border-surface-200 dark:border-surface-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-surface-200 dark:border-surface-700">
          <h1 className="text-2xl font-bold text-text-primary mb-4">Messages</h1>
          
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conversation) => {
            const otherParticipants = conversation.participants;
            const isGroup = conversation.type === 'group';
            const mainParticipant = otherParticipants[0];
            
            return (
              <motion.div
                key={conversation.id}
                whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                onClick={() => setSelectedConversation(conversation)}
                className={`p-4 border-b border-surface-200 dark:border-surface-700 cursor-pointer transition-colors ${
                  selectedConversation?.id === conversation.id 
                    ? 'bg-brand/5' 
                    : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="relative">
                    {isGroup ? (
                      <div className="w-12 h-12 bg-surface-200 dark:bg-surface-300 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-text-secondary" />
                      </div>
                    ) : (
                      <Avatar
                        src={mainParticipant.avatar}
                        name={mainParticipant.name}
                        size="md"
                      />
                    )}
                    {mainParticipant.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-status-success rounded-full border-2 border-surface dark:border-surface-100" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-text-primary truncate">
                        {isGroup 
                          ? otherParticipants.map(p => p.name).join(', ')
                          : mainParticipant.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        {conversation.isPinned && (
                          <Pin className="h-3 w-3 text-text-tertiary" />
                        )}
                        {conversation.isMuted && (
                          <BellOff className="h-3 w-3 text-text-tertiary" />
                        )}
                        {conversation.lastMessage && (
                          <span className="text-xs text-text-tertiary">
                            {getTimeDisplay(conversation.lastMessage.timestamp)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {conversation.lastMessage && (
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-text-secondary truncate">
                          {conversation.lastMessage.senderId === user?.id && 'You: '}
                          {conversation.lastMessage.content}
                        </p>
                        {conversation.unreadCount > 0 && (
                          <Badge variant="primary" size="sm">
                            {conversation.unreadCount}
                          </Badge>
                        )}
                      </div>
                    )}
                    
                    {conversation.type === 'consultation' && (
                      <Badge variant="success" size="sm" className="mt-1">
                        Consultation
                      </Badge>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {filteredConversations.length === 0 && (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-text-tertiary mx-auto mb-3" />
              <p className="text-text-secondary">No conversations found</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 bg-surface dark:bg-surface-100 border-b border-surface-200 dark:border-surface-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar
                  src={selectedConversation.participants[0].avatar}
                  name={selectedConversation.participants[0].name}
                  size="md"
                />
                <div>
                  <h2 className="font-semibold text-text-primary">
                    {selectedConversation.participants.map(p => p.name).join(', ')}
                  </h2>
                  <p className="text-sm text-text-secondary">
                    {selectedConversation.participants[0].isOnline 
                      ? 'Online' 
                      : `Last seen ${getTimeDisplay(selectedConversation.participants[0].lastSeen || new Date())}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" icon={<Phone className="h-5 w-5" />} />
                <Button variant="ghost" size="sm" icon={<Video className="h-5 w-5" />} />
                <Button 
                  variant="ghost" 
                  size="sm" 
                  icon={<Pin className="h-5 w-5" />}
                  onClick={() => togglePin(selectedConversation.id)}
                />
                <Button 
                  variant="ghost" 
                  size="sm" 
                  icon={selectedConversation.isMuted ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
                  onClick={() => toggleMute(selectedConversation.id)}
                />
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => {
              const isOwn = message.senderId === user?.id;
              const showAvatar = !isOwn && (index === 0 || messages[index - 1]?.senderId !== message.senderId);
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : ''}`}>
                    {/* Avatar */}
                    {!isOwn && (
                      <div className="w-8">
                        {showAvatar && (
                          <Avatar
                            src={message.senderAvatar}
                            name={message.senderName}
                            size="sm"
                          />
                        )}
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div>
                      {showAvatar && !isOwn && (
                        <p className="text-xs text-text-tertiary mb-1 ml-2">
                          {message.senderName}
                        </p>
                      )}
                      
                      {/* Reply To */}
                      {message.replyTo && (
                        <div className="mb-1 ml-2 p-2 bg-surface-100 dark:bg-surface-200 rounded-lg border-l-2 border-brand">
                          <p className="text-xs text-text-tertiary">{message.replyTo.senderName}</p>
                          <p className="text-sm text-text-secondary truncate">{message.replyTo.content}</p>
                        </div>
                      )}
                      
                      <div
                        className={`relative group px-4 py-2 rounded-2xl ${
                          isOwn 
                            ? 'bg-brand text-brand-contrast' 
                            : 'bg-surface-100 dark:bg-surface-200 text-text-primary'
                        }`}
                      >
                        {/* Message Content */}
                        {message.type === 'text' && (
                          <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        )}
                        
                        {message.type === 'image' && message.attachments && (
                          <div>
                            <img
                              src={message.attachments[0].url}
                              alt="Shared image"
                              className="rounded-lg max-w-full"
                            />
                            {message.content && (
                              <p className="mt-2">{message.content}</p>
                            )}
                          </div>
                        )}
                        
                        {message.type === 'file' && message.attachments && (
                          <div className="flex items-center gap-3 p-2 bg-surface/10 rounded-lg">
                            <FileText className="h-8 w-8" />
                            <div className="flex-1">
                              <p className="font-medium">{message.attachments[0].name}</p>
                              {message.attachments[0].size && (
                                <p className="text-xs opacity-70">
                                  {(message.attachments[0].size / 1024).toFixed(1)} KB
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {/* Message Info */}
                        <div className={`flex items-center gap-1 mt-1 ${
                          isOwn ? 'justify-end' : 'justify-start'
                        }`}>
                          <span className="text-xs opacity-70">
                            {new Date(message.timestamp).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          {message.edited && (
                            <span className="text-xs opacity-70">(edited)</span>
                          )}
                          {isOwn && getStatusIcon(message.status)}
                        </div>

                        {/* Message Actions */}
                        <div className={`absolute ${isOwn ? 'left-0 -translate-x-full' : 'right-0 translate-x-full'} top-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 ml-2 mr-2`}>
                          <button
                            onClick={() => setReplyingTo(message)}
                            className="p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded"
                          >
                            <Reply className="h-4 w-4 text-text-tertiary" />
                          </button>
                          {isOwn && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingMessage(message);
                                  setMessageInput(message.content);
                                }}
                                className="p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded"
                              >
                                <Edit className="h-4 w-4 text-text-tertiary" />
                              </button>
                              <button
                                onClick={() => deleteMessage(message.id)}
                                className="p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded"
                              >
                                <Trash2 className="h-4 w-4 text-text-tertiary" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Typing Indicators */}
            {typingIndicators
              .filter(t => t.conversationId === selectedConversation.id)
              .map(indicator => (
                <div key={indicator.userId} className="flex items-center gap-2 text-sm text-text-secondary">
                  <div className="flex gap-1">
                    <Circle className="h-2 w-2 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <Circle className="h-2 w-2 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <Circle className="h-2 w-2 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span>{indicator.userName} is typing...</span>
                </div>
              ))}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-surface dark:bg-surface-100 border-t border-surface-200 dark:border-surface-700">
            {/* Reply/Edit Indicator */}
            {(replyingTo || editingMessage) && (
              <div className="mb-2 p-2 bg-surface-100 dark:bg-surface-200 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {replyingTo && <Reply className="h-4 w-4 text-text-tertiary" />}
                  {editingMessage && <Edit className="h-4 w-4 text-text-tertiary" />}
                  <div>
                    <p className="text-xs text-text-tertiary">
                      {replyingTo ? 'Replying to' : 'Editing message'}
                    </p>
                    <p className="text-sm text-text-primary truncate">
                      {(replyingTo || editingMessage)?.content}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setReplyingTo(null);
                    setEditingMessage(null);
                    setMessageInput('');
                  }}
                  className="p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded"
                >
                  <X className="h-4 w-4 text-text-tertiary" />
                </button>
              </div>
            )}
            
            <form onSubmit={sendMessage} className="flex items-end gap-2">
              <div className="flex-1 relative">
                <textarea
                  value={messageInput}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder="Type a message..."
                  rows={1}
                  className="input resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
              </div>
              
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={<Paperclip className="h-5 w-5" />}
                  onClick={() => fileInputRef.current?.click()}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={<Smile className="h-5 w-5" />}
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  onClick={() => setIsRecording(!isRecording)}
                  className={isRecording ? 'text-red-500' : ''}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Send className="h-5 w-5" />}
                  disabled={!messageInput.trim() && !editingMessage}
                />
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <MessageCircle className="h-16 w-16 text-text-tertiary mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Select a conversation
            </h2>
            <p className="text-text-secondary">
              Choose a conversation from the list to start messaging
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
