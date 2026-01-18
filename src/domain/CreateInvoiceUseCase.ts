import { Invoice } from './Invoice';
import { InvoiceRepository } from './InvoiceRepository';
import { v4 as uuidv4 } from 'uuid';

export interface CreateInvoiceDTO {
    cif_cliente: string;
    razon_social_cliente: string;
    direccion_fiscal_cliente: string;
    base_imponible: number;
    iva: number;
    prefijo?: string;
}

export class CreateInvoiceUseCase {
    constructor(private readonly invoiceRepository: InvoiceRepository) { }

    async execute(input: CreateInvoiceDTO): Promise<Invoice> {
        const now = new Date().toISOString();
        const newInvoice: Invoice = {
            id: uuidv4(),
            cif_cliente: input.cif_cliente,
            razon_social_cliente: input.razon_social_cliente,
            direccion_fiscal_cliente: input.direccion_fiscal_cliente,
            base_imponible: input.base_imponible,
            iva: input.iva,
            total: input.base_imponible + input.iva,
            estado: 'BORRADOR',
            numero_factura: null,
            prefijo: input.prefijo || 'BT',
            secuencia: null,
            created_at: now,
            updated_at: now
        };

        await this.invoiceRepository.save(newInvoice);
        return newInvoice;
    }
}
