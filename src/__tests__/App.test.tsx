import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import App from '../../App';
import * as dbService from '../db/dbService';

// Controla o retorno do mock da câmera dinamicamente por teste
let mockPhotoUriToReturn: string | null = 'file:///tmp/mock-photo.jpg';

// Mock do componente CameraViewComponent
jest.mock('../components/CameraViewComponent', () => {
  const React = require('react');
  const { TouchableOpacity, Text, View } = require('react-native');
  return jest.fn().mockImplementation(({ onPhotoCaptured, onCancel }) => {
    return (
      <View testID="camera-view">
        <TouchableOpacity onPress={() => onPhotoCaptured(mockPhotoUriToReturn)}>
          <Text>Tirar Foto</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onCancel}>
          <Text>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  });
});

// Mock dos serviços de banco de dados
jest.spyOn(dbService, 'initDb').mockImplementation(() => {});
jest.spyOn(dbService, 'listarDanosCompletos').mockResolvedValue([]);
const mockInserirDanoCompleto = jest.spyOn(dbService, 'inserirDanoCompleto').mockResolvedValue({} as any);

describe('Fluxo Principal do App - UI/UX & Salvamento Instantâneo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPhotoUriToReturn = 'file:///tmp/mock-photo.jpg'; // Reseta para o valor padrão
  });

  it('deve renderizar a tela inicial com a lista e o botão para registrar novo dano', async () => {
    const { getByText } = render(<App />);

    // Aguarda a resolução das promessas assíncronas iniciais para evitar avisos do act(...)
    await waitFor(() => {
      expect(getByText(/Fiscalização de Rodovias/i)).toBeTruthy();
    });

    // Deve exibir o botão para registrar nova ocorrência
    const registerButton = getByText(/Mapear Novo Dano/i);
    expect(registerButton).toBeTruthy();
  });

  it('deve navegar para a tela de registro de danos e realizar o salvamento em 0ms sem spinners obstrutivos', async () => {
    const { getByText, getByPlaceholderText, queryByTestId, getByTestId } = render(<App />);

    // Aguarda a resolução das promessas assíncronas iniciais para evitar avisos do act(...)
    await waitFor(() => {
      expect(getByText(/Fiscalização de Rodovias/i)).toBeTruthy();
    });

    // 1. Clica no botão "Mapear Novo Dano"
    fireEvent.press(getByText(/Mapear Novo Dano/i));

    // 2. Simulamos a câmera ativa na tela de captura
    expect(getByTestId('camera-view')).toBeTruthy();

    // 3. Tiramos a foto fictícia
    fireEvent.press(getByText(/Tirar Foto/i));

    // 4. Aguardamos a exibição do formulário de preenchimento
    await waitFor(() => {
      expect(getByPlaceholderText(/Descrição do buraco ou deslizamento/i)).toBeTruthy();
    });

    // 5. Preenchemos a descrição
    const input = getByPlaceholderText(/Descrição do buraco ou deslizamento/i);
    fireEvent.changeText(input, 'Deslizamento leve de terra cobrindo meia pista');

    // 6. Clicamos no botão de confirmação "Gravar Ocorrência"
    const saveButton = getByText(/Gravar Ocorrência/i);
    
    // Dispara a gravação local instantânea
    fireEvent.press(saveButton);

    // 7. Garante que NÃO existiu nenhuma tela ou spinner de bloqueio ('loading-indicator')
    expect(queryByTestId('loading-indicator')).toBeNull();

    // 8. Confirma se o serviço de banco de dados local foi chamado
    expect(mockInserirDanoCompleto).toHaveBeenCalled();

    // 9. Aguarda voltar para a tela inicial
    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });
  });

  it('deve lidar com erro ao carregar lista de danos', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(dbService, 'listarDanosCompletos').mockRejectedValueOnce(new Error('Falha no DB'));
    
    render(<App />);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao listar danos:', expect.any(Error));
    });
    consoleSpy.mockRestore();
  });

  it('deve renderizar a lista de danos cadastrados com e sem coordenadas', async () => {
    const mockDanosList = [
      {
        id: '1',
        descricao: 'Buraco Grande',
        dataCriacao: new Date().toISOString(),
        evidencias: [{ id: 'evid-1', uriFotoLocal: 'file:///image.jpg' }],
        coordenadas: { id: 'coord-1', latitude: -19.922, longitude: -43.945, precisao: 5.0 }
      },
      {
        id: '2',
        descricao: 'Buraco Sem GPS',
        dataCriacao: new Date().toISOString(),
        evidencias: [],
        coordenadas: { id: 'coord-2', latitude: 0, longitude: 0, precisao: 0 }
      }
    ];

    jest.spyOn(dbService, 'listarDanosCompletos').mockResolvedValue(mockDanosList);
    const mockDeletarDano = jest.spyOn(dbService, 'deletarDano').mockResolvedValue(undefined as any);

    const { getByText, getAllByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Buraco Grande')).toBeTruthy();
    });

    expect(getByText('Buraco Sem GPS')).toBeTruthy();
    expect(getByText('GPS: -19.92200, -43.94500')).toBeTruthy();
    expect(getByText('Precisão: 5.0m')).toBeTruthy();
    expect(getByText('Coordenadas não registradas')).toBeTruthy();

    // Test delete damage button
    const deleteButtons = getAllByText('Excluir');
    fireEvent.press(deleteButtons[0]);

    await waitFor(() => {
      expect(mockDeletarDano).toHaveBeenCalledWith('1');
    });
  });

  it('deve permitir cancelar a criação de dano e voltar para a home', async () => {
    jest.spyOn(dbService, 'listarDanosCompletos').mockResolvedValue([]);
    const { getByText, getByPlaceholderText } = render(<App />);

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });

    // 1. Clica em Mapear Novo Dano
    fireEvent.press(getByText(/Mapear Novo Dano/i));

    // 2. Tira Foto
    fireEvent.press(getByText(/Tirar Foto/i));

    // 3. Aguarda formulário
    await waitFor(() => {
      expect(getByPlaceholderText(/Descrição do buraco ou deslizamento/i)).toBeTruthy();
    });

    // 4. Clicar em Descartar
    fireEvent.press(getByText('Descartar'));

    // 5. Verifica se voltou para a Home
    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });
  });

  it('deve permitir cancelar a câmera e voltar para a home', async () => {
    const { getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/Mapear Novo Dano/i));
    
    // Na tela da câmera, clica no botão "Voltar"
    fireEvent.press(getByText('Voltar'));

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });
  });

  it('deve validar descrição vazia ao tentar gravar ocorrência', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByText, getByPlaceholderText } = render(<App />);

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/Mapear Novo Dano/i));
    fireEvent.press(getByText(/Tirar Foto/i));

    await waitFor(() => {
      expect(getByPlaceholderText(/Descrição do buraco ou deslizamento/i)).toBeTruthy();
    });

    const saveButton = getByText(/Gravar Ocorrência/i);
    fireEvent.press(saveButton);

    expect(alertSpy).toHaveBeenCalledWith('Atenção', 'Por favor, insira uma breve descrição do dano.');
    alertSpy.mockRestore();
  });

  it('deve exibir alerta de erro caso a persistência falhe', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    mockInserirDanoCompleto.mockRejectedValueOnce(new Error('Falha na gravação'));

    const { getByText, getByPlaceholderText } = render(<App />);

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/Mapear Novo Dano/i));
    fireEvent.press(getByText(/Tirar Foto/i));

    await waitFor(() => {
      expect(getByPlaceholderText(/Descrição do buraco ou deslizamento/i)).toBeTruthy();
    });

    fireEvent.changeText(getByPlaceholderText(/Descrição do buraco ou deslizamento/i), 'Buraco');
    fireEvent.press(getByText(/Gravar Ocorrência/i));

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao gravar dano:', expect.any(Error));
      expect(alertSpy).toHaveBeenCalledWith('Erro', 'Não foi possível salvar o registro localmente.');
    });

    consoleSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('deve lidar com erro ao deletar registro', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const mockDanosList = [
      {
        id: '1',
        descricao: 'Buraco Grande',
        dataCriacao: new Date().toISOString(),
        evidencias: [{ id: 'evid-1', uriFotoLocal: 'file:///image.jpg' }],
        coordenadas: { id: 'coord-1', latitude: -19.922, longitude: -43.945, precisao: 5.0 }
      }
    ];

    jest.spyOn(dbService, 'listarDanosCompletos').mockResolvedValue(mockDanosList);
    const mockDeletarDano = jest.spyOn(dbService, 'deletarDano').mockRejectedValueOnce(new Error('Erro Delete'));

    const { getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Buraco Grande')).toBeTruthy();
    });

    fireEvent.press(getByText('Excluir'));

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao deletar registro:', expect.any(Error));
    });

    consoleSpy.mockRestore();
  });

  it('deve lidar com erro ao inicializar o banco de dados', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(dbService, 'initDb').mockImplementationOnce(() => {
      throw new Error('Falha no initDb');
    });

    render(<App />);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao inicializar DB:', expect.any(Error));
    });

    consoleSpy.mockRestore();
  });

  it('deve lidar com erro silencioso do GPS', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const mockObterLocalizacaoAsync = jest.spyOn(require('../services/locationService'), 'obterLocalizacaoAsync');
    mockObterLocalizacaoAsync.mockRejectedValueOnce(new Error('GPS Error'));

    const { getByText, getByPlaceholderText } = render(<App />);

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/Mapear Novo Dano/i));
    fireEvent.press(getByText(/Tirar Foto/i));

    await waitFor(() => {
      expect(getByPlaceholderText(/Descrição do buraco ou deslizamento/i)).toBeTruthy();
    });

    // O status do GPS deve mostrar erro
    expect(getByText('GPS Indisponível (Sem Coordenadas)')).toBeTruthy();
    expect(consoleSpy).toHaveBeenCalledWith('Erro ao obter localização:', expect.any(Error));

    // Preenche a descrição e grava ocorrência para cobrir o fallback de coordenadas vazias (linha 104)
    fireEvent.changeText(getByPlaceholderText(/Descrição do buraco ou deslizamento/i), 'Buraco sem GPS');
    fireEvent.press(getByText(/Gravar Ocorrência/i));

    await waitFor(() => {
      expect(mockInserirDanoCompleto).toHaveBeenCalled();
    });

    consoleSpy.mockRestore();
    mockObterLocalizacaoAsync.mockRestore();
  });

  it('deve validar foto vazia ao tentar gravar ocorrência', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    mockPhotoUriToReturn = null; // Força retorno nulo da foto

    const { getByText, getByPlaceholderText } = render(<App />);

    await waitFor(() => {
      expect(getByText(/Mapear Novo Dano/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/Mapear Novo Dano/i));
    fireEvent.press(getByText(/Tirar Foto/i)); // Chama onPhotoCaptured(null)

    await waitFor(() => {
      expect(getByPlaceholderText(/Descrição do buraco ou deslizamento/i)).toBeTruthy();
    });

    const input = getByPlaceholderText(/Descrição do buraco ou deslizamento/i);
    fireEvent.changeText(input, 'Buraco sem foto');

    const saveButton = getByText(/Gravar Ocorrência/i);
    fireEvent.press(saveButton);

    expect(alertSpy).toHaveBeenCalledWith('Erro', 'Nenhuma foto da evidência encontrada.');
    alertSpy.mockRestore();
  });
});
