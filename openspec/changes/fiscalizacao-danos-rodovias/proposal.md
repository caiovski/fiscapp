## Why

Inspetores do Departamento de Estradas precisam mapear buracos e deslizamentos em rodovias estaduais remotas, onde o sinal de celular é inexistente. Atualmente, a falta de conectividade impede o registro imediato das ocorrências. Esta mudança resolve esse problema implementando uma solução totalmente offline-first, permitindo que a coleta e o armazenamento de danos não parem por falta de rede.

## What Changes

- **Captura Visual Offline**: Implementação do fluxo de captura usando `expo-camera` salvando a foto localmente no sistema de arquivos do dispositivo, sem realizar uploads imediatos.
- **Contexto Espacial em Segundo Plano**: Coleta automatizada de latitude, longitude e precisão (accuracy) em metros sem interferir ou travar a interface de usuário (UI).
- **Persistência Relacional Local Instantânea**: Modelagem de dados locais com Drizzle ORM sobre `expo-sqlite` utilizando o modo WAL (Write-Ahead Logging). O salvamento é instantâneo (0ms de espera), sem telas de carregamento obstrutivas.
- **Permissões de Hardware**: Solicitação explícita de permissão para Câmera e Localização.

## Capabilities

### New Capabilities
- `captura-danos`: Fluxo completo de captura visual e armazenamento de danos em rodovias offline.
- `geolocalizacao-danos`: Captura assíncrona em segundo plano de coordenadas geográficas e precisão do GPS.
- `persistencia-local`: Armazenamento relacional local com Drizzle ORM e SQLite em modo WAL com IDs soberanos gerados via UUID no cliente.

### Modified Capabilities

## Impact

- **Dependências de Hardware**: Necessidade de permissões explícitas de `CAMERA` e `ACCESS_FINE_LOCATION` / `ACCESS_BACKGROUND_LOCATION`.
- **Bibliotecas Adicionadas**: `expo-camera`, `expo-location`, `expo-sqlite`, `drizzle-orm`.
- **Arquitetura de Dados**: Introdução do Drizzle ORM no projeto para gerenciar o esquema e migrações locais, além da geração de IDs UUID v4/v7 diretamente no cliente.

