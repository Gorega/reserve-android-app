import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../utils/AuthContext';
import { getRequest, postRequest } from '../../utils/api';
import { useLanguage,translations } from '../../utils/languageContext';

export default function MessageDetailScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [message, setMessage] = useState('');
  const [otherUser, setOtherUser] = useState(null);
  const flatListRef = useRef(null);
  const { language,isRTL } = useLanguage();

  useEffect(() => {
    fetchConversation();
    
    // Mark messages as read
    markMessagesAsRead();
    
    // Set up polling for new messages
    const intervalId = setInterval(fetchConversation, 10000);
    
    return () => clearInterval(intervalId);
  }, [id]);

  const fetchConversation = async () => {
    try {
      const response = await getRequest(`/api/messages/conversations/${id}`);
      
      if (response.status === 'success') {
        setConversation(response.data.messages || []);
        
        // Set other user information from the first message
        if (response.data.messages?.length > 0) {
          const firstMessage = response.data.messages[0];
          const isReceiver = firstMessage.sender_id === parseInt(id);
          
          setOtherUser({
            id: parseInt(id),
            name: isReceiver ? firstMessage.sender_name : firstMessage.receiver_name,
            profile_image: isReceiver ? firstMessage.sender_image : firstMessage.receiver_image
          });
        }
        
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching conversation:', error);
      setLoading(false);
    }
  };

  const markMessagesAsRead = async () => {
    try {
      await postRequest(`/api/messages/conversations/${id}/read`);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    
    try {
      setSending(true);
      
      const response = await postRequest(`/api/messages/conversations/${id}/messages`, {
        message: message.trim()
      });
      
      if (response.status === 'success') {
        setMessage('');
        fetchConversation();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Today - show time
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      // Yesterday
      return 'Yesterday';
    } else if (diffDays < 7) {
      // This week - show day name
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      // Older - show date
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.sender_id === user?.id;
    
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessageContainer : styles.theirMessageContainer
      ]}>
        {!isMyMessage && (
          <Image
            source={{ uri: item.sender_image || 'https://via.placeholder.com/40' }}
            style={styles.avatar}
          />
        )}
        
        <View style={[
          styles.messageBubble,
          isMyMessage ? styles.myMessageBubble : styles.theirMessageBubble
        ]}>
          <Text style={[
            styles.messageText,
            {color: isMyMessage ? '#FFFFFF' : '#333333'}
          ]}>{item.message}</Text>
          <Text style={[
            styles.messageTime,
            {color: isMyMessage ? 'rgba(255, 255, 255, 0.7)' : '#AAAAAA'}
          ]}>{formatDate(item.sent_at)}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color="#333333" />
        </TouchableOpacity>
        
        {otherUser ? (
          <View style={styles.userInfo}>
            <Image
              source={{ uri: otherUser.profile_image || 'https://via.placeholder.com/40' }}
              style={styles.userImage}
            />
            <Text style={styles.userName}>{otherUser.name}</Text>
          </View>
        ) : (
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{translations[language].static.chat}</Text>
          </View>
        )}
        
        <TouchableOpacity style={styles.optionsButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#484848" />
        </TouchableOpacity>
      </View>
      
      {/* Messages */}
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF5A5F" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={conversation}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.messagesContainer}
            inverted={false}
            onContentSizeChange={() => {
              if (conversation.length > 0) {
                flatListRef.current?.scrollToEnd({ animated: true });
              }
            }}
            // Make sure list content is pushed up when keyboard appears
            keyboardShouldPersistTaps="handled"
          />
        )}
        
        {/* Message Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder={translations[language].static.typeAMessage}
            value={message}
            onChangeText={setMessage}
            multiline
            maxHeight={100}
            // Ensure input is visible when keyboard appears
            autoCorrect={false}
          />
          
          <TouchableOpacity 
            style={[styles.sendButton, !message.trim() && styles.disabledSendButton]}
            onPress={sendMessage}
            disabled={!message.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="send" size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    padding: 8,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333333',
  },
  optionsButton: {
    padding: 8,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesContainer: {
    padding: 15,
    flexGrow: 1,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    maxWidth: '80%',
  },
  myMessageContainer: {
    alignSelf: 'flex-end',
  },
  theirMessageContainer: {
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  myMessageBubble: {
    backgroundColor: '#FF5A5F',
    borderBottomRightRadius: 4,
  },
  theirMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageTime: {
    fontSize: 12,
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 3,
    position: 'relative',
    bottom: 0,
    left: 0,
    right: 0,
  },
  input: {
    flex: 1,
    backgroundColor: '#F5F5F8',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 100,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF5A5F',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  disabledSendButton: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
}); 