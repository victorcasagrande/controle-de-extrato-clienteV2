import React, { useState } from 'react';
import { Client, BankAccount } from '../types';

interface ClientFormProps {
    clientData: Client;
    isNew: boolean;
    onSave: (client: Client) => void;
    onCancel: () => void;
}

const ClientForm: React.FC<ClientFormProps> = ({ clientData, isNew, onSave, onCancel }) => {
    const [client, setClient] = useState<Client>(clientData);

    const handleClientChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === 'emails') {
            setClient({ ...client, emails: value.split(',').map(email => email.trim()) });
        } else {
            setClient({ ...client, [name]: value });
        }
    };

    const handleAccountChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const updatedAccounts = client.accounts.map((acc, i) =>
            i === index ? { ...acc, [name]: value } : acc
        );
        setClient({ ...client, accounts: updatedAccounts });
    };

    const addAccount = () => {
        const newAccount: BankAccount = { id: `new-acc-${Date.now()}`, bankName: '', accountNumber: '', agency: '' };
        setClient({ ...client, accounts: [...client.accounts, newAccount] });
    };

    const removeAccount = (index: number) => {
        setClient({ ...client, accounts: client.accounts.filter((_, i) => i !== index) });
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(client);
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <form onSubmit={handleSubmit}>
                <h2 className="text-xl font-bold mb-6">{isNew ? 'Adicionar Novo Cliente' : `Editando ${clientData.name}`}</h2>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome do Cliente</label>
                        <input type="text" name="name" id="name" value={client.name} onChange={handleClientChange} required className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm focus:bg-white" />
                    </div>
                    <div>
                        <label htmlFor="emails" className="block text-sm font-medium text-gray-700">E-mails de Contato</label>
                        <input type="text" name="emails" id="emails" value={client.emails.join(', ')} onChange={handleClientChange} required className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm focus:bg-white" placeholder="e-mails, separados, por, vírgula" />
                    </div>

                    <div className="pt-4">
                        <h3 className="text-lg font-medium">Contas Bancárias</h3>
                        <div className="mt-2 space-y-3">
                            {client.accounts.map((acc, index) => (
                                <div key={index} className="grid grid-cols-1 sm:grid-cols-8 gap-3 items-center p-3 bg-gray-50 rounded-md border">
                                    <input type="text" name="bankName" value={acc.bankName} onChange={(e) => handleAccountChange(index, e)} placeholder="Nome do Banco" required className="sm:col-span-3 mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm focus:bg-white" />
                                    <input type="text" name="agency" value={acc.agency} onChange={(e) => handleAccountChange(index, e)} placeholder="Agência" required className="sm:col-span-2 mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm focus:bg-white" />
                                    <input type="text" name="accountNumber" value={acc.accountNumber} onChange={(e) => handleAccountChange(index, e)} placeholder="Número da Conta" required className="sm:col-span-2 mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm focus:bg-white" />
                                    <button type="button" onClick={() => removeAccount(index)} className="sm:col-span-1 text-red-600 hover:text-red-800 font-medium justify-self-center">
                                        Remover
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={addAccount} className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-800">+ Adicionar Conta</button>
                    </div>
                </div>

                <div className="mt-8 flex justify-end gap-3">
                    <button type="button" onClick={onCancel} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                        Cancelar
                    </button>
                    <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                        Salvar Cliente
                    </button>
                </div>
            </form>
        </div>
    );
};

interface ClientManagerProps {
    clients: Client[];
    onUpdate: (clients: Client[]) => void;
    onDelete: (clientId: string) => void;
}

const ClientManager: React.FC<ClientManagerProps> = ({ clients, onUpdate, onDelete }) => {
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);

    const handleEdit = (client: Client) => {
      // Deep copy client to prevent modifying original state before saving
      setEditingClient(JSON.parse(JSON.stringify(client)));
      setIsAddingNew(false);
    };

    const handleAddNew = () => {
      const newClientTemplate: Client = {
        id: `new-${Date.now()}`,
        name: '',
        emails: [],
        accounts: [],
      };
      setEditingClient(newClientTemplate);
      setIsAddingNew(true);
    };

    const handleCancel = () => {
        setEditingClient(null);
        setIsAddingNew(false);
    }
    
    const handleSave = (clientToSave: Client) => {
        let updatedClients;
        if (isAddingNew) {
            // Assign a more permanent ID on save
            updatedClients = [...clients, { ...clientToSave, id: `client-${Date.now()}` }];
        } else {
            updatedClients = clients.map(c => c.id === clientToSave.id ? clientToSave : c);
        }
        onUpdate(updatedClients);
        handleCancel(); // Close form after saving
    };

    if (editingClient) {
        return <ClientForm clientData={editingClient} isNew={isAddingNew} onSave={handleSave} onCancel={handleCancel} />;
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Gerenciamento de Clientes e Contas</h2>
                <button onClick={handleAddNew} className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-blue-700 transition-colors">
                    Adicionar Novo Cliente
                </button>
            </div>

            <div className="space-y-4">
                {clients.map(client => (
                    <div key={client.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-lg">{client.name}</h3>
                                <p className="text-sm text-gray-500">{client.emails.join(', ')}</p>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={() => handleEdit(client)} className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                                    Editar
                                </button>
                                <button 
                                    onClick={() => {
                                        if(window.confirm(`Tem certeza que deseja excluir o cliente ${client.name}?`)) {
                                            onDelete(client.id);
                                        }
                                    }} 
                                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                                >
                                    Excluir
                                </button>
                            </div>
                        </div>
                        <div className="mt-3 border-t pt-3">
                            <h4 className="font-semibold text-sm mb-2">Contas Bancárias:</h4>
                            <ul className="space-y-1 list-disc list-inside text-sm text-gray-600">
                                {client.accounts.map(acc => (
                                    <li key={acc.id}>
                                        {acc.bankName} (Agência: {acc.agency}, Conta: {acc.accountNumber})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ClientManager;