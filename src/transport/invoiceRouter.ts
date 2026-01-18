import { Router } from 'express';
import { CreateInvoiceUseCase } from '../domain/CreateInvoiceUseCase';
import { GetInvoiceUseCase } from '../domain/GetInvoiceUseCase';
import { GetAllInvoicesUseCase } from '../domain/GetAllInvoicesUseCase';
import { UpdateInvoiceUseCase } from '../domain/UpdateInvoiceUseCase';
import { PublishInvoiceUseCase } from '../domain/PublishInvoiceUseCase';
import { DeleteInvoiceUseCase } from '../domain/DeleteInvoiceUseCase';
import { InvoiceRepository } from '../domain/InvoiceRepository';
import { InvoiceController } from './InvoiceController';

export function createInvoiceRouter(invoiceRepository: InvoiceRepository): Router {
    const router = Router();
    const createInvoiceUseCase = new CreateInvoiceUseCase(invoiceRepository);
    const getInvoiceUseCase = new GetInvoiceUseCase(invoiceRepository);
    const getAllInvoicesUseCase = new GetAllInvoicesUseCase(invoiceRepository);
    const updateInvoiceUseCase = new UpdateInvoiceUseCase(invoiceRepository);
    const publishInvoiceUseCase = new PublishInvoiceUseCase(invoiceRepository);
    const deleteInvoiceUseCase = new DeleteInvoiceUseCase(invoiceRepository);

    const invoiceController = new InvoiceController(
        createInvoiceUseCase,
        getInvoiceUseCase,
        getAllInvoicesUseCase,
        updateInvoiceUseCase,
        publishInvoiceUseCase,
        deleteInvoiceUseCase
    );

    router.post('/', (req, res) => invoiceController.create(req, res));
    router.get('/', (req, res) => invoiceController.getAll(req, res));
    router.get('/:id', (req, res) => invoiceController.get(req, res));
    router.put('/:id', (req, res) => invoiceController.update(req, res));
    router.patch('/:id/status', (req, res) => invoiceController.publish(req, res));
    router.delete('/:id', (req, res) => invoiceController.delete(req, res));

    return router;
}
