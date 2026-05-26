import { initDb, inserirDanoCompleto, listarDanosCompletos, deletarDano, getRawDb, getDb } from '../dbService';
import * as SQLite from 'expo-sqlite';
import * as schema from '../schema';

describe('Banco de Dados Local - SQLite WAL & Drizzle ORM', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve inicializar o banco de dados e criar as tabelas com suporte a WAL', () => {
    initDb();
    const rawDb = getRawDb();

    // Verifica se habilitou o modo WAL (Write-Ahead Logging)
    expect(rawDb.execSync).toHaveBeenCalledWith('PRAGMA journal_mode = WAL;');

    // Verifica se criou as tabelas relacionais locais
    expect(rawDb.execSync).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS dano_rodovia')
    );
    expect(rawDb.execSync).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS evidencia_dano')
    );
    expect(rawDb.execSync).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS coordenada_buraco')
    );
  });

  it('deve realizar a inserção atômica de um dano completo com foto e coordenadas', async () => {
    initDb();

    const mockDano = {
      id: 'dano-uuid-v7',
      descricao: 'Buraco profundo na pista da direita',
      dataCriacao: new Date().toISOString()
    };

    const mockEvidencia = {
      id: 'evidencia-uuid-v7',
      uriFotoLocal: 'file:///data/user/0/host/cache/Camera/photo.jpg'
    };

    const mockCoordenada = {
      id: 'coordenada-uuid-v7',
      latitude: -19.922736,
      longitude: -43.945094,
      precisao: 4.8
    };

    const db = getDb();
    const transactionSpy = jest.spyOn(db, 'transaction');

    // Executa a transação local instantânea
    await expect(
      inserirDanoCompleto(mockDano, mockEvidencia, mockCoordenada)
    ).resolves.not.toThrow();

    // Como o expo-sqlite está mockado no Jest, verificamos se a transação do Drizzle foi disparada
    expect(transactionSpy).toHaveBeenCalled();
  });

  it('deve listar danos completos com sucesso', async () => {
    initDb();
    const rawDb = getRawDb();

    const mockDanoRow = { id: 'dano-1', descricao: 'Buraco', data_criacao: '2026' };
    const mockEvidenciaRow = { id: 'evid-1', dano_id: 'dano-1', uri_foto_local: 'photo' };
    const mockCoordenadaRow = { id: 'coord-1', dano_id: 'dano-1', latitude: 1, longitude: 2, precisao: 3 };

    // Mock prepareSync
    jest.spyOn(rawDb, 'prepareSync').mockImplementation((sql: any) => {
      return {
        executeSync: jest.fn().mockReturnValue({
          getAllSync: jest.fn().mockReturnValue([]),
          getFirstSync: jest.fn().mockReturnValue(null)
        }),
        executeForRawResultSync: jest.fn().mockImplementation((params) => {
          let rows: any[] = [];
          if (sql.includes('dano_rodovia')) {
            rows = [
              [mockDanoRow.id, mockDanoRow.descricao, mockDanoRow.data_criacao],
              ['dano-2', 'Deslizamento sem coordenadas', '2026']
            ];
          } else if (sql.includes('evidencia_dano')) {
            if (params && params[0] === 'dano-1') {
              rows = [[mockEvidenciaRow.id, mockEvidenciaRow.dano_id, mockEvidenciaRow.uri_foto_local]];
            }
          } else if (sql.includes('coordenada_buraco')) {
            if (params && params[0] === 'dano-1') {
              rows = [[mockCoordenadaRow.id, mockCoordenadaRow.dano_id, mockCoordenadaRow.latitude, mockCoordenadaRow.longitude, mockCoordenadaRow.precisao]];
            }
          }
          return {
            getAllSync: () => rows,
            [Symbol.iterator]: function* () {
              for (const row of rows) {
                yield row;
              }
            }
          };
        }),
        finalizeSync: jest.fn().mockReturnValue({})
      } as any;
    });

    const result = await listarDanosCompletos();
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      id: 'dano-1',
      descricao: 'Buraco',
      dataCriacao: '2026',
      evidencias: [{ id: 'evid-1', danoId: 'dano-1', uriFotoLocal: 'photo' }],
      coordenadas: { id: 'coord-1', danoId: 'dano-1', latitude: 1, longitude: 2, precisao: 3 }
    });
    expect(result[1]).toEqual({
      id: 'dano-2',
      descricao: 'Deslizamento sem coordenadas',
      dataCriacao: '2026',
      evidencias: [],
      coordenadas: null
    });
  });

  it('deve deletar um dano com sucesso', async () => {
    initDb();
    await expect(deletarDano('dano-1')).resolves.not.toThrow();
  });

  it('deve executar todas as funções de referencia dos relacionamentos no schema para fins de cobertura de testes', () => {
    const tables = [schema.evidenciaDano, schema.coordenadaBuraco];
    for (const table of tables) {
      const fks = (table as any)[Symbol.for('drizzle:SQLiteInlineForeignKeys')];
      expect(fks).toBeDefined();
      if (fks) {
        for (const fk of fks) {
          expect(typeof fk.reference).toBe('function');
          const resultRef = fk.reference();
          expect(resultRef).toBeDefined();
        }
      }
    }
  });
});
