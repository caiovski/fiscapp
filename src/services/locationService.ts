import * as Location from 'expo-location';

export interface LocalizacaoResult {
  latitude: number;
  longitude: number;
  precisao: number;
}

export async function obterLocalizacaoAsync(): Promise<LocalizacaoResult> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) {
      throw new Error('Permissão de localização negada');
    }

    // Coleta as coordenadas de forma assíncrona
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.LocationAccuracy.Balanced
    });

    if (position && position.coords) {
      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        precisao: position.coords.accuracy || 0
      };
    }
    
    throw new Error('Coordenadas não encontradas');
  } catch (error: any) {
    if (error.message === 'Permissão de localização negada') {
      throw error;
    }
    throw new Error('Não foi possível obter a localização atual');
  }
}
