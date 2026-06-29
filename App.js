import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Linking,
  TextInput,
} from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [location, setLocation] = useState(null);
  const [savedLocations, setSavedLocations] = useState([]);
  const [placeName, setPlaceName] = useState('');

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Ative a localização para usar o app');
        return;
      }

      const saved = await AsyncStorage.getItem('locations');
      if (saved) setSavedLocations(JSON.parse(saved));
    })();
  }, []);

  const getLocation = async () => {
    try {
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível obter a localização.');
    }
  };

  const saveLocation = async () => {
    if (!location) {
      Alert.alert('Erro', 'Nenhuma localização para salvar.');
      return;
    }

    if (!placeName.trim()) {
      Alert.alert('Erro', 'Digite um nome para o local.');
      return;
    }

    const newLocation = {
      id: Date.now().toString(),
      name: placeName.trim(),
      latitude: location.latitude,
      longitude: location.longitude,
    };

    const updatedList = [...savedLocations, newLocation];
    setSavedLocations(updatedList);
    await AsyncStorage.setItem('locations', JSON.stringify(updatedList));
    setPlaceName('');
    Alert.alert('Sucesso', 'Localização salva!');
  };

  const clearLocations = async () => {
    await AsyncStorage.removeItem('locations');
    setSavedLocations([]);
  };

  const openInMaps = (lat, lng) => {
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌍 Salvador de Localizações</Text>

      <Button title="📍 Obter Localização Atual" onPress={getLocation} />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Digite um nome para o local"
          value={placeName}
          onChangeText={setPlaceName}
        />
      </View>

      <Button title="💾 Salvar Localização" onPress={saveLocation} />
      <View style={styles.spacer} />
      <Button title="🗑️ Limpar Tudo" color="red" onPress={clearLocations} />

      {location && (
        <View style={styles.locBox}>
          <Text>Latitude: {location.latitude.toFixed(5)}</Text>
          <Text>Longitude: {location.longitude.toFixed(5)}</Text>
        </View>
      )}

      <Text style={styles.subtitle}>⭐ Localizações Salvas:</Text>
      <FlatList
        data={savedLocations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openInMaps(item.latitude, item.longitude)}>
            <Text style={styles.link}>
              📌 {item.name} ({item.latitude.toFixed(5)}, {item.longitude.toFixed(5)})
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: 'bold',
  },
  spacer: {
    height: 10,
  },
  locBox: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#e1f5fe',
    borderRadius: 10,
  },
  link: {
    color: '#1e88e5',
    marginVertical: 5,
    textDecorationLine: 'underline',
  },
  inputContainer: {
    marginVertical: 10,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
  },
});
