import { Client, Statement, CollectionStatus } from '../types';
import { MOCK_CLIENTS, MOCK_STATEMENTS } from '../constants';

// Atualizado para v4 para forçar a limpeza dos dados antigos e remover mocks persistentes
const CLIENTS_KEY = 'app_clients_db_v4';
const STATEMENTS_KEY = 'app_statements_db_v4';

// --- CLIENTES ---

export const getStoredClients = (): Client[] => {
    try {
        const stored = localStorage.getItem(CLIENTS_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Erro ao ler clientes do storage", e);
    }
    return MOCK_CLIENTS;
};

export const saveStoredClients = (clients: Client[]) => {
    try {
        localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    } catch (e) {
        console.error("Erro ao salvar clientes", e);
    }
};

// --- EXTRATOS (RESULTADOS) ---

// Retorna todos os extratos já salvos (histórico completo)
export const getAllStoredStatements = (): Statement[] => {
    try {
        const stored = localStorage.getItem(STATEMENTS_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Erro ao ler extratos do storage", e);
    }
    return [];
};

// Salva ou atualiza um extrato específico no "banco de dados"
export const saveStatementToStorage = (statement: Statement) => {
    try {
        const allStored = getAllStoredStatements();
        const index = allStored.findIndex(s => s.id === statement.id);
        
        let newStored;
        if (index >= 0) {
            newStored = [...allStored];
            newStored[index] = statement;
        } else {
            newStored = [...allStored, statement];
        }
        
        localStorage.setItem(STATEMENTS_KEY, JSON.stringify(newStored));
    } catch (e) {
        console.error("Erro ao salvar extrato", e);
    }
};