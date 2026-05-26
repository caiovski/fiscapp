import { obterLocalizacaoAsync } from '../locationService';
import * as Location from 'expo-location';

const mockRequestForegroundPermissionsAsync = Location.requestForegroundPermissionsAsync as jest.Mock;
const mockGetCurrentPositionAsync = Location.getCurrentPositionAsync as jest.Mock;

describe('Serviço de Geolocalização - locationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve obter as coordenadas com sucesso se a permissão foi concedida', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    mockGetCurrentPositionAsync.mockResolvedValue({
      coords: {
        latitude: -19.922736,
        longitude: -43.945094,
        accuracy: 4.8
      }
    });

    const location = await obterLocalizacaoAsync();

    expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalled();
    expect(Location.getCurrentPositionAsync).toHaveBeenCalledWith({
      accuracy: Location.LocationAccuracy.Balanced
    });
    expect(location).toEqual({
      latitude: -19.922736,
      longitude: -43.945094,
      precisao: 4.8
    });
  });

  it('deve lançar erro se a permissão de localização foi negada', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ granted: false });

    await expect(obterLocalizacaoAsync()).rejects.toThrow(
      'Permissão de localização negada'
    );
  });

  it('deve lançar erro se o GPS estiver indisponível ou falhar', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    mockGetCurrentPositionAsync.mockRejectedValue(new Error('GPS Timeout'));

    await expect(obterLocalizacaoAsync()).rejects.toThrow(
      'Não foi possível obter a localização atual'
    );
  });

  it('deve lançar erro se as coordenadas retornadas forem nulas ou ausentes', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    mockGetCurrentPositionAsync.mockResolvedValue(null);

    await expect(obterLocalizacaoAsync()).rejects.toThrow(
      'Não foi possível obter a localização atual'
    );
  });

  it('deve obter as coordenadas com precisão padrão 0 se coords.accuracy for ausente', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    mockGetCurrentPositionAsync.mockResolvedValue({
      coords: {
        latitude: -19.922736,
        longitude: -43.945094,
        accuracy: undefined
      }
    });

    const location = await obterLocalizacaoAsync();
    expect(location.precisao).toBe(0);
  });
});
