import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

interface CameraViewComponentProps {
  onPhotoCaptured: (uri: string) => void;
  onCancel: () => void;
}

export default function CameraViewComponent({ onPhotoCaptured, onCancel }: CameraViewComponentProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  // Solicita permissão se ainda não foi decidida
  useEffect(() => {
    if (permission && !permission.granted && permission.status === 'undetermined') {
      requestPermission();
    }
  }, [permission]);

  if (!permission) {
    // Permissão ainda carregando
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.text}>Solicitando permissão de câmera...</Text>
      </View>
    );
  }

  if (permission.status === 'undetermined') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.text}>Solicitando permissão de câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    // Permissão negada
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          A permissão de câmera é necessária para registrar danos.
        </Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Conceder Permissão</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onCancel}>
          <Text style={styles.buttonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleCapture = async () => {
    if (cameraRef.current && !isCapturing) {
      try {
        setIsCapturing(true);
        // Tira foto e extrai a URI local sem enviar para rede
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          skipProcessing: true
        });
        if (photo && photo.uri) {
          onPhotoCaptured(photo.uri);
        }
      } catch (error) {
        console.error('Erro ao capturar foto local:', error);
      } finally {
        setIsCapturing(false);
      }
    }
  };

  return (
    <View style={styles.cameraContainer}>
      <CameraView ref={cameraRef} style={styles.camera} testID="camera-view">
        <View style={styles.overlayContainer}>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.captureButton, styles.secondaryButton]} onPress={onCancel}>
              <Text style={styles.secondaryButtonText}>Voltar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity testID="capture-button" style={styles.captureButton} onPress={handleCapture} disabled={isCapturing}>
              {isCapturing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.captureButtonText}>Tirar Foto</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000'
  },
  camera: {
    flex: 1
  },
  text: {
    marginTop: 10,
    fontSize: 16,
    color: '#fff'
  },
  errorText: {
    fontSize: 16,
    color: '#ff6b6b',
    textAlign: 'center',
    marginBottom: 20
  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
    width: '80%'
  },
  cancelButton: {
    backgroundColor: '#4a4a4a'
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  overlayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 40
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  captureButton: {
    backgroundColor: '#ff3b30',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    minWidth: 140,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  secondaryButton: {
    backgroundColor: '#ffffffdd'
  },
  secondaryButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
