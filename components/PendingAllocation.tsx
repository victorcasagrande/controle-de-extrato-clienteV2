import React, { useState } from 'react';
import { PendingFile, Client } from '../types';

interface AllocationCardProps {
    pendingFile: PendingFile;
    clients: Client[];
    onAllocate: (pendingFileId: string, clientId: string, bankAccountId: string) => void;
}

const AllocationCard: React.FC<AllocationCardProps> = ({ pendingFile, clients, onAllocate }) => {
    const [selectedClient, setSelectedClient] = useState('');
    const [selectedAccount, setSelectedAccount] = useState('');

    const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedClient(e.target.value);
        setSelectedAccount('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedClient && selectedAccount) {
            onAllocate(pendingFile.id, selectedClient, selectedAccount);
        }
    };

    const availableAccounts = clients.find(c => c.id === selectedClient)?.accounts || [];

    return (
        <div className="bg-white p-4 rounded-lg shadow-md transition-shadow hover:shadow-lg">
            <h4 className="font-bold text-gray-800 truncate">{pendingFile.file.name}</h4>
            <p className="text-xs text-gray-500 mb-2">{Math.round(pendingFile.file.size / 1024)} KB</p>
            <pre className="bg-gray-100 p-2 rounded-md text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap h-20 mb-4">
                {pendingFile.preview || 'Nenhuma pré-visualização disponível.'}
            </pre>
            <form onSubmit={handleSubmit} className="space-y-3">
                <select 
                    value={selectedClient} 
                    onChange={handleClientChange}
                    className="w-full p-2 border border-gray-300 rounded-md text-sm bg-gray-50 text-gray-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                    <option value="" disabled>Selecione o Cliente</option>
                    {clients.map(client => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                </select>
                <select 
                    value={selectedAccount}
                    onChange={e => setSelectedAccount(e.target.value)}
                    disabled={!selectedClient}
                    className="w-full p-2 border border-gray-300 rounded-md text-sm bg-gray-50 text-gray-800 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                    <option value="" disabled>Selecione a Conta Bancária</option>
                    {availableAccounts.map(account => (
                         <option key={account.id} value={account.id}>{account.bankName} - ...{account.accountNumber.slice(-4)}</option>
                    ))}
                </select>
                <button type="submit" disabled={!selectedClient || !selectedAccount} className="w-full bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200">
                    Alocar
                </button>
            </form>
        </div>
    );
};


interface PendingAllocationProps {
    files: PendingFile[];
    clients: Client[];
    onAllocate: (pendingFileId: string, clientId: string, bankAccountId: string) => void;
}

const PendingAllocation: React.FC<PendingAllocationProps> = ({ files, clients, onAllocate }) => {
    if (files.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg">
                <svg className="mx-auto h-12 w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">Tudo Certo!</h3>
                <p className="mt-1 text-sm text-gray-500">Não há arquivos pendentes de alocação manual.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {files.map(file => (
                <AllocationCard key={file.id} pendingFile={file} clients={clients} onAllocate={onAllocate} />
            ))}
        </div>
    );
};

export default PendingAllocation;