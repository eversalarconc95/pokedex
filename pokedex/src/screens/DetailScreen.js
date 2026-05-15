import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { getPokemonDetails } from '../services/pokemonApi';

const DetailScreen = ({ route }) => {
  const { pokemonId } = route.params;
  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPokemonDetails();
  }, [pokemonId]);

  const loadPokemonDetails = async () => {
    try {
      setLoading(true);
      const data = await getPokemonDetails(pokemonId);
      setPokemon(data);
    } catch (err) {
      setError('Error al cargar los detalles del Pokémon');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.loadingText}>Cargando detalles...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: pokemon.sprite }} style={styles.sprite} />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.name}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>
        <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características</Text>
          <View style={styles.characteristics}>
            <View style={styles.characteristic}>
              <Text style={styles.characteristicLabel}>Altura</Text>
              <Text style={styles.characteristicValue}>{pokemon.height} m</Text>
            </View>
            <View style={styles.characteristic}>
              <Text style={styles.characteristicLabel}>Peso</Text>
              <Text style={styles.characteristicValue}>{pokemon.weight} kg</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tipos</Text>
          <View style={styles.typesContainer}>
            {pokemon.types.map((type, index) => (
              <View key={index} style={[styles.typeBadge, getTypeColor(type)]}>
                <Text style={styles.typeText}>{type}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estadísticas Base</Text>
          {pokemon.stats.map((stat, index) => (
            <View key={index} style={styles.statContainer}>
              <Text style={styles.statName}>
                {stat.name.replace('-', ' ').toUpperCase()}
              </Text>
              <View style={styles.statBarContainer}>
                <View 
                  style={[
                    styles.statBar, 
                    { width: `${(stat.value / 255) * 100}%` }
                  ]} 
                />
                <Text style={styles.statValue}>{stat.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Habilidades</Text>
          <View style={styles.abilitiesContainer}>
            {pokemon.abilities.map((ability, index) => (
              <Text key={index} style={styles.ability}>
                {ability.charAt(0).toUpperCase() + ability.slice(1)}
              </Text>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const getTypeColor = (type) => {
  const colors = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    electric: '#F8D030',
    grass: '#78C850',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC',
  };
  return { backgroundColor: colors[type] || '#68A090' };
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
  imageContainer: {
    backgroundColor: '#fff',
    alignItems: 'center',
    padding: 20,
    marginBottom: 10,
  },
  sprite: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
  },
  infoContainer: {
    padding: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  id: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  characteristics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  characteristic: {
    alignItems: 'center',
  },
  characteristicLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  characteristicValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeBadge: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },
  typeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  statContainer: {
    marginBottom: 15,
  },
  statName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBar: {
    height: 20,
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    marginRight: 10,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 40,
  },
  abilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  ability: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 10,
    marginBottom: 10,
    fontSize: 14,
  },
});

export default DetailScreen;