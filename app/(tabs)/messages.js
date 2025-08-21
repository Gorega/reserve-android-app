import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { io } from 'socket.io-client';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { getRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';

// Format timestamp to readable format
const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  
  // If today, show time
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // If this week, show day name
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'long' });
  }
  
  // Otherwise show date
  return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function MessagesScreen() {
  const { user, token, isAuthenticated } = useAuth();
  const { isRTL,language } = useLanguage();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const socketRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    if (!isAuthenticated() || !token) return;

    // Connect to socket server
    socketRef.current = io(process.env.EXPO_PUBLIC_API_URL.trim(), {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      path: '/socket.io',
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000,
      auth: { token },
      forceNew: true,
      reconnection: true,
      autoConnect: true
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected');
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    socketRef.current.on('notification', (data) => {
      if (data.type === 'new_message') {
        // Update conversations when new message arrives
        fetchConversations();
        // Update unread count
        fetchUnreadCount();
      }
    });

    socketRef.current.on('messages_read', () => {
      // Update conversations when messages are read
      fetchConversations();
      // Update unread count
      fetchUnreadCount();
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [isAuthenticated, token]);

  // Fetch conversations and unread count
  useEffect(() => {
    if (isAuthenticated()) {
      fetchConversations();
      fetchUnreadCount();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch conversations
  const fetchConversations = async () => {
    if (!isAuthenticated()) return;
    
    try {
      const response = await getRequest('/api/messages/conversations');
      if (response.status === 'success') {
        setConversations(response.data.conversations);
      } else {
        setError(t('messages.failedToLoadConversations'));
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setError(t('messages.errorLoadingConversations'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch unread message count
  const fetchUnreadCount = async () => {
    if (!isAuthenticated()) return;
    
    try {
      const response = await getRequest('/api/messages/unread-count');
      if (response.status === 'success') {
        setUnreadCount(response.data.unreadCount);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchConversations();
    fetchUnreadCount();
  };

  // Filter conversations based on search query
  const filteredConversations = searchQuery
    ? conversations.filter(
        (conversation) =>
          conversation.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conversation.last_message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conversation.listing_title?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : conversations;

  const navigateToConversation = (userId, userName, listingId, listingTitle) => {
    router.push({
      pathname: `/messages/${userId}`,
      params: { 
        userName,
        listingId: listingId || '',
        listingTitle: listingTitle || ''
      }
    });
  };

  const renderConversationItem = ({ item }) => (
    <Pressable 
      style={[styles.conversationItem]}
      onPress={() => navigateToConversation(
        item.user_id, 
        item.name, 
        item.listing_id, 
        item.listing_title
      )}
    >
      {/* Host Image */}
      <View style={[styles.hostImageContainer]}>
        <Image 
          source={{ 
            uri: item.profile_image || 'https://via.placeholder.com/50' 
          }} 
          style={styles.hostImage} 
        />
        {item.unread_count > 0 && (
          <View style={[styles.unreadBadge, isRTL && { right: 'auto', left: 0 }]} />
        )}
      </View>
      
      {/* Conversation Details */}
      <View style={[styles.conversationDetails]}>
        <View style={[styles.conversationHeader]}>
          <Text style={[styles.hostName]}>{item.name}</Text>
          <Text style={[styles.timestamp]}>
            {formatTimestamp(item.last_message_time)}
          </Text>
        </View>
        
        <Text
          style={[
            styles.lastMessage,
            item.unread_count > 0 && styles.unreadMessage,
          ]}
          numberOfLines={1}
          ellipsizeMode="tail">
          {item.last_message}
        </Text>
        
        {item.listing_title && (
          <Text style={[styles.propertyTitle]} numberOfLines={1}>
            {item.listing_title}
          </Text>
        )}
        
        {item.is_online && (
          <View style={[styles.onlineIndicator]}>
            <View style={[styles.onlineDot]} />
            <Text style={styles.onlineText}>
              {translations[language].static.online}
            </Text>
          </View>
        )}
      </View>
      
      {/* Property Thumbnail */}
      {item.listing_id && (
        <Image 
          source={{ uri: item.listing_image || 'https://via.placeholder.com/50' }} 
          style={[styles.propertyImage]}
        />
      )}
    </Pressable>
  );

  if (!isAuthenticated()) {
    return (
      <View style={styles.authContainer}>
        <Ionicons name="lock-closed-outline" size={80} color="#DDDDDD" />
        <Text style={[styles.authTitle]}>
          {translations[language].static.signInToAccess}
        </Text>
        <TouchableOpacity 
          style={styles.authButton}
          onPress={() => router.push('/auth/login')}
        >
          <Text style={styles.authButtonText}>
            {translations[language].static.signIn}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header]}>
        <Text style={[styles.headerTitle]}>
          {translations[language].static.messages}
        </Text>
        {unreadCount > 0 && (
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer]}>
        <Ionicons
          name="search"
          size={20}
          color="#717171"
          style={[styles.searchIcon]}
        />
        <TextInput
          style={[styles.searchInput]}
          placeholder={translations[language].static.searchMessages}
          placeholderTextColor="#717171"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#717171" />
          </TouchableOpacity>
        )}
      </View>

      {/* Conversations List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={60} color="#FF5A5F" />
          <Text style={[styles.errorText]}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryButtonText}>
              {translations[language].static.tryAgain}
            </Text>
          </TouchableOpacity>
        </View>
      ) : filteredConversations.length > 0 ? (
        <FlatList
          data={filteredConversations}
          renderItem={renderConversationItem}
          keyExtractor={(item) => item.user_id.toString()}
          contentContainerStyle={styles.conversationsContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubble-ellipses-outline" size={80} color="#DDDDDD" />
          <Text style={[styles.emptyText]}>
            {translations[language].static.noMessages}
          </Text>
          <Text style={[styles.emptySubtext]}>
            {translations[language].static.messagesWillAppearHere}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerBadge: {
    backgroundColor: '#FF5A5F',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 10,
  },
  headerBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 25,
    paddingHorizontal: 15,
    marginHorizontal: 20,
    marginBottom: 15,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchIconRTL: {
    marginRight: 0,
    marginLeft: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    height: '100%',
  },
  conversationsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  conversationItem: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  hostImageContainer: {
    position: 'relative',
    marginRight: 15,
  },
  hostImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
  },
  unreadBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FF5A5F',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  conversationDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
    gap:10
  },
  hostName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: 12,
    color: '#717171',
  },
  lastMessage: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 5,
  },
  unreadMessage: {
    fontWeight: 'bold',
    color: '#000000',
  },
  propertyTitle: {
    fontSize: 12,
    color: '#717171',
  },
  propertyImage: {
    width: 50,
    height: 50,
    borderRadius: 5,
    marginLeft: 15,
    backgroundColor: '#f0f0f0',
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 5,
  },
  onlineText: {
    fontSize: 12,
    color: '#4CAF50',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#717171',
    textAlign: 'center',
    lineHeight: 20,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  authTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  authButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
  },
  authButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
}); 