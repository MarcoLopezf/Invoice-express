import { Invoice } from '../../domain/Invoice';
import { InvoiceRepository } from '../../domain/InvoiceRepository';

export class InMemoryInvoiceRepository implements InvoiceRepository {
    private invoices: Invoice[] = [];

    async save(invoice: Invoice): Promise<void> {
        const index = this.invoices.findIndex(inv => inv.id === invoice.id);
        if (index !== -1) {
            this.invoices[index] = invoice;
        } else {
            this.invoices.push(invoice);
        }
    }

    async findAll(): Promise<Invoice[]> {
        return [...this.invoices];
    }

    async findById(id: string): Promise<Invoice | null> {
        const invoice = this.invoices.find(inv => inv.id === id);
        return invoice || null;
    }

    async findLastByPrefix(prefix: string): Promise<Invoice | null> {
        const filtered = this.invoices
            .filter(inv => inv.prefijo === prefix && inv.secuencia !== null)
            .sort((a, b) => (b.secuencia || 0) - (a.secuencia || 0));

        return filtered.length > 0 ? filtered[0] : null;
    }

    async delete(id: string): Promise<void> {
        this.invoices = this.invoices.filter(inv => inv.id !== id);
    }
}
