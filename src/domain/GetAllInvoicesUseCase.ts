import { Invoice } from './Invoice';
import { InvoiceRepository } from './InvoiceRepository';

export class GetAllInvoicesUseCase {
    constructor(private readonly invoiceRepository: InvoiceRepository) { }

    async execute(): Promise<Invoice[]> {
        return this.invoiceRepository.findAll();
    }
}
