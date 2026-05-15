import axios from 'axios';

const BASE_URL = 'https://pokeapi.co/api/v2';

// Obtener lista de Pokémon con paginación
export const getPokemonList = async (limit = 20, offset = 0) => {
  try {
    const response = await axios.get(`${BASE_URL}/pokemon`, {
      params: {
        limit,
        offset,
      },
    });
    
    // Para cada Pokémon, obtener datos adicionales (incluyendo sprite)
    const pokemonDetails = await Promise.all(
      response.data.results.map(async (pokemon) => {
        const detailResponse = await axios.get(pokemon.url);
        return {
          id: detailResponse.data.id,
          name: pokemon.name,
          url: pokemon.url,
          sprite: detailResponse.data.sprites.other['official-artwork'].front_default || 
                 detailResponse.data.sprites.front_default,
          height: detailResponse.data.height,
          weight: detailResponse.data.weight,
          types: detailResponse.data.types.map(type => type.type.name),
        };
      })
    );
    
    return {
      pokemon: pokemonDetails,
      total: response.data.count,
      next: response.data.next,
      previous: response.data.previous,
    };
  } catch (error) {
    console.error('Error fetching Pokémon:', error);
    throw error;
  }
};

// Obtener detalles de un Pokémon específico por ID o nombre
export const getPokemonDetails = async (idOrName) => {
  try {
    const response = await axios.get(`${BASE_URL}/pokemon/${idOrName}`);
    return {
      id: response.data.id,
      name: response.data.name,
      height: response.data.height / 10, // Convertir a metros
      weight: response.data.weight / 10, // Convertir a kg
      sprite: response.data.sprites.other['official-artwork'].front_default || 
              response.data.sprites.front_default,
      types: response.data.types.map(type => type.type.name),
      stats: response.data.stats.map(stat => ({
        name: stat.stat.name,
        value: stat.base_stat,
      })),
      abilities: response.data.abilities.map(ability => ability.ability.name),
    };
  } catch (error) {
    console.error('Error fetching Pokémon details:', error);
    throw error;
  }
};

// Buscar Pokémon por nombre
export const searchPokemon = async (searchTerm) => {
  try {
    const response = await axios.get(`${BASE_URL}/pokemon/${searchTerm.toLowerCase()}`);
    return {
      id: response.data.id,
      name: response.data.name,
      sprite: response.data.sprites.other['official-artwork'].front_default || 
              response.data.sprites.front_default,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      return null; // Pokémon no encontrado
    }
    throw error;
  }
};