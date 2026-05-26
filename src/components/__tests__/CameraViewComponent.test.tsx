import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import CameraViewComponent from '../CameraViewComponent';
import { useCameraPermissions, CameraView } from 'expo-camera';

// Garante que o useCameraPermissions mockado possa ser alterado por teste
const mockUseCameraPermissions = useCameraPermissions as jest.Mock;

describe('Componente de Câmera - CameraViewComponent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (CameraView as any).shouldAttachRef = true; // Reseta o comportamento do ref
  });

  it('deve exibir mensagem de carregamento se a permissão for nula', () => {
    mockUseCameraPermissions.mockReturnValue([
      null,
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    const { getByText } = render(<CameraViewComponent onPhotoCaptured={jest.fn()} onCancel={jest.fn()} />);
    expect(getByText(/Solicitando permissão de câmera/i)).toBeTruthy();
  });

  it('deve exibir mensagem de carregamento ou solicitação se a permissão estiver pendente', () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: false, canAskAgain: true, status: 'undetermined' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    const { getByText } = render(<CameraViewComponent onPhotoCaptured={jest.fn()} onCancel={jest.fn()} />);
    
    // Verifica se existe texto informando sobre a permissão
    expect(getByText(/Solicitando permissão de câmera/i)).toBeTruthy();
  });

  it('deve exibir o preview da câmera se a permissão foi concedida', () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: true, canAskAgain: true, status: 'granted' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    const { getByTestId } = render(<CameraViewComponent onPhotoCaptured={jest.fn()} onCancel={jest.fn()} />);

    // Verifica se o preview da câmera está renderizado
    expect(getByTestId('camera-view')).toBeTruthy();
  });

  it('deve acionar o callback onPhotoCaptured com a URI local após tirar a foto', async () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: true, canAskAgain: true, status: 'granted' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    const mockOnPhotoCaptured = jest.fn();
    const { getByText } = render(
      <CameraViewComponent onPhotoCaptured={mockOnPhotoCaptured} onCancel={jest.fn()} />
    );

    // Clica no botão de captura "Tirar Foto"
    const captureButton = getByText(/Tirar Foto/i);
    await act(async () => {
      fireEvent.press(captureButton);
    });

    await waitFor(() => {
      expect(mockOnPhotoCaptured).toHaveBeenCalledWith('file:///tmp/mock-photo.jpg');
    });
  });

  it('deve lidar silenciosamente com erro ao capturar foto', async () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: true, canAskAgain: true, status: 'granted' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    // Mock do takePictureAsync para rejeitar
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const mockTakePictureAsync = (CameraView as any).takePictureAsync;
    mockTakePictureAsync.mockRejectedValueOnce(new Error('Falha ao tirar foto'));

    const { getByText } = render(
      <CameraViewComponent onPhotoCaptured={jest.fn()} onCancel={jest.fn()} />
    );

    const captureButton = getByText(/Tirar Foto/i);
    await act(async () => {
      fireEvent.press(captureButton);
    });

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao capturar foto local:', expect.any(Error));
    });
    consoleSpy.mockRestore();
  });

  it('deve lidar se a foto ou uri retornada for nula', async () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: true, canAskAgain: true, status: 'granted' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    const mockTakePictureAsync = (CameraView as any).takePictureAsync;
    mockTakePictureAsync.mockResolvedValueOnce(null);

    const mockOnPhotoCaptured = jest.fn();
    const { getByText } = render(
      <CameraViewComponent onPhotoCaptured={mockOnPhotoCaptured} onCancel={jest.fn()} />
    );

    const captureButton = getByText(/Tirar Foto/i);
    await act(async () => {
      fireEvent.press(captureButton);
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(mockOnPhotoCaptured).not.toHaveBeenCalled();

    // Caso 2: photo com uri null
    mockTakePictureAsync.mockResolvedValueOnce({ uri: null });
    await act(async () => {
      fireEvent.press(captureButton);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(mockOnPhotoCaptured).not.toHaveBeenCalled();
  });

  it('deve ignorar novos cliques enquanto estiver tirando foto', async () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: true, canAskAgain: true, status: 'granted' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    const mockTakePictureAsync = (CameraView as any).takePictureAsync;
    let resolvePromise: any;
    const pendingPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });
    mockTakePictureAsync.mockReturnValueOnce(pendingPromise);

    const mockOnPhotoCaptured = jest.fn();
    const { getByTestId } = render(
      <CameraViewComponent onPhotoCaptured={mockOnPhotoCaptured} onCancel={jest.fn()} />
    );

    const captureButton = getByTestId('capture-button');
    
    // Primeiro clique: inicia a captura
    fireEvent.press(captureButton);
    
    // Aguarda um pequeno tick para React registrar o estado isCapturing = true e re-renderizar
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    // Re-query o botão atualizado (onde isCapturing é true e onPress tem o closure atualizado)
    const captureButtonNew = getByTestId('capture-button');
    // Segundo clique: deve ser ignorado porque isCapturing já é true
    fireEvent.press(captureButtonNew);

    // Resolve a captura fora do act para agendar o microtask, depois flushes no act
    resolvePromise({ uri: 'file:///tmp/mock-photo.jpg' });

    await act(async () => {
      await pendingPromise;
      await new Promise((r) => setTimeout(r, 50));
    });

    // Deve ter chamado o onPhotoCaptured apenas 1 vez (o segundo clique foi ignorado)
    await waitFor(() => {
      expect(mockOnPhotoCaptured).toHaveBeenCalledTimes(1);
    });
  });

  it('deve ignorar clique se a cameraRef for nula', async () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: true, canAskAgain: true, status: 'granted' },
      jest.fn().mockResolvedValue({ granted: true })
    ]);

    // Configura o mock do Drizzle/SQLite para não acoplar a ref
    (CameraView as any).shouldAttachRef = false;

    const mockOnPhotoCaptured = jest.fn();
    const { getByText } = render(
      <CameraViewComponent onPhotoCaptured={mockOnPhotoCaptured} onCancel={jest.fn()} />
    );

    const captureButton = getByText(/Tirar Foto/i);
    fireEvent.press(captureButton);

    // Como cameraRef.current é null, handleCapture deve retornar imediatamente sem chamar nada
    await new Promise((r) => setTimeout(r, 50));
    expect(mockOnPhotoCaptured).not.toHaveBeenCalled();
  });

  it('deve exibir mensagem explicativa caso a permissão seja negada', () => {
    mockUseCameraPermissions.mockReturnValue([
      { granted: false, canAskAgain: false, status: 'denied' },
      jest.fn().mockResolvedValue({ granted: false })
    ]);

    const { getByText } = render(<CameraViewComponent onPhotoCaptured={jest.fn()} onCancel={jest.fn()} />);

    // Verifica se exibe a mensagem de aviso de permissão negada
    expect(getByText(/A permissão de câmera é necessária para registrar danos/i)).toBeTruthy();
  });
});
