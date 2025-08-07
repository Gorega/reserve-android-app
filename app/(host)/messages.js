import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getRequest } from '../../utils/api';

export default function HostMessagesScreen() {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      // Fetch conversations using the proper API endpoint
      const response = await getRequest('/api/messages/conversations');
      if (response.status === 'success') {
        // The API returns conversations in the data.conversations property
        setMessages(response.data.conversations || []);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchMessages();
  };

  const handleMessagePress = (userId) => {
    router.push(`/messages/${userId}`);
  };

  const renderMessageItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.messageCard}
      onPress={() => handleMessagePress(item.user_id)}
    >
      <View style={[styles.messageHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Image
          source={{ uri: item.profile_image || 'https://via.placeholder.com/50' }}
          style={styles.guestImage}
        />
        <View style={[styles.messageInfo, { marginLeft: isRTL ? 0 : 12, marginRight: isRTL ? 12 : 0 }]}>
          <Text style={[styles.guestName, { textAlign: isRTL ? 'right' : 'left' }]}>{item.name || t('messages.guest')}</Text>
          <Text style={[styles.messageDate, { textAlign: isRTL ? 'right' : 'left' }]}>{formatDate(item.last_message_time)}</Text>
        </View>
        {item.unread_count > 0 && <View style={styles.unreadBadge} />}
      </View>
      <Text style={[styles.messagePreview, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={2}>
        {item.last_message}
      </Text>
      <View style={[styles.messageFooter, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.listingName, { textAlign: isRTL ? 'right' : 'left' }]}>
          {item.listing_id ? `${t('messages.regarding')}: ${item.listing_title || t('messages.yourListing')}` : ''}
        </Text>
        <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={16} color="#BBBBBB" />
      </View>
    </TouchableOpacity>
  );

  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      const hours = date.getHours();
      const minutes = date.getMinutes();
      return `${hours}:${minutes < 10 ? '0' + minutes : minutes}`;
    } else if (diffDays === 1) {
      return t('messages.yesterday');
    } else if (diffDays < 7) {
      const options = { weekday: 'short' };
      return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', options);
    } else {
      const options = { month: 'short', day: 'numeric' };
      return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', options);
    }
  };

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="chatbubble-outline" size={60} color="#DDDDDD" />
      <Text style={styles.emptyText}>{t('messages.noMessages')}</Text>
      <Text style={[styles.emptySubtext, { textAlign: 'center' }]}>
        {t('messages.emptyStateMessage')}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>{t('messages.title')}</Text>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="filter-outline" size={24} color="#484848" />
        </TouchableOpacity>
      </View>
      
      {/* Message List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
        </View>
      ) : (
        messages.length > 0 ? (
          <FlatList
            data={messages}
            renderItem={renderMessageItem}
            keyExtractor={(item) => item.user_id.toString()}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        ) : (
          <EmptyState />
        )
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#484848',
  },
  headerButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 15,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  guestImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  messageInfo: {
    flex: 1,
    marginLeft: 12,
  },
  guestName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#484848',
  },
  messageDate: {
    fontSize: 12,
    color: '#717171',
    marginTop: 2,
  },
  unreadBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF5A5F',
  },
  messagePreview: {
    fontSize: 14,
    color: '#484848',
    lineHeight: 20,
    marginBottom: 10,
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  listingName: {
    fontSize: 13,
    color: '#717171',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
    marginTop: 15,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#717171',
    textAlign: 'center',
    lineHeight: 20,
  },
}); 