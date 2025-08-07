import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { getRequest } from '../utils/api';

const CategorySelector = ({ 
  selectedMainCategory, 
  selectedSubCategory, 
  onCategoryChange,
  label = "Category" 
}) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedType, setSelectedType] = useState('main'); // 'main' or 'sub'
  
  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);
  
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getRequest('/api/categories?structured=true');
      if (response.status === 'success') {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Find the selected main category object
  const mainCategory = categories.find(cat => cat.id === selectedMainCategory);
  
  // Find the selected subcategory object
  const subCategory = mainCategory?.subcategories?.find(
    subCat => subCat.id === selectedSubCategory
  );
  
  // Open modal to select main category
  const openMainCategoryModal = () => {
    setSelectedType('main');
    setModalVisible(true);
  };
  
  // Open modal to select subcategory
  const openSubCategoryModal = () => {
    if (!mainCategory) {
      // If no main category selected, select main category first
      openMainCategoryModal();
      return;
    }
    setSelectedType('sub');
    setModalVisible(true);
  };
  
  // Handle main category selection
  const handleMainCategorySelect = (category) => {
    onCategoryChange(category.id, null);
    setModalVisible(false);
    
    // If the selected category has subcategories, open subcategory modal
    if (category.subcategories?.length > 0) {
      setTimeout(() => {
        setSelectedType('sub');
        setModalVisible(true);
      }, 500);
    }
  };
  
  // Handle subcategory selection
  const handleSubCategorySelect = (category) => {
    onCategoryChange(selectedMainCategory, category.id);
    setModalVisible(false);
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      <View style={styles.selectionContainer}>
        <TouchableOpacity 
          style={styles.categoryButton}
          onPress={openMainCategoryModal}
        >
          <Text style={styles.categoryButtonText}>
            {mainCategory ? mainCategory.name : 'Select Category'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#717171" />
        </TouchableOpacity>
        
        {mainCategory && mainCategory.subcategories?.length > 0 && (
          <TouchableOpacity 
            style={styles.categoryButton}
            onPress={openSubCategoryModal}
          >
            <Text style={styles.categoryButtonText}>
              {subCategory ? subCategory.name : 'Select Subcategory'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#717171" />
          </TouchableOpacity>
        )}
      </View>
      
      {/* Category Selection Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedType === 'main' ? 'Select Category' : 'Select Subcategory'}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#484848" />
              </TouchableOpacity>
            </View>
            
            {loading ? (
              <ActivityIndicator size="large" color="#FF5A5F" />
            ) : (
              <ScrollView style={styles.categoriesList}>
                {selectedType === 'main' ? (
                  // Main categories list
                  categories.map(category => (
                    <TouchableOpacity
                      key={category.id}
                      style={styles.categoryItem}
                      onPress={() => handleMainCategorySelect(category)}
                    >
                      <Text style={styles.categoryName}>{category.name}</Text>
                      {category.id === selectedMainCategory && (
                        <Ionicons name="checkmark" size={20} color="#FF5A5F" />
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  // Subcategories list
                  mainCategory?.subcategories?.map(category => (
                    <TouchableOpacity
                      key={category.id}
                      style={styles.categoryItem}
                      onPress={() => handleSubCategorySelect(category)}
                    >
                      <Text style={styles.categoryName}>{category.name}</Text>
                      {category.id === selectedSubCategory && (
                        <Ionicons name="checkmark" size={20} color="#FF5A5F" />
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
    marginBottom: 8,
  },
  selectionContainer: {
    flexDirection: 'column',
    gap: 10,
  },
  categoryButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  categoryButtonText: {
    fontSize: 16,
    color: '#484848',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
  },
  closeButton: {
    padding: 5,
  },
  categoriesList: {
    maxHeight: 400,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  categoryName: {
    fontSize: 16,
    color: '#484848',
  },
});

export default CategorySelector; 