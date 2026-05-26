import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';

export const danoRodovia = sqliteTable('dano_rodovia', {
  id: text('id').primaryKey(), // UUID v4/v7 gerado no cliente
  descricao: text('descricao').notNull(),
  dataCriacao: text('data_criacao').notNull()
});

export const evidenciaDano = sqliteTable('evidencia_dano', {
  id: text('id').primaryKey(), // UUID v4/v7 gerado no cliente
  danoId: text('dano_id').references(() => danoRodovia.id, { onDelete: 'cascade' }).notNull(),
  uriFotoLocal: text('uri_foto_local').notNull() // Caminho absoluto da foto local
});

export const coordenadaBuraco = sqliteTable('coordenada_buraco', {
  id: text('id').primaryKey(), // UUID v4/v7 gerado no cliente
  danoId: text('dano_id').references(() => danoRodovia.id, { onDelete: 'cascade' }).notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  precisao: real('precisao').notNull() // Precisão em metros
});
