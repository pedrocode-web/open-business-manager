import { faker } from "@faker-js/faker/locale/pt_BR";
import bcrypt from "bcryptjs";
import { PrismaClient, RecordStatus, SaleStatus, TransactionType, UserRole } from "@prisma/client";
const prisma = new PrismaClient();
faker.seed(2026);
const normalizeDocument = (digits) => Array.from({ length: digits }, () => faker.number.int({ min: 0, max: 9 })).join("");
const normalizePhone = () => `(${faker.string.numeric(2)}) 9${faker.string.numeric(4)}-${faker.string.numeric(4)}`;
async function main() {
    await prisma.activityLog.deleteMany();
    await prisma.financialTransaction.deleteMany();
    await prisma.saleItem.deleteMany();
    await prisma.sale.deleteMany();
    await prisma.stockMovement.deleteMany();
    await prisma.product.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.companySettings.deleteMany();
    await prisma.user.deleteMany();
    const adminPassword = await bcrypt.hash("admin123", 10);
    const commonPassword = await bcrypt.hash("empresa123", 10);
    const [admin, manager, employee, viewer] = await Promise.all([
        prisma.user.create({
            data: {
                name: "Administrador Geral",
                email: "admin@admin.com",
                password: adminPassword,
                role: UserRole.ADMIN,
                status: RecordStatus.ACTIVE,
            },
        }),
        prisma.user.create({
            data: {
                name: "Marina Costa",
                email: "manager@obm.com",
                password: commonPassword,
                role: UserRole.MANAGER,
                status: RecordStatus.ACTIVE,
            },
        }),
        prisma.user.create({
            data: {
                name: "Bruno Mendes",
                email: "employee@obm.com",
                password: commonPassword,
                role: UserRole.EMPLOYEE,
                status: RecordStatus.ACTIVE,
            },
        }),
        prisma.user.create({
            data: {
                name: "Clara Siqueira",
                email: "viewer@obm.com",
                password: commonPassword,
                role: UserRole.VIEWER,
                status: RecordStatus.ACTIVE,
            },
        }),
    ]);
    await prisma.companySettings.create({
        data: {
            companyName: "Open Business Manager LTDA",
            document: "12.345.678/0001-90",
            email: "contato@openbusinessmanager.com",
            phone: "(11) 4002-8922",
            address: "Av. Paulista, 1500 - Conjunto 1204",
            city: "Sao Paulo",
            state: "SP",
            zipCode: "01310-200",
            theme: "dark",
            accentColor: "teal",
        },
    });
    const customers = await Promise.all(Array.from({ length: 20 }, (_, index) => prisma.customer.create({
        data: {
            name: faker.person.fullName(),
            email: faker.internet.email().toLowerCase(),
            phone: normalizePhone(),
            document: index % 3 === 0 ? normalizeDocument(14) : normalizeDocument(11),
            address: `${faker.location.streetAddress()}, ${faker.number.int({ min: 10, max: 900 })}`,
            city: faker.location.city(),
            state: faker.location.state({ abbreviated: true }),
            zipCode: faker.location.zipCode("#####-###"),
            status: index % 6 === 0 ? RecordStatus.INACTIVE : RecordStatus.ACTIVE,
            createdAt: faker.date.between({ from: "2026-01-01", to: "2026-07-01" }),
        },
    })));
    const categories = [
        "Eletronicos",
        "Papelaria",
        "Moveis",
        "Informatica",
        "Limpeza",
        "Escritorio",
        "Acessorios",
    ];
    const products = await Promise.all(Array.from({ length: 30 }, async (_, index) => {
        const costPrice = faker.number.float({ min: 18, max: 450, fractionDigits: 2 });
        const stock = faker.number.int({ min: 8, max: 130 });
        const product = await prisma.product.create({
            data: {
                name: `${faker.commerce.productName()} ${index + 1}`,
                sku: `OBM-${1000 + index}`,
                category: faker.helpers.arrayElement(categories),
                description: faker.commerce.productDescription(),
                costPrice,
                salePrice: Number((costPrice * faker.number.float({ min: 1.22, max: 1.75, fractionDigits: 2 })).toFixed(2)),
                stock,
                minimumStock: faker.number.int({ min: 5, max: 24 }),
                status: index % 9 === 0 ? RecordStatus.INACTIVE : RecordStatus.ACTIVE,
                createdAt: faker.date.between({ from: "2026-01-01", to: "2026-07-05" }),
            },
        });
        await prisma.stockMovement.create({
            data: {
                productId: product.id,
                userId: admin.id,
                type: "ENTRY",
                quantity: stock,
                reason: "Carga inicial de estoque",
                createdAt: product.createdAt,
            },
        });
        return product;
    }));
    for (const product of faker.helpers.arrayElements(products, 10)) {
        const extra = faker.number.int({ min: 4, max: 18 });
        await prisma.product.update({
            where: { id: product.id },
            data: {
                stock: {
                    increment: extra,
                },
            },
        });
        await prisma.stockMovement.create({
            data: {
                productId: product.id,
                userId: manager.id,
                type: "ENTRY",
                quantity: extra,
                reason: "Reposicao de estoque",
                createdAt: faker.date.recent({ days: 20 }),
            },
        });
    }
    const productState = new Map((await prisma.product.findMany({
        select: { id: true, name: true, stock: true, salePrice: true, costPrice: true },
    })).map((product) => [product.id, product]));
    const salesUsers = [admin, manager, employee];
    const saleDates = Array.from({ length: 14 }, (_, index) => faker.date.between({ from: new Date(2026, 4, 15 + index), to: new Date(2026, 6, 10) })).sort((a, b) => a.getTime() - b.getTime());
    for (const [index, saleDate] of saleDates.entries()) {
        const customer = faker.helpers.arrayElement(customers);
        const user = faker.helpers.arrayElement(salesUsers);
        const saleStatus = index % 6 === 0 ? SaleStatus.PENDING : index % 9 === 0 ? SaleStatus.CANCELLED : SaleStatus.PAID;
        const availableProducts = [...productState.values()].filter((product) => product.stock > 6);
        const chosenProducts = faker.helpers.arrayElements(availableProducts, faker.number.int({ min: 1, max: Math.min(4, availableProducts.length) }));
        if (chosenProducts.length === 0) {
            continue;
        }
        const items = chosenProducts.map((product) => {
            const quantity = faker.number.int({ min: 1, max: Math.min(5, product.stock - 2) });
            return {
                product,
                quantity: Math.max(1, quantity),
            };
        });
        const subtotal = items.reduce((acc, item) => acc + item.product.salePrice * item.quantity, 0);
        const discount = Number(faker.number.float({ min: 0, max: subtotal > 100 ? subtotal * 0.12 : subtotal * 0.05, fractionDigits: 2 }).toFixed(2));
        const total = Number((subtotal - discount).toFixed(2));
        const sale = await prisma.sale.create({
            data: {
                customerId: customer.id,
                userId: user.id,
                discount,
                total,
                paymentMethod: faker.helpers.arrayElement(["PIX", "CASH", "CREDIT_CARD", "DEBIT_CARD", "BOLETO"]),
                status: saleStatus,
                notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.45 }) ?? null,
                createdAt: saleDate,
                updatedAt: saleDate,
                cancelledAt: saleStatus === SaleStatus.CANCELLED ? faker.date.soon({ days: 3, refDate: saleDate }) : null,
            },
        });
        for (const item of items) {
            await prisma.saleItem.create({
                data: {
                    saleId: sale.id,
                    productId: item.product.id,
                    quantity: item.quantity,
                    unitPrice: item.product.salePrice,
                    total: Number((item.product.salePrice * item.quantity).toFixed(2)),
                },
            });
            if (saleStatus === SaleStatus.PAID) {
                item.product.stock -= item.quantity;
                await prisma.product.update({
                    where: { id: item.product.id },
                    data: {
                        stock: {
                            decrement: item.quantity,
                        },
                    },
                });
                await prisma.stockMovement.create({
                    data: {
                        productId: item.product.id,
                        userId: user.id,
                        type: "EXIT",
                        quantity: item.quantity,
                        reason: `Baixa automatica da venda ${sale.id}`,
                        createdAt: saleDate,
                    },
                });
            }
        }
        if (saleStatus !== SaleStatus.CANCELLED) {
            const dueDate = faker.date.soon({ days: 10, refDate: saleDate });
            const isOverdue = saleStatus === SaleStatus.PENDING && dueDate < new Date("2026-07-10T12:00:00.000Z");
            await prisma.financialTransaction.create({
                data: {
                    saleId: sale.id,
                    description: `Venda para ${customer.name}`,
                    type: TransactionType.INCOME,
                    category: "Vendas",
                    amount: total,
                    dueDate,
                    paymentDate: saleStatus === SaleStatus.PAID ? saleDate : null,
                    status: saleStatus === SaleStatus.PAID ? "PAID" : isOverdue ? "OVERDUE" : "PENDING",
                    notes: "Receita gerada automaticamente a partir de venda",
                    createdAt: saleDate,
                    updatedAt: saleDate,
                },
            });
        }
        await prisma.activityLog.create({
            data: {
                userId: user.id,
                action: saleStatus === SaleStatus.CANCELLED ? "CANCEL" : "CREATE",
                entity: "SALE",
                entityId: sale.id,
                description: saleStatus === SaleStatus.CANCELLED
                    ? `Venda ${sale.id} foi cancelada`
                    : `Venda ${sale.id} registrada para ${customer.name}`,
                createdAt: saleDate,
                metadata: {
                    total,
                    status: saleStatus,
                },
            },
        });
    }
    const manualTransactions = [
        {
            description: "Aluguel da sede",
            type: TransactionType.EXPENSE,
            category: "Infraestrutura",
            amount: 7800,
            dueDate: new Date("2026-07-05"),
            paymentDate: new Date("2026-07-04"),
            status: "PAID",
            notes: "Despesa fixa mensal",
        },
        {
            description: "Campanha de marketing digital",
            type: TransactionType.EXPENSE,
            category: "Marketing",
            amount: 2450,
            dueDate: new Date("2026-07-12"),
            status: "PENDING",
            notes: "Midia paga para aquisicao de leads",
        },
        {
            description: "Mensalidade do software fiscal",
            type: TransactionType.EXPENSE,
            category: "Tecnologia",
            amount: 399,
            dueDate: new Date("2026-07-02"),
            status: "OVERDUE",
            notes: "Aguardando aprovacao do financeiro",
        },
        {
            description: "Recebimento de consultoria operacional",
            type: TransactionType.INCOME,
            category: "Servicos",
            amount: 5200,
            dueDate: new Date("2026-07-09"),
            paymentDate: new Date("2026-07-09"),
            status: "PAID",
            notes: "Projeto especial entregue ao cliente",
        },
    ];
    for (const transaction of manualTransactions) {
        const created = await prisma.financialTransaction.create({
            data: transaction,
        });
        await prisma.activityLog.create({
            data: {
                userId: manager.id,
                action: transaction.status === "PAID" ? "PAY" : "CREATE",
                entity: "FINANCIAL_TRANSACTION",
                entityId: created.id,
                description: `Lancamento financeiro ${created.description} registrado`,
                createdAt: created.createdAt,
            },
        });
    }
    const freshCustomers = await prisma.customer.findMany();
    const freshProducts = await prisma.product.findMany();
    for (const customer of faker.helpers.arrayElements(freshCustomers, 6)) {
        await prisma.activityLog.create({
            data: {
                userId: employee.id,
                action: "UPDATE",
                entity: "CUSTOMER",
                entityId: customer.id,
                description: `Cadastro de ${customer.name} revisado pela equipe comercial`,
                createdAt: faker.date.recent({ days: 10 }),
            },
        });
    }
    for (const product of faker.helpers.arrayElements(freshProducts, 8)) {
        await prisma.activityLog.create({
            data: {
                userId: manager.id,
                action: "UPDATE",
                entity: "PRODUCT",
                entityId: product.id,
                description: `Produto ${product.name} atualizado no catalogo`,
                createdAt: faker.date.recent({ days: 12 }),
            },
        });
    }
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
});
