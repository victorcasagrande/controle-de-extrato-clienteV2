import React, { useState } from 'react';
import { Client, Statement, CollectionStatus } from '../types';

interface DownloadCenterProps {
    clients: Client[];
    statements: Statement[];
    onDeleteStatement: (statementId: string) => void;
}

const DownloadCenter: React.FC<DownloadCenterProps> = ({ clients, statements, onDeleteStatement }) => {
    const [selectedClient, setSelectedClient] = useState('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedAccount, setSelectedAccount] = useState('');

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
    
    const months = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    // Filtrar extratos
    const filteredStatements = statements.filter(stmt => {
        const matchClient = selectedClient ? stmt.clientId === selectedClient : false;
        const matchYear = stmt.year === selectedYear;
        const matchAccount = selectedAccount ? stmt.bankAccountId === selectedAccount : true;
        // Mostrar apenas recebidos
        const matchStatus = stmt.status === CollectionStatus.Received;
        
        return matchClient && matchYear && matchAccount && matchStatus;
    });

    // Ordenar por mês (decrescente)
    filteredStatements.sort((a, b) => b.month - a.month);

    const availableAccounts = clients.find(c => c.id === selectedClient)?.accounts || [];

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Central de Downloads
            </h2>

            {/* Filtros */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                    <select
                        value={selectedClient}
                        onChange={(e) => {
                            setSelectedClient(e.target.value);
                            setSelectedAccount('');
                        }}
                        className="w-full bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                    >
                        <option value="">Selecione um cliente...</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ano</label>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                    >
                        {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Conta Bancária (Opcional)</label>
                    <select
                        value={selectedAccount}
                        onChange={(e) => setSelectedAccount(e.target.value)}
                        disabled={!selectedClient}
                        className="w-full bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 disabled:bg-gray-100 disabled:text-gray-400"
                    >
                        <option value="">Todas as contas</option>
                        {availableAccounts.map(acc => (
                            <option key={acc.id} value={acc.id}>{acc.bankName} (...{acc.accountNumber})</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Lista de Arquivos */}
            {!selectedClient ? (
                <div className="text-center py-10 text-gray-500">
                    Selecione um cliente para visualizar os arquivos disponíveis.
                </div>
            ) : filteredStatements.length === 0 ? (
                <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    Nenhum extrato encontrado com os filtros selecionados.
                </div>
            ) : (
                <div className="overflow-hidden border border-gray-200 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mês/Ano</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Banco/Conta</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arquivo</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredStatements.map((stmt) => {
                                const account = availableAccounts.find(a => a.id === stmt.bankAccountId);
                                return (
                                    <tr key={stmt.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {months[stmt.month]} / {stmt.year}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="font-medium text-gray-900">{account?.bankName || 'Banco Desc.'}</div>
                                            <div className="text-xs">Ag: {account?.agency} Cc: {account?.accountNumber}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 truncate max-w-xs">
                                            {stmt.fileName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                {stmt.fileContent ? (
                                                    <>
                                                        <a 
                                                            href={stmt.fileContent} 
                                                            download={stmt.fileName}
                                                            title="Baixar Arquivo"
                                                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                                        >
                                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                            </svg>
                                                        </a>
                                                        <button
                                                            onClick={() => {
                                                                if(window.confirm('Tem certeza que deseja excluir este arquivo? O extrato voltará para o status Pendente.')) {
                                                                    onDeleteStatement(stmt.id);
                                                                }
                                                            }}
                                                            title="Excluir Arquivo"
                                                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                                        >
                                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-gray-400 italic text-xs cursor-not-allowed">
                                                        Indisponível
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DownloadCenter;