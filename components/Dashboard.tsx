import React from 'react';
import { Client, Statement, CollectionStatus } from '../types';

const StatusIndicator: React.FC<{ status: CollectionStatus, month: number, year: number }> = ({ status, month, year }) => {
    const baseClasses = "w-4 h-4 rounded-full flex-shrink-0";
    
    let colorClass = "bg-gray-300"; // Default
    let title = "Desconhecido";

    if (status === CollectionStatus.Received) {
        colorClass = "bg-green-500";
        title = "Recebido (Arquivo Anexado)";
    } else {
        const now = new Date();
        // Verifica se o mês de referência é estritamente anterior ao mês atual (retroativo)
        const isPast = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth());

        if (isPast) {
            colorClass = "bg-red-500";
            title = "Pendente (Atrasado/Retroativo)";
        } else {
            colorClass = "bg-yellow-400";
            title = "Pendente (Mês Atual)";
        }
    }

    return <div className={`${baseClasses} ${colorClass}`} title={title} />;
};

interface ClientRowProps {
    client: Client;
    statements: Statement[];
}

const ClientRow: React.FC<ClientRowProps> = ({ client, statements }) => {
    return (
        <div className="bg-white rounded-lg shadow transition-shadow hover:shadow-lg">
            <div className="p-4 border-b border-gray-200">
                <h3 className="font-bold text-lg text-gray-800">{client.name}</h3>
                <p className="text-sm text-gray-500">{client.emails.join(', ')}</p>
            </div>
            <div className="p-4 space-y-3">
                {client.accounts.map(account => {
                    const statement = statements.find(s => s.clientId === client.id && s.bankAccountId === account.id);
                    // Se não houver statement (ex: mês futuro não gerado ou erro), assume dados atuais para renderização segura
                    const currentMonth = statement ? statement.month : new Date().getMonth();
                    const currentYear = statement ? statement.year : new Date().getFullYear();
                    const currentStatus = statement ? statement.status : CollectionStatus.Pending;

                    return (
                        <div key={account.id} className="flex justify-between items-center text-sm">
                            <div className="flex items-center gap-3">
                                <StatusIndicator 
                                    status={currentStatus} 
                                    month={currentMonth} 
                                    year={currentYear} 
                                />
                                <div>
                                    <p className="font-semibold text-gray-700">{account.bankName}</p>
                                    <p className="text-gray-500">Conta: ...{account.accountNumber.slice(-4)}</p>
                                </div>
                            </div>
                            <span className="text-xs text-gray-400 italic">{statement?.fileName || 'Aguardando arquivo...'}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


interface DashboardProps {
    clients: Client[];
    statements: Statement[];
    onSendReminders: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ clients, statements, onSendReminders }) => {
    return (
        <div>
            <div className="flex justify-end mb-6">
                 <button onClick={onSendReminders} className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    Enviar Lembretes
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clients.map(client => (
                    <ClientRow key={client.id} client={client} statements={statements} />
                ))}
            </div>
        </div>
    );
};

export default Dashboard;