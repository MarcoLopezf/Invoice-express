import { Invoice } from './Invoice';

export interface InvoiceRepository {
    save(invoice: Invoice): Promise<void>;
    findAll(): Promise<Invoice[]>;
    findById(id: string): Promise<Invoice | null>;
    findLastByPrefix(prefix: string): Promise<Invoice | null>;
    delete(id: string): Promise<void>;
}
