### Tema 1: Fiscalização de Danos em Rodovias (Infraestrutura de Transportes)


## Contexto: Inspetores do Departamento de Estradas precisam mapear buracos e deslizamentos em rodovias estaduais remotas, onde o sinal de celular é inexistente. A coleta de dados não pode parar por falta de rede.

## Especificação e Modelagem do Domínio: O aluno deve usar IA para modelar um banco relacional local usando Drizzle ORM. As entidades devem incluir DanoRodovia (com IDs soberanos gerados via UUID v4/7 no cliente), EvidenciaDano (armazenando o caminho absoluto do arquivo da foto) e CoordenadaBuraco.

## Fluxo de Captura Visual: Utilizando o expo-camera, o app deve solicitar permissões explícitas. Ao tirar a foto do buraco, o sistema deve ignorar upload imediato e apenas extrair a uri local gerada no sistema de arquivos do aparelho.

## Contexto Espacial: Capturar a latitude, longitude e a precisão (accuracy) em metros utilizando o sistema de coordenadas. A coleta da localização deve ocorrer em segundo plano, sem travar a interface da captura.

## Persistência Local: Utilizar expo-sqlite ativando o modo WAL (Write-Ahead Logging) para permitir leituras e escritas concorrentes. O salvamento deve ser instantâneo (0ms de espera para o usuário), sem telas de carregamento (spinners) bloqueando o app à espera de internet.

## Qualidade do Código e Testes Unitários: Com o auxílio da IA, criar testes usando Jest e @testing-library/react-native com foco no comportamento. O teste deve "mockar" a câmera e o GPS e garantir que a inserção local ocorre perfeitamente.

## Execução e Validação: O aluno deve executar o app no expo, colocá-lo em Modo Avião, registrar 3 danos fictícios com fotos e apresentar os registros gravados no banco de dados local utilizando o console.