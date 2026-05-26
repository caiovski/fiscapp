import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import CameraViewComponent from './src/components/CameraViewComponent';
import {
  initDb,
  inserirDanoCompleto,
  listarDanosCompletos,
  deletarDano
} from './src/db/dbService';
import { obterLocalizacaoAsync, LocalizacaoResult } from './src/services/locationService';

// Função para geração de UUID soberano no cliente
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function App() {
  const [screen, setScreen] = useState<'home' | 'camera' | 'formulario'>('home');
  const [danos, setDanos] = useState<any[]>([]);
  
  // Estados do formulário
  const [descricao, setDescricao] = useState('');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [coordenadas, setCoordenadas] = useState<LocalizacaoResult | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'pendente' | 'sucesso' | 'erro'>('pendente');

  // Inicializa o Banco SQLite WAL local na montagem do app
  useEffect(() => {
    try {
      initDb();
      carregarDanos();
    } catch (error) {
      console.error('Erro ao inicializar DB:', error);
    }
  }, []);

  const carregarDanos = async () => {
    try {
      const lista = await listarDanosCompletos();
      setDanos(lista);
    } catch (error) {
      console.error('Erro ao listar danos:', error);
    }
  };

  const handleMapearNovoDano = () => {
    // Reseta estados do formulário
    setDescricao('');
    setFotoUri(null);
    setCoordenadas(null);
    setGpsStatus('pendente');
    
    // Inicia busca assíncrona de geolocalização em segundo plano imediatamente
    obterGeolocalizacaoSilenciosa();
    
    // Navega para a Câmera
    setScreen('camera');
  };

  const obterGeolocalizacaoSilenciosa = async () => {
    try {
      const loc = await obterLocalizacaoAsync();
      setCoordenadas(loc);
      setGpsStatus('sucesso');
    } catch (error) {
      console.warn('Erro ao obter localização:', error);
      setGpsStatus('erro');
    }
  };

  const handlePhotoCaptured = (uri: string) => {
    setFotoUri(uri);
    setScreen('formulario');
  };

  const handleConfirmarOcorrencia = async () => {
    if (!descricao.trim()) {
      Alert.alert('Atenção', 'Por favor, insira uma breve descrição do dano.');
      return;
    }

    if (!fotoUri) {
      Alert.alert('Erro', 'Nenhuma foto da evidência encontrada.');
      return;
    }

    // Geramos as coordenadas padrão fictícias se o GPS falhou ou está desligado
    // para não travar a operação offline do usuário (resiliência de hardware)
    const coordenadasFinais = coordenadas || {
      latitude: 0,
      longitude: 0,
      precisao: 0
    };

    const novoDanoId = generateUUID();
    
    const danoInput = {
      id: novoDanoId,
      descricao: descricao,
      dataCriacao: new Date().toISOString()
    };

    const evidenciaInput = {
      id: generateUUID(),
      uriFotoLocal: fotoUri
    };

    const coordenadaInput = {
      id: generateUUID(),
      latitude: coordenadasFinais.latitude,
      longitude: coordenadasFinais.longitude,
      precisao: coordenadasFinais.precisao
    };

    try {
      // PERSISTÊNCIA INSTANTÂNEA LOCAL (0ms de espera visual, sem spinner obstrutivo)
      await inserirDanoCompleto(danoInput, evidenciaInput, coordenadaInput);
      
      // Atualiza lista local
      await carregarDanos();
      
      // Retorna para a Home
      setScreen('home');
    } catch (error) {
      console.error('Erro ao gravar dano:', error);
      Alert.alert('Erro', 'Não foi possível salvar o registro localmente.');
    }
  };

  const handleDeleteDano = async (id: string) => {
    try {
      await deletarDano(id);
      carregarDanos();
    } catch (error) {
      console.error('Erro ao deletar registro:', error);
    }
  };

  if (screen === 'camera') {
    return (
      <CameraViewComponent
        onPhotoCaptured={handlePhotoCaptured}
        onCancel={() => setScreen('home')}
      />
    );
  }

  if (screen === 'formulario') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Detalhes do Dano</Text>
        </View>

        <View style={styles.formContent}>
          {/* Miniatura da Foto Capturada */}
          {fotoUri && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: fotoUri }} style={styles.previewImage} />
              <View style={styles.photoBadge}>
                <Text style={styles.photoBadgeText}>FOTO OFFLINE RETIDA</Text>
              </View>
            </View>
          )}

          {/* Status do GPS */}
          <View style={styles.gpsContainer}>
            <Text style={styles.label}>Localização (GPS):</Text>
            {gpsStatus === 'pendente' && (
              <View style={[styles.badge, styles.badgePendente]}>
                <ActivityIndicator size="small" color="#ff9500" style={{ marginRight: 6 }} />
                <Text style={styles.badgeTextPendente}>Buscando coordenadas...</Text>
              </View>
            )}
            {gpsStatus === 'sucesso' && coordenadas && (
              <View style={[styles.badge, styles.badgeSucesso]}>
                <Text style={styles.badgeTextSucesso}>
                  Precisão: {coordenadas.precisao.toFixed(1)}m (Lat: {coordenadas.latitude.toFixed(4)}, Lon: {coordenadas.longitude.toFixed(4)})
                </Text>
              </View>
            )}
            {gpsStatus === 'erro' && (
              <View style={[styles.badge, styles.badgeErro]}>
                <Text style={styles.badgeTextErro}>GPS Indisponível (Sem Coordenadas)</Text>
              </View>
            )}
          </View>

          {/* Input de Descrição */}
          <Text style={styles.label}>Descrição da Ocorrência:</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Descrição do buraco ou deslizamento..."
            placeholderTextColor="#888"
            value={descricao}
            onChangeText={setDescricao}
            multiline
            numberOfLines={4}
          />

          {/* Botões de Ação */}
          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmarOcorrencia}>
            <Text style={styles.confirmButtonText}>Gravar Ocorrência</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={() => setScreen('home')}>
            <Text style={styles.cancelButtonText}>Descartar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Fiscalização de Rodovias</Text>
        <Text style={styles.headerSubtitle}>Modo Offline-First Ativo</Text>
      </View>

      {/* Lista de Ocorrências Gravadas Localmente */}
      <FlatList
        data={danos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum buraco ou dano mapeado localmente.</Text>
            <Text style={styles.emptySubtext}>Os dados coletados offline serão salvos instantaneamente no SQLite.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const coord = item.coordenadas;
          const foto = item.evidencias?.[0];
          return (
            <View style={styles.card}>
              {foto && foto.uriFotoLocal && (
                <Image source={{ uri: foto.uriFotoLocal }} style={styles.cardImage} />
              )}
              <View style={styles.cardDetails}>
                <Text style={styles.cardDesc}>{item.descricao}</Text>
                
                {coord && coord.latitude !== 0 ? (
                  <View style={styles.cardCoordsContainer}>
                    <Text style={styles.cardCoords}>
                      GPS: {coord.latitude.toFixed(5)}, {coord.longitude.toFixed(5)}
                    </Text>
                    <Text style={styles.cardPrecision}>
                      Precisão: {coord.precisao.toFixed(1)}m
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.cardNoGps}>Coordenadas não registradas</Text>
                )}

                <Text style={styles.cardTime}>
                  Registrado em: {new Date(item.dataCriacao).toLocaleTimeString()}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteDano(item.id)}
              >
                <Text style={styles.deleteButtonText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Botão de Registro Flutuante Premium */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.floatingButton} onPress={handleMapearNovoDano}>
          <Text style={styles.floatingButtonText}>+ Mapear Novo Dano</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212', // Fundo Dark Moderno Premium
    paddingTop: 30
  },
  header: {
    padding: 20,
    backgroundColor: '#1e1e1e',
    borderBottomWidth: 1,
    borderBottomColor: '#2d2d2d',
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff'
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#ff9500',
    marginTop: 4,
    fontWeight: '600'
  },
  listContent: {
    padding: 16
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    fontWeight: '600'
  },
  emptySubtext: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    marginTop: 8
  },
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2d2d2d',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3
  },
  cardImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#2d2d2d'
  },
  cardDetails: {
    flex: 1
  },
  cardDesc: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4
  },
  cardCoordsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginRight: 8,
    marginBottom: 2
  },
  cardCoords: {
    fontSize: 12,
    color: '#ff9500',
    fontWeight: '500'
  },
  cardPrecision: {
    fontSize: 11,
    color: '#888'
  },
  cardNoGps: {
    fontSize: 12,
    color: '#ff453a',
    fontWeight: '500'
  },
  cardTime: {
    fontSize: 10,
    color: '#666',
    marginTop: 2
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#ff453a33',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ff453a88'
  },
  deleteButtonText: {
    color: '#ff453a',
    fontSize: 11,
    fontWeight: 'bold'
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'transparent'
  },
  floatingButton: {
    backgroundColor: '#ff9500', // Acento elétrico premium de rodovias
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ff9500',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6
  },
  floatingButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold'
  },
  formContent: {
    padding: 20,
    flex: 1
  },
  imageContainer: {
    height: 180,
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: '#2d2d2d',
    position: 'relative'
  },
  previewImage: {
    flex: 1
  },
  photoBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: '#34c759',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4
  },
  photoBadgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold'
  },
  gpsContainer: {
    marginBottom: 20
  },
  label: {
    fontSize: 14,
    color: '#aaa',
    fontWeight: '600',
    marginBottom: 8
  },
  badge: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  badgePendente: {
    backgroundColor: '#ff950022',
    borderWidth: 1,
    borderColor: '#ff950055'
  },
  badgeSucesso: {
    backgroundColor: '#34c75922',
    borderWidth: 1,
    borderColor: '#34c75955'
  },
  badgeErro: {
    backgroundColor: '#ff453a22',
    borderWidth: 1,
    borderColor: '#ff453a55'
  },
  badgeTextPendente: {
    color: '#ff9500',
    fontSize: 13,
    fontWeight: '500'
  },
  badgeTextSucesso: {
    color: '#34c759',
    fontSize: 13,
    fontWeight: '500'
  },
  badgeTextErro: {
    color: '#ff453a',
    fontSize: 13,
    fontWeight: '500'
  },
  textInput: {
    backgroundColor: '#1e1e1e',
    borderWidth: 1,
    borderColor: '#2d2d2d',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 15,
    textAlignVertical: 'top',
    marginBottom: 24,
    minHeight: 80
  },
  confirmButton: {
    backgroundColor: '#34c759',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12
  },
  confirmButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold'
  },
  cancelButton: {
    backgroundColor: '#4a4a4a',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center'
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600'
  }
});
