// Mock do expo-camera
jest.mock('expo-camera', () => {
  const React = require('react');
  const { View } = require('react-native');

  const MockCameraView = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => {
      return MockCameraView.shouldAttachRef ? {
        takePictureAsync: (...args) => MockCameraView.takePictureAsync(...args)
      } : null;
    });
    return (
      <View testID="camera-view">
        {props.children}
      </View>
    );
  });
  MockCameraView.shouldAttachRef = true;
  MockCameraView.takePictureAsync = jest.fn().mockResolvedValue({ uri: 'file:///tmp/mock-photo.jpg' });

  return {
    CameraView: MockCameraView,
    useCameraPermissions: jest.fn().mockReturnValue([
      { granted: true, canAskAgain: true },
      jest.fn().mockResolvedValue({ granted: true })
    ]),
    Camera: {
      requestCameraPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
      getCameraPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
    }
  };
});

// Mock do expo-location
jest.mock('expo-location', () => {
  return {
    requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
    requestBackgroundPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
    getCurrentPositionAsync: jest.fn().mockResolvedValue({
      coords: {
        latitude: -19.922736,
        longitude: -43.945094,
        accuracy: 4.8
      }
    }),
    LocationAccuracy: {
      Balanced: 3,
      High: 4,
      Highest: 5
    }
  };
});

// Mock do expo-sqlite para ambiente de testes Jest
jest.mock('expo-sqlite', () => {
  const mockDb = {
    execSync: jest.fn().mockReturnValue([]),
    execAsync: jest.fn().mockResolvedValue([]),
    runSync: jest.fn().mockReturnValue({ changes: 1, lastInsertRowId: 1 }),
    runAsync: jest.fn().mockResolvedValue({ changes: 1, lastInsertRowId: 1 }),
    getFirstSync: jest.fn().mockReturnValue(null),
    getFirstAsync: jest.fn().mockResolvedValue(null),
    getAllSync: jest.fn().mockReturnValue([]),
    getAllAsync: jest.fn().mockResolvedValue([]),
    prepareSync: jest.fn().mockReturnValue({
      executeSync: jest.fn().mockReturnValue({
        getAllSync: jest.fn().mockReturnValue([]),
        getFirstSync: jest.fn().mockReturnValue(null)
      }),
      finalizeSync: jest.fn().mockReturnValue({})
    }),
    prepareAsync: jest.fn().mockResolvedValue({
      executeAsync: jest.fn().mockResolvedValue({
        getAllAsync: jest.fn().mockResolvedValue([]),
        getFirstAsync: jest.fn().mockResolvedValue(null)
      }),
      finalizeAsync: jest.fn().mockResolvedValue({})
    }),
    transactionAsync: jest.fn().mockImplementation(async (callback) => {
      const mockTx = {
        execAsync: jest.fn(),
        runAsync: jest.fn(),
        getFirstAsync: jest.fn(),
        getAllAsync: jest.fn()
      };
      return await callback(mockTx);
    })
  };

  return {
    openDatabaseSync: jest.fn().mockReturnValue(mockDb),
  };
});
