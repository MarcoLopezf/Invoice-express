import { Invoice } from './Invoice';
import { InvoiceRepository } from './InvoiceRepository';

export class PublishInvoiceUseCase {
    constructor(private readonly invoiceRepository: InvoiceRepository) { }

    async execute(id: string): Promise<Invoice> {
        const invoice = await this.invoiceRepository.findById(id);

        if (!invoice) {
            throw new Error('Invoice not found');
        }

        if (invoice.estado === 'DEFINITIVO') {
            throw new Error('Invoice already published');
        }

        const lastInvoice = await this.invoiceRepository.findLastByPrefix(invoice.prefijo);
        const nextSequence = (lastInvoice?.secuencia || 0) + 1;
        const formattedNumber = `${invoice.prefijo}${nextSequence.toString().padStart(3, '0')}`;

        const publishedInvoice: Invoice = {
            ...invoice,
            estado: 'DEFINITIVO',
            secuencia: nextSequence,
            numero_factura: formattedNumber,
            updated_at: new Date().toISOString()
        };

        await this.invoiceRepository.save(publishedInvoice);
        return publishedInvoice;
    }
}
