import { Invoice } from './Invoice';
import { InvoiceRepository } from './InvoiceRepository';

export class GetInvoiceUseCase {
    constructor(private readonly invoiceRepository: InvoiceRepository) { }

    async execute(id: string): Promise<Invoice | null> {
        return this.invoiceRepository.findById(id);
    }
}
