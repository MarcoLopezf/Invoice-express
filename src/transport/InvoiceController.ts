import { Request, Response } from 'express';
import { CreateInvoiceUseCase } from '../domain/CreateInvoiceUseCase';
import { GetInvoiceUseCase } from '../domain/GetInvoiceUseCase';
import { GetAllInvoicesUseCase } from '../domain/GetAllInvoicesUseCase';
import { UpdateInvoiceUseCase } from '../domain/UpdateInvoiceUseCase';
import { PublishInvoiceUseCase } from '../domain/PublishInvoiceUseCase';
import { DeleteInvoiceUseCase } from '../domain/DeleteInvoiceUseCase';

export class InvoiceController {
    constructor(
        private readonly createInvoiceUseCase: CreateInvoiceUseCase,
        private readonly getInvoiceUseCase: GetInvoiceUseCase,
        private readonly getAllInvoicesUseCase: GetAllInvoicesUseCase,
        private readonly updateInvoiceUseCase: UpdateInvoiceUseCase,
        private readonly publishInvoiceUseCase: PublishInvoiceUseCase,
        private readonly deleteInvoiceUseCase: DeleteInvoiceUseCase
    ) { }

    async create(req: Request, res: Response): Promise<void> {
        try {
            const { cif_cliente, razon_social_cliente, direccion_fiscal_cliente, base_imponible, iva, prefijo } = req.body;

            if (!cif_cliente || !razon_social_cliente || !direccion_fiscal_cliente || base_imponible === undefined || iva === undefined) {
                res.status(400).json({ error: 'Missing required fields' });
                return;
            }

            const invoice = await this.createInvoiceUseCase.execute({
                cif_cliente,
                razon_social_cliente,
                direccion_fiscal_cliente,
                base_imponible,
                iva,
                prefijo
            });

            res.status(201).json(invoice);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async get(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const invoice = await this.getInvoiceUseCase.execute(id as string);

            if (!invoice) {
                res.status(404).json({ error: 'Invoice not found' });
                return;
            }

            res.status(200).json(invoice);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async getAll(req: Request, res: Response): Promise<void> {
        try {
            const invoices = await this.getAllInvoicesUseCase.execute();
            res.status(200).json(invoices);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async update(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const body = req.body;

            try {
                const invoice = await this.updateInvoiceUseCase.execute(id as string, body);
                res.status(200).json(invoice);
            } catch (error: any) {
                if (error.message === 'Invoice not found') {
                    res.status(404).json({ error: 'Invoice not found' });
                } else if (error.message === 'Cannot update definitive invoice') {
                    res.status(409).json({ error: 'Cannot update definitive invoice' });
                } else {
                    throw error;
                }
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async publish(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            try {
                const invoice = await this.publishInvoiceUseCase.execute(id as string);
                res.status(200).json(invoice);
            } catch (error: any) {
                if (error.message === 'Invoice not found') {
                    res.status(404).json({ error: 'Invoice not found' });
                } else if (error.message === 'Invoice already published') {
                    res.status(409).json({ error: 'Invoice already published' });
                } else {
                    throw error;
                }
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async delete(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            try {
                await this.deleteInvoiceUseCase.execute(id as string);
                res.status(204).send();
            } catch (error: any) {
                if (error.message === 'Invoice not found') {
                    res.status(404).json({ error: 'Invoice not found' });
                } else if (error.message === 'Cannot delete definitive invoice') {
                    res.status(409).json({ error: 'Cannot delete definitive invoice' });
                } else {
                    throw error;
                }
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}
