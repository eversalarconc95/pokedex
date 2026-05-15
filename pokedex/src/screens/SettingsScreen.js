import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = ({ navigation }) => {
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedItemsPerPage = await AsyncStorage.getItem('itemsPerPage');
      const savedDarkMode = await AsyncStorage.getItem('darkMode');
      
      if (savedItemsPerPage) {
        setItemsPerPage(parseInt(savedItemsPerPage));
      }
      if (savedDarkMode) {
        setDarkMode(JSON.parse(savedDarkMode));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveItemsPerPage = async (value) => {
    try {
      await AsyncStorage.setItem('itemsPerPage', value.toString());
      setItemsPerPage(value);
      Alert.alert('Éxito', 'Configuración guardada. Reinicia la lista para ver los cambios.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la configuración');
    }
  };

  const saveDarkMode = async (value) => {
    try {
      await AsyncStorage.setItem('darkMode', JSON.stringify(value));
      setDarkMode(value);
    } catch (error) {
      console.error('Error saving dark mode:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Apariencia</Text>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Modo Oscuro</Text>
          <Switch
            value={darkMode}
            onValueChange={saveDarkMode}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={darkMode ? '#f5dd4b' : '#f4f3f4'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pokémon por página</Text>
        {[10, 20, 50].map((value) => (
          <TouchableOpacity
            key={value}
            style={[
              styles.optionButton,
              itemsPerPage === value && styles.selectedOption,
            ]}
            onPress={() => saveItemsPerPage(value)}
          >
            <Text
              style={[
                styles.optionText,
                itemsPerPage === value && styles.selectedOptionText,
              ]}
            >
              {value} Pokémon
            </Text>
            {itemsPerPage === value && (
              <Text style={styles.checkMark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Información</Text>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Versión:</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>API:</Text>
          <Text style={styles.infoValue}>PokeAPI v2</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.resetButton}
        onPress={() => {
          Alert.alert(
            'Resetear configuración',
            '¿Estás seguro de que quieres resetear toda la configuración?',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Resetear',
                onPress: async () => {
                  await AsyncStorage.clear();
                  setItemsPerPage(20);
                  setDarkMode(false);
                  Alert.alert('Éxito', 'Configuración reseteada');
                },
              },
            ]
          );
        }}
      >
        <Text style={styles.resetButtonText}>Resetear Configuración</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
  },
  optionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
  },
  optionText: {
    fontSize: 16,
  },
  selectedOptionText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  checkMark: {
    color: '#2196F3',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#ff5252',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;