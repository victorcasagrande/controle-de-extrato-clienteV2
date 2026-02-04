import React from 'react';

interface HeaderProps {
    currentView: 'dashboard' | 'pending' | 'clients' | 'downloads';
    setCurrentView: (view: 'dashboard' | 'pending' | 'clients' | 'downloads') => void;
    pendingFileCount: number;
}

const NavItem: React.FC<{
    label: string;
    isActive: boolean;
    onClick: () => void;
    badgeCount?: number;
}> = ({ label, isActive, onClick, badgeCount }) => (
    <button
        onClick={onClick}
        className={`relative px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
            isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-200'
        }`}
    >
        {label}
        {badgeCount !== undefined && badgeCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white shadow-sm">
                {badgeCount}
            </span>
        )}
    </button>
);


const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, pendingFileCount }) => {
    return (
        <header className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <svg className="h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="font-bold text-xl ml-2 text-gray-800">Controle de Extrato</span>
                    </div>
                    <nav className="flex items-center space-x-2 overflow-x-auto">
                         <NavItem 
                            label="Painel"
                            isActive={currentView === 'dashboard'}
                            onClick={() => setCurrentView('dashboard')}
                        />
                         <NavItem 
                            label="Alocações"
                            isActive={currentView === 'pending'}
                            onClick={() => setCurrentView('pending')}
                            badgeCount={pendingFileCount}
                        />
                        <NavItem 
                            label="Downloads"
                            isActive={currentView === 'downloads'}
                            onClick={() => setCurrentView('downloads')}
                        />
                         <NavItem 
                            label="Clientes"
                            isActive={currentView === 'clients'}
                            onClick={() => setCurrentView('clients')}
                        />
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;