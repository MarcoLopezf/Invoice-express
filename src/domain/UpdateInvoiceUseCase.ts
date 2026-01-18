import { Invoice } from './Invoice';
import { InvoiceRepository } from './InvoiceRepository';

export interface UpdateInvoiceDTO {
    cif_cliente?: string;
    razon_social_cliente?: string;
    direccion_fiscal_cliente?: string;
    base_imponible?: number;
    iva?: number;
}

export class UpdateInvoiceUseCase {
    constructor(private readonly invoiceRepository: InvoiceRepository) { }

    async execute(id: string, input: UpdateInvoiceDTO): Promise<Invoice> {
        const invoice = await this.invoiceRepository.findById(id);

        if (!invoice) {
            throw new Error('Invoice not found');
        }

        if (invoice.estado === 'DEFINITIVO') {
            throw new Error('Cannot update definitive invoice');
        }

        const updatedInvoice: Invoice = {
            ...invoice,
            ...input,
            updated_at: new Date().toISOString()
        };

        // Re-calculate total if base or iva changed
        if (input.base_imponible !== undefined || input.iva !== undefined) {
            const base = input.base_imponible !== undefined ? input.base_imponible : invoice.base_imponible;
            const iva = input.iva !== undefined ? input.iva : invoice.iva;
            updatedInvoice.total = base + iva;
        }

        await this.invoiceRepository.save(updatedInvoice);
        return updatedInvoice;
    }
}
