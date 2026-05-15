import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Button,
  Alert,
} from 'react-native';
import { getPokemonList, searchPokemon } from '../services/pokemonApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HomeScreen = ({ navigation }) => {
  const [pokemon, setPokemon] = useState([]);
  const [filteredPokemon, setFilteredPokemon] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [offset, setOffset] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalPokemon, setTotalPokemon] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Cargar configuración guardada
  useEffect(() => {
    loadSettings();
  }, []);

  // Cargar Pokémon inicial
  useEffect(() => {
    loadPokemon(true);
  }, [itemsPerPage]);

  // Filtrar Pokémon por nombre
  useEffect(() => {
    if (searchText.trim() === '') {
      setFilteredPokemon(pokemon);
    } else {
      const filtered = pokemon.filter(p =>
        p.name.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredPokemon(filtered);
    }
  }, [searchText, pokemon]);

  const loadSettings = async () => {
    try {
      const savedItemsPerPage = await AsyncStorage.getItem('itemsPerPage');
      if (savedItemsPerPage) {
        setItemsPerPage(parseInt(savedItemsPerPage));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadPokemon = async (isInitial = false) => {
    if (isInitial) {
      setLoading(true);
      setOffset(0);
      setPokemon([]);
      setHasMore(true);
    } else if (!hasMore || loadingMore) {
      return;
    }

    setError(null);
    
    try {
      const currentOffset = isInitial ? 0 : offset;
      const data = await getPokemonList(itemsPerPage, currentOffset);
      
      if (isInitial) {
        setPokemon(data.pokemon);
        setFilteredPokemon(data.pokemon);
      } else {
        setPokemon(prev => [...prev, ...data.pokemon]);
        setFilteredPokemon(prev => [...prev, ...data.pokemon]);
      }
      
      setTotalPokemon(data.total);
      setOffset(currentOffset + itemsPerPage);
      setHasMore(data.pokemon.length === itemsPerPage);
      
    } catch (err) {
      setError('No se pudieron cargar los Pokémon. Verifica tu conexión.');
      console.error(err);
    } finally {
      if (isInitial) {
        setLoading(false);
      }
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadPokemon(true);
  }, [itemsPerPage]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore && !refreshing) {
      setLoadingMore(true);
      loadPokemon(false);
    }
  };

  const handleSearch = async (text) => {
    setSearchText(text);
    
    // Búsqueda avanzada con API
    if (text.trim().length > 2) {
      try {
        const result = await searchPokemon(text);
        if (result) {
          setFilteredPokemon([result]);
        } else if (text.trim().length > 2) {
          setFilteredPokemon([]);
        }
      } catch (error) {
        console.error('Search error:', error);
      }
    } else if (text.trim() === '') {
      setFilteredPokemon(pokemon);
    }
  };

  const renderPokemonCard = ({ item, index }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Detail', { pokemonId: item.id })}
    >
      <View style={styles.cardContent}>
        <View style={styles.imageContainer}>
          {item.sprite ? (
            <img 
              src={item.sprite} 
              alt={item.name}
              style={styles.sprite}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text>?</Text>
            </View>
          )}
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.pokemonName}>
            {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
          </Text>
          <Text style={styles.pokemonId}>#{String(item.id).padStart(3, '0')}</Text>
          <View style={styles.typesContainer}>
            {item.types?.map((type, idx) => (
              <View key={idx} style={[styles.typeBadge, getTypeColor(type)]}>
                <Text style={styles.typeText}>{type}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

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

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#0000ff" />
        <Text style={styles.footerText}>Cargando más Pokémon...</Text>
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No se encontraron Pokémon</Text>
      <Button title="Reintentar" onPress={() => loadPokemon(true)} />
    </View>
  );

  if (loading && pokemon.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.loadingText}>Cargando Pokémon...</Text>
      </View>
    );
  }

  if (error && pokemon.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <Button title="Reintentar" onPress={() => loadPokemon(true)} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar Pokémon por nombre..."
          value={searchText}
          onChangeText={handleSearch}
        />
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.settingsButtonText}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredPokemon}
        renderItem={renderPokemonCard}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#0000ff']}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyComponent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        getItemLayout={(data, index) => ({
          length: 100,
          offset: 100 * index,
          index,
        })}
      />

      {filteredPokemon.length > 0 && (
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            Mostrando {filteredPokemon.length} de {totalPokemon} Pokémon
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 10,
    fontSize: 16,
  },
  settingsButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  settingsButtonText: {
    fontSize: 24,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 5,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 10,
  },
  imageContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sprite: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 40,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  pokemonName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  pokemonId: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 5,
  },
  typeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginBottom: 20,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    marginTop: 5,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    padding: 50,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  counterContainer: {
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 14,
    color: '#666',
  },
});

export default HomeScreen;