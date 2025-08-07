import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function PaymentScreen() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { isRTL, t } = useLanguage();
  const [isAddingCard, setIsAddingCard] = useState(false);

  // Mock payment methods
  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: '1',
      type: 'visa',
      last4: '4242',
      expMonth: 12,
      expYear: 2025,
      isDefault: true,
    },
    {
      id: '2',
      type: 'mastercard',
      last4: '5678',
      expMonth: 10,
      expYear: 2024,
      isDefault: false,
    },
  ]);

  // Mock transactions
  const [transactions, setTransactions] = useState([
    {
      id: '1',
      date: '2023-07-15',
      description: 'Booking #12345',
      amount: 120.50,
      status: 'completed',
    },
    {
      id: '2',
      date: '2023-06-28',
      description: 'Booking #12289',
      amount: 85.75,
      status: 'completed',
    },
    {
      id: '3',
      date: '2023-06-10',
      description: 'Refund - Booking #12100',
      amount: -65.00,
      status: 'refunded',
    },
  ]);

  const handleAddCard = () => {
    setIsAddingCard(true);
    // In a real app, you would integrate with a payment provider like Stripe
    setTimeout(() => {
      Alert.alert(
        t('common.comingSoon'),
        t('profile.paymentIntegrationMessage'),
        [{ text: t('common.ok'), onPress: () => setIsAddingCard(false) }]
      );
    }, 1000);
  };

  const handleRemoveCard = (cardId) => {
    Alert.alert(
      t('profile.removeCard'),
      t('profile.removeCardConfirmation'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('common.remove'), 
          style: 'destructive',
          onPress: () => {
            setPaymentMethods(paymentMethods.filter(card => card.id !== cardId));
          }
        },
      ]
    );
  };

  const handleSetDefaultCard = (cardId) => {
    setPaymentMethods(paymentMethods.map(card => ({
      ...card,
      isDefault: card.id === cardId
    })));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(
      isRTL ? (isRTL === 'ar' ? 'ar-EG' : 'he-IL') : 'en-US',
      { year: 'numeric', month: 'short', day: 'numeric' }
    );
  };

  const renderCardIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'visa':
        return <Ionicons name="card-outline" size={24} color="#1A1F71" />;
      case 'mastercard':
        return <Ionicons name="card-outline" size={24} color="#EB001B" />;
      case 'amex':
        return <Ionicons name="card-outline" size={24} color="#2E77BC" />;
      default:
        return <Ionicons name="card-outline" size={24} color="#717171" />;
    }
  };

  const renderPaymentMethod = ({ item }) => (
    <View style={[styles.cardItem, isRTL && { flexDirection: 'row-reverse' }]}>
      <View style={[styles.cardIconContainer, isRTL && { marginRight: 0, marginLeft: 15 }]}>
        {renderCardIcon(item.type)}
      </View>
      <View style={styles.cardDetails}>
        <View style={[styles.cardHeader, isRTL && { flexDirection: 'row-reverse', justifyContent: 'flex-end' }]}>
          <Text style={[styles.cardType, isRTL && styles.rtlText]}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          </Text>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>{t('profile.default')}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.cardNumber, isRTL && styles.rtlText]}>
          •••• •••• •••• {item.last4}
        </Text>
        <Text style={[styles.cardExpiry, isRTL && styles.rtlText]}>
          {t('profile.expires')} {item.expMonth}/{item.expYear}
        </Text>
      </View>
      <View style={styles.cardActions}>
        {!item.isDefault && (
          <TouchableOpacity 
            style={styles.cardActionButton}
            onPress={() => handleSetDefaultCard(item.id)}
          >
            <Text style={styles.setDefaultText}>{t('profile.setDefault')}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={styles.cardActionButton}
          onPress={() => handleRemoveCard(item.id)}
        >
          <Text style={styles.removeCardText}>{t('profile.remove')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTransaction = ({ item }) => (
    <View style={[styles.transactionItem, isRTL && { flexDirection: 'row-reverse' }]}>
      <View style={[styles.transactionIconContainer, isRTL && { marginRight: 0, marginLeft: 15 }]}>
        <Ionicons 
          name={item.status === 'refunded' ? "arrow-down-outline" : "arrow-up-outline"} 
          size={20} 
          color={item.status === 'refunded' ? "#00A699" : "#FF5A5F"} 
        />
      </View>
      <View style={[styles.transactionDetails, isRTL && { alignItems: 'flex-end' }]}>
        <Text style={[styles.transactionDescription, isRTL && styles.rtlText]}>
          {item.description}
        </Text>
        <Text style={[styles.transactionDate, isRTL && styles.rtlText]}>
          {formatDate(item.date)}
        </Text>
      </View>
      <Text 
        style={[
          styles.transactionAmount, 
          item.amount < 0 ? styles.refundAmount : styles.paymentAmount,
          isRTL && styles.rtlText
        ]}
      >
        {item.amount < 0 ? '-' : ''}${Math.abs(item.amount).toFixed(2)}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name={isRTL ? "chevron-forward" : "chevron-back"}
            size={24}
            color="#000"
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>
          {t('profile.payment')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Payment Methods Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {t('profile.paymentMethods')}
        </Text>
        
        {paymentMethods.length > 0 ? (
          <FlatList
            data={paymentMethods}
            renderItem={renderPaymentMethod}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.cardsList}
          />
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="card-outline" size={40} color="#BBBBBB" />
            <Text style={[styles.emptyStateText, isRTL && styles.rtlText]}>
              {t('profile.noPaymentMethods')}
            </Text>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.addCardButton, isRTL && { flexDirection: 'row-reverse' }]}
          onPress={handleAddCard}
          disabled={isAddingCard}
        >
          {isAddingCard ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons 
                name="add-circle-outline" 
                size={20} 
                color="#FFFFFF" 
                style={isRTL ? { marginLeft: 10 } : { marginRight: 10 }}
              />
              <Text style={styles.addCardText}>{t('profile.addPaymentMethod')}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Transaction History Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {t('profile.transactionHistory')}
        </Text>
        
        {transactions.length > 0 ? (
          <FlatList
            data={transactions}
            renderItem={renderTransaction}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.transactionsList}
          />
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={40} color="#BBBBBB" />
            <Text style={[styles.emptyStateText, isRTL && styles.rtlText]}>
              {t('profile.noTransactions')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 30,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  cardsList: {
    paddingBottom: 10,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  cardIconContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardDetails: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#484848',
  },
  defaultBadge: {
    backgroundColor: '#00A699',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  defaultText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardNumber: {
    fontSize: 14,
    color: '#717171',
    marginTop: 5,
  },
  cardExpiry: {
    fontSize: 12,
    color: '#717171',
    marginTop: 3,
  },
  cardActions: {
    alignItems: 'flex-end',
  },
  cardActionButton: {
    marginTop: 5,
  },
  setDefaultText: {
    color: '#FF5A5F',
    fontSize: 12,
  },
  removeCardText: {
    color: '#717171',
    fontSize: 12,
  },
  addCardButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  addCardText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  transactionsList: {
    paddingBottom: 20,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  transactionIconContainer: {
    backgroundColor: '#F7F7F7',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    color: '#484848',
  },
  transactionDate: {
    fontSize: 12,
    color: '#717171',
    marginTop: 3,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  paymentAmount: {
    color: '#484848',
  },
  refundAmount: {
    color: '#00A699',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#717171',
    marginTop: 10,
    textAlign: 'center',
  },
}); 