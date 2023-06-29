import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { DataSource, Repository } from 'typeorm';
import { CreateOrderDto } from './dto/order-create.dto';
import { OrderStatus } from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';

@Injectable()
export class OrderService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderLog)
    private orderLogRepository: Repository<OrderLog>,
  ) {}

  create(payload: CreateOrderDto): Promise<Order> {
    return this.orderRepository.save(this.orderRepository.create(payload));
  }

  private getDescriptionByStatus(status: OrderStatus) {
    return {
      [OrderStatus.NEW]: 'Order successfully created',
      [OrderStatus.PENDING]: 'Payment successfully made',
      [OrderStatus.PREPARE]: 'Order being prepared',
      [OrderStatus.SHIPPING]: 'Order in transit to destination',
      [OrderStatus.RECIEVED]: 'Order received',
      [OrderStatus.COMPLAINT]: 'Order in complaint stage',
      [OrderStatus.COMPLETED]: 'Order completed',
      [OrderStatus.CANCELED]: 'Order canceled',
      default: `Status changed to ${status}.`,
    }[status];
  }

  async updateStatus(invoiceId: string, status: OrderStatus) {
    const order = await this.orderRepository.findOne({
      where: {
        invoice: invoiceId,
      },
    });
    if (!order) {
      throw new NotFoundException('Transaction not found');
    }
    if (order?.status === status) {
      return;
    }

    if (order?.status === OrderStatus.CANCELED)
      throw new UnprocessableEntityException(`Transaction is already canceled`);

    if (order?.status === OrderStatus.RECIEVED)
      throw new UnprocessableEntityException(`Transaction is already Recieved`);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.orderRepository.update(
        {
          invoice: invoiceId,
        },
        {
          status,
        },
      );
      await queryRunner.commitTransaction();
      await this.orderLogRepository.insert({
        status,
        description: this.getDescriptionByStatus(status),
        order,
      });
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
    } finally {
      await queryRunner.release();
    }
  }
}
