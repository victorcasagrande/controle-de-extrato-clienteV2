import { Client, Statement, CollectionStatus } from './types';

export const MOCK_CLIENTS: Client[] = [
    {
        id: 'client-1',
        name: 'Soluções de Tecnologia Ltda.',
        emails: ['faturamento@techsolutions.com', 'ceo@techsolutions.com'],
        accounts: [
            { id: 'acc-1-1', bankName: 'Banco do Brasil', accountNumber: '12345-6', agency: '0001' },
            { id: 'acc-1-2', bankName: 'Itaú', accountNumber: '98765-4', agency: '1234' },
        ],
    },
    {
        id: 'client-2',
        name: 'Mercado Comida Verde',
        emails: ['financeiro@greenfoods.com'],
        accounts: [
            { id: 'acc-2-1', bankName: 'Bradesco', accountNumber: '55555-5', agency: '5678' },
        ],
    },
    {
        id: 'client-3',
        name: 'Construtora Alpha',
        emails: ['contato@alphabuilders.net'],
        accounts: [
            { id: 'acc-3-1', bankName: 'Santander', accountNumber: '33322-1', agency: '3344' },
            { id: 'acc-3-2', bankName: 'Caixa Econômica', accountNumber: '77788-9', agency: '9988' },
        ],
    },
];

// Mock statements removed to prevent fixed data from appearing. 
// The app will start clean or use local storage.
export const MOCK_STATEMENTS: Partial<Statement>[] = [];