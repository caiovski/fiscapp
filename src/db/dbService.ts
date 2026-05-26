import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import * as schema from './schema';
import { eq } from 'drizzle-orm';

let expoDb: any = null;
let db: any = null;

export function getDb() {
  if (!db) {
    // Abre a conexão habilitando o modo WAL na inicialização
    expoDb = SQLite.openDatabaseSync('rodovias.db');
    expoDb.execSync('PRAGMA journal_mode = WAL;');
    
    // Inicializa o Drizzle
    db = drizzle(expoDb, { schema });
  }
  return db;
}

export function getRawDb() {
  if (!expoDb) {
    getDb();
  }
  return expoDb;
}

// Inicializa as tabelas localmente caso não existam (migração manual leve e rápida)
export function initDb() {
  const sqlite = getRawDb();
  sqlite.execSync(`
    CREATE TABLE IF NOT EXISTS dano_rodovia (
      id TEXT PRIMARY KEY NOT NULL,
      descricao TEXT NOT NULL,
      data_criacao TEXT NOT NULL
    );
  `);
  sqlite.execSync(`
    CREATE TABLE IF NOT EXISTS evidencia_dano (
      id TEXT PRIMARY KEY NOT NULL,
      dano_id TEXT NOT NULL REFERENCES dano_rodovia(id) ON DELETE CASCADE,
      uri_foto_local TEXT NOT NULL
    );
  `);
  sqlite.execSync(`
    CREATE TABLE IF NOT EXISTS coordenada_buraco (
      id TEXT PRIMARY KEY NOT NULL,
      dano_id TEXT NOT NULL REFERENCES dano_rodovia(id) ON DELETE CASCADE,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      precisao REAL NOT NULL
    );
  `);
}

export interface DanoInput {
  id: string;
  descricao: string;
  dataCriacao: string;
}

export interface EvidenciaInput {
  id: string;
  uriFotoLocal: string;
}

export interface CoordenadaInput {
  id: string;
  latitude: number;
  longitude: number;
  precisao: number;
}

export async function inserirDanoCompleto(
  dano: DanoInput,
  evidencia: EvidenciaInput,
  coordenada: CoordenadaInput
) {
  const database = getDb();
  
  // Transação atômica do Drizzle
  return await database.transaction(async (tx: any) => {
    await tx.insert(schema.danoRodovia).values({
      id: dano.id,
      descricao: dano.descricao,
      dataCriacao: dano.dataCriacao
    });

    await tx.insert(schema.evidenciaDano).values({
      id: evidencia.id,
      danoId: dano.id,
      uriFotoLocal: evidencia.uriFotoLocal
    });

    await tx.insert(schema.coordenadaBuraco).values({
      id: coordenada.id,
      danoId: dano.id,
      latitude: coordenada.latitude,
      longitude: coordenada.longitude,
      precisao: coordenada.precisao
    });
  });
}

export async function listarDanosCompletos() {
  const database = getDb();
  
  // Busca relacional de todos os danos com suas evidências e coordenadas
  const danos = await database.select().from(schema.danoRodovia).all();
  
  const result = [];
  for (const d of danos) {
    const evidencias = await database
      .select()
      .from(schema.evidenciaDano)
      .where(eq(schema.evidenciaDano.danoId, d.id))
      .all();
      
    const coordenadas = await database
      .select()
      .from(schema.coordenadaBuraco)
      .where(eq(schema.coordenadaBuraco.danoId, d.id))
      .all();
      
    result.push({
      ...d,
      evidencias,
      coordenadas: coordenadas[0] || null
    });
  }
  
  return result;
}

export async function deletarDano(id: string) {
  const database = getDb();
  await database.delete(schema.danoRodovia).where(eq(schema.danoRodovia.id, id));
}
