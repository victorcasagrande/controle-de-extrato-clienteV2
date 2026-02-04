export enum CollectionStatus {
  Received = 'Recebido',
  Pending = 'Pendente',
  Overdue = 'Atrasado',
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  agency: string;
}

export interface Client {
  id:string;
  name: string;
  emails: string[];
  accounts: BankAccount[];
}

export interface Statement {
  id: string;
  clientId: string;
  bankAccountId: string;
  month: number; // 0-indexed
  year: number;
  fileName: string;
  fileContent?: string; // Base64 data url
  status: CollectionStatus;
}

export interface PendingFile {
    id: string;
    file: File;
    preview: string;
    content: string; // Base64 data url
}