import React, { useState, useEffect } from 'react';
import { Client, Statement, PendingFile, CollectionStatus, BankAccount } from './types';
import Dashboard from './components/Dashboard';
import FileUpload from './components/FileUpload';
import PendingAllocation from './components/PendingAllocation';
import Header from './components/Header';
import ClientManager from './components/ClientManager';
import DownloadCenter from './components/DownloadCenter';
import { MOCK_STATEMENTS } from './constants';
import { getStoredClients, saveStoredClients, getAllStoredStatements, saveStatementToStorage } from './utils/storage';

const App: React.FC = () => {
    // Inicializa clientes do storage (simulando DB) ou usa mocks se vazio
    const [clients, setClients] = useState<Client[]>(() => getStoredClients());
    
    const [statements, setStatements] = useState<Statement[]>([]);
    const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
    const [currentView, setCurrentView] = useState<'dashboard' | 'pending' | 'clients' | 'downloads'>('dashboard');
    
    // Configura data inicial para o mês atual
    const [currentMonth, setCurrentMonth] = useState(() => {
        const date = new Date();
        return date.getMonth(); // 0-indexed
    });
    
    const [currentYear, setCurrentYear] = useState(() => {
        const date = new Date();
        return date.getFullYear();
    });

    // Salva clientes no storage sempre que houver alteração
    useEffect(() => {
        saveStoredClients(clients);
    }, [clients]);

    useEffect(() => {
        // 1. Gera a estrutura base para o mês/ano atual (todos pendentes)
        const baseStatements = clients.flatMap(client =>
            client.accounts.map(account => ({
                id: `${client.id}-${account.id}-${currentYear}-${currentMonth}`,
                clientId: client.id,
                bankAccountId: account.id,
                month: currentMonth,
                year: currentYear,
                fileName: '',
                status: CollectionStatus.Pending,
            }))
        );

        // 2. Busca o que já foi salvo no "banco de dados" (Storage)
        const storedStatements = getAllStoredStatements();

        // 3. Combina: Base -> Stored (Stored tem prioridade máxima)
        // MOCK_STATEMENTS removido para evitar dados fixos indesejados
        const mergedStatements = baseStatements.map(stmt => {
            // Verifica se já existe no DB local
            const stored = storedStatements.find(s => s.id === stmt.id);
            if (stored) return stored;

            return stmt;
        });

        setStatements(mergedStatements);
    }, [clients, currentMonth, currentYear]);

    const handleFileUpload = (file: File) => {
        // Usamos DataURL para poder salvar o binário (base64) no LocalStorage e baixar depois
        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            
            let preview = "Visualização não disponível para este formato de arquivo.";
            if (file.type.includes('text') || file.type.includes('json') || file.type.includes('csv')) {
                preview = "Conteúdo de texto carregado. Pronto para alocação.";
            } else if (file.type.includes('pdf')) {
                preview = "Documento PDF carregado.";
            } else if (file.type.includes('image')) {
                preview = "Imagem carregada.";
            }

            setPendingFiles(prev => [...prev, { 
                id: Date.now().toString(), 
                file, 
                preview,
                content: content // Guarda o Base64 completo
            }]);
        };
        reader.readAsDataURL(file);
    };

    const handleManualAllocation = (pendingFileId: string, clientId: string, bankAccountId: string) => {
        const fileToAllocate = pendingFiles.find(pf => pf.id === pendingFileId);
        if (fileToAllocate) {
            // Cria o objeto atualizado
            const targetStatementId = `${clientId}-${bankAccountId}-${currentYear}-${currentMonth}`;
            
            // Encontra o extrato atual na lista visual
            const currentStatement = statements.find(s => s.id === targetStatementId);
            
            if (currentStatement) {
                const updatedStatement: Statement = {
                    ...currentStatement,
                    status: CollectionStatus.Received,
                    fileName: fileToAllocate.file.name,
                    fileContent: fileToAllocate.content // Salva o conteúdo real
                };

                // 1. Atualiza UI
                setStatements(prev => prev.map(stmt => 
                    stmt.id === targetStatementId ? updatedStatement : stmt
                ));

                // 2. Persiste no "Banco de Dados"
                saveStatementToStorage(updatedStatement);

                // 3. Remove da fila de pendentes
                setPendingFiles(prev => prev.filter(pf => pf.id !== pendingFileId));
            } else {
                console.error("Statement alvo não encontrado na visualização atual.");
            }
        }
    };

    const handleDeleteStatement = (statementId: string) => {
        // 1. Atualiza o "Banco de Dados" (Storage - Persistência)
        const allStored = getAllStoredStatements();
        const storedIndex = allStored.findIndex(s => s.id === statementId);
        
        if (storedIndex >= 0) {
            // Criamos um objeto limpo
            const resetStatement: Statement = {
                ...allStored[storedIndex],
                status: CollectionStatus.Pending,
                fileName: '',
                fileContent: undefined // Remove o conteúdo do arquivo
            };
            // Salvamos especificamente este item resetado
            saveStatementToStorage(resetStatement);
        } else {
            // Se não achou no storage (caso raro de estar só na memória mas deveria estar no storage se foi salvo),
            // precisamos garantir que se o item estiver na tela ele seja "limpo"
            // Como o statement ID é determinístico, podemos tentar salvar um "reset" mesmo sem achar o anterior
            // Mas por segurança, apenas limpamos a UI e deixamos o storage limpo.
        }

        // 2. Atualiza o ESTADO da Aplicação (UI)
        // Isso é crucial: precisamos atualizar a lista `statements` que está na memória
        // para que a Central de Downloads perceba que o arquivo foi removido imediatamente.
        setStatements(prevStatements => {
            return prevStatements.map(stmt => {
                if (stmt.id === statementId) {
                    return {
                        ...stmt,
                        status: CollectionStatus.Pending,
                        fileName: '',
                        fileContent: undefined
                    };
                }
                return stmt;
            });
        });
    };

    const handleDeleteClient = (clientId: string) => {
        const updatedClients = clients.filter(c => c.id !== clientId);
        setClients(updatedClients);
    };
    
    const sendReminders = () => {
        const pendingStatements = statements.filter(s => s.status === CollectionStatus.Pending || s.status === CollectionStatus.Overdue);
        const reminders: { [key: string]: { client: Client, accounts: BankAccount[] } } = {};

        pendingStatements.forEach(stmt => {
            const client = clients.find(c => c.id === stmt.clientId);
            if(client) {
                if(!reminders[client.id]) {
                    reminders[client.id] = { client, accounts: [] };
                }
                const account = client.accounts.find(acc => acc.id === stmt.bankAccountId);
                if (account) {
                    reminders[client.id].accounts.push(account);
                }
            }
        });

        Object.values(reminders).forEach(({client, accounts}) => {
             console.log(`
                --- SIMULANDO E-MAIL ---
                Para: ${client.emails.join(', ')}
                Assunto: Lembrete: Extratos Bancários para ${new Date(currentYear, currentMonth).toLocaleString('pt-BR', { month: 'long' })} ${currentYear}

                Prezado(a) ${client.name},

                Este é um lembrete amigável para nos enviar seus extratos bancários do mês anterior.
                Ainda estamos aguardando os extratos das seguintes contas:
                ${accounts.map(acc => `- ${acc.bankName} (${acc.accountNumber})`).join('\n')}

                Obrigado,
                Controle de Extrato Cliente
                -------------------------
            `);
        });

        alert(`${Object.keys(reminders).length} lembretes enviados. Verifique o console para mais detalhes.`);
    };

    const handleClientUpdate = (updatedClients: Client[]) => {
        setClients(updatedClients);
        // O useEffect no topo do componente já cuida de salvar no storage
    };

    const renderView = () => {
        switch (currentView) {
            case 'pending':
                return <PendingAllocation files={pendingFiles} clients={clients} onAllocate={handleManualAllocation} />;
            case 'clients':
                return <ClientManager clients={clients} onUpdate={handleClientUpdate} onDelete={handleDeleteClient} />;
            case 'downloads':
                // Busca histórico completo do Storage
                const allHistoryStatements = getAllStoredStatements();
                
                // Mescla o histórico com o estado atual da UI.
                // A prioridade é dada ao `statements` (estado atual), pois ele contém as alterações mais recentes (como exclusões)
                // que talvez ainda não tenham sido propagadas completamente via reload na variável `allHistoryStatements` dentro deste render cycle
                const statementsForDownload = [
                    ...statements, 
                    ...allHistoryStatements.filter(h => !statements.some(s => s.id === h.id))
                ];
                return <DownloadCenter clients={clients} statements={statementsForDownload} onDeleteStatement={handleDeleteStatement} />;
            case 'dashboard':
            default:
                return <Dashboard clients={clients} statements={statements} onSendReminders={sendReminders} />;
        }
    };
    
    const pendingFileCount = pendingFiles.length;
    
    const months = Array.from({ length: 12 }, (_, i) => {
        const monthName = new Date(0, i).toLocaleString('pt-BR', { month: 'long' });
        return monthName.charAt(0).toUpperCase() + monthName.slice(1);
    });
    const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);


    return (
        <div className="min-h-screen bg-gray-50 text-gray-800">
            <Header currentView={currentView} setCurrentView={setCurrentView} pendingFileCount={pendingFileCount} />

            <main className="p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {currentView === 'dashboard' && (
                        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">Status da Coleta de Extratos</h1>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Acompanhando extratos para: <span className="font-semibold text-blue-600">{new Date(currentYear, currentMonth).toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={currentMonth}
                                        onChange={(e) => setCurrentMonth(parseInt(e.target.value, 10))}
                                        className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        aria-label="Selecionar mês"
                                    >
                                        {months.map((month, index) => (
                                            <option key={index} value={index}>{month}</option>
                                        ))}
                                    </select>
                                    <select
                                        value={currentYear}
                                        onChange={(e) => setCurrentYear(parseInt(e.target.value, 10))}
                                        className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        aria-label="Selecionar ano"
                                    >
                                        {years.map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {currentView === 'dashboard' && (
                        <FileUpload onFileUpload={handleFileUpload} />
                    )}

                    <div className="mt-6">
                        {renderView()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;