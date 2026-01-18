import { InvoiceRepository } from './InvoiceRepository';

export class DeleteInvoiceUseCase {
    constructor(private readonly invoiceRepository: InvoiceRepository) { }

    async execute(id: string): Promise<void> {
        const invoice = await this.invoiceRepository.findById(id);

        if (!invoice) {
            throw new Error('Invoice not found');
        }

        if (invoice.estado === 'DEFINITIVO') {
            throw new Error('Cannot delete definitive invoice');
        }

        await this.invoiceRepository.delete(id);
    }
}
