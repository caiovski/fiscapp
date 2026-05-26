## ADDED Requirements

### Requirement: Permissão de Localização Geográfica
O aplicativo DEVE obter permissões explícitas de localização do sistema operacional para coletar coordenadas precisas (latitude, longitude e precisão/accuracy).

#### Scenario: Permissão de localização concedida com sucesso
- **DADO** que o usuário inicia o fluxo de mapeamento de danos
- **QUANDO** o sistema solicita a permissão de geolocalização e o usuário concede acesso "Durante o uso do app" ou "Sempre"
- **ENTÃO** o aplicativo DEVE iniciar o serviço de localização geográfica do dispositivo de forma silenciosa

#### Scenario: Recusa de permissão de geolocalização pelo usuário
- **DADO** que o usuário inicia o fluxo de mapeamento de danos
- **QUANDO** o sistema solicita a permissão de geolocalização e o usuário recusa o acesso
- **ENTÃO** o aplicativo DEVE exibir um aviso informando que os registros de danos serão cadastrados sem as coordenadas geográficas exatas e desabilitar os recursos espaciais automáticos

### Requirement: Coleta Espacial Assíncrona e Precisão
O aplicativo MUST obter de forma assíncrona a latitude, longitude e a precisão (accuracy) em metros utilizando o sistema de coordenadas do GPS. Esta coleta DEVE ocorrer em segundo plano, sem causar travamentos na interface de captura da câmera (UI).

#### Scenario: Captura de coordenadas GPS com sucesso em segundo plano
- **DADO** que a tela de captura de danos está ativa com o preview da câmera operando suavemente
- **QUANDO** a geolocalização é consultada em segundo plano
- **ENTÃO** o aplicativo DEVE obter a latitude, longitude e precisão sem congelar a tela de prévia da câmera e associar essas informações ao registro atual de danos de forma não-bloqueante
