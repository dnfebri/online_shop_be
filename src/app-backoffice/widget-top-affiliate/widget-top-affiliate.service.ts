import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import {
  EntityManager,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { CreateWdigetTopAffiliateDTO } from './create-widget-top-affiliate.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { SocketService } from 'src/socket/socket.service';

@Injectable()
export class WidgetTopAffiliateService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(WidgetTopAffiliate)
    private topAffiliateRepository: Repository<WidgetTopAffiliate>,
    private readonly entityManager: EntityManager,
    private readonly socketGateway: SocketService,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<WidgetTopAffiliate[]> {
    return await this.topAffiliateRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async create(data: CreateWdigetTopAffiliateDTO) {
    try {
      return await this.topAffiliateRepository.save(
        this.topAffiliateRepository.create(data),
      );
    } catch (error) {
      throw new NotFoundException();
    }
  }

  async findThisPeriode() {
    try {
      return await this.topAffiliateRepository.findOne({
        where: {
          start: LessThanOrEqual(new Date()),
          end: MoreThan(new Date()),
        },
      });
    } catch (error) {
      console.log(error);
    }
  }

  async updateTopAffiliate(payload: any) {
    try {
      const thisPeriode = await this.findThisPeriode();
      if (!thisPeriode) throw new NotFoundException();
      thisPeriode.top_ten = payload;
      return thisPeriode.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async getRankAffiliate() {
    const data = await this.entityManager.query(`
        SELECT
          u.id AS id,
          u.name AS name,
          u.avatar AS img,
        COALESCE(SUM(o.amount), 0) + COALESCE(parent_orders.parent_total_order_amount, 0) AS omset
        FROM
          ${this.db}.user u
        CROSS JOIN
          ${this.db}.widget_top_affiliate w
        LEFT JOIN
          ${this.db}.order o ON u.id = o.user_id AND o.status = 'completed' AND o.updated_at >= w.start AND o.updated_at <= w.end
        LEFT JOIN (
          SELECT
            u.parent_id,
            COALESCE(SUM(o.amount), 0) AS parent_total_order_amount
          FROM
            ${this.db}.user u
          CROSS JOIN
            ${this.db}.widget_top_affiliate w
          LEFT JOIN
            ${this.db}.order o ON u.id = o.user_id WHERE o.status = 'completed' AND o.updated_at >= w.start AND o.updated_at <= w.end
          GROUP BY
            u.parent_id
        ) AS parent_orders ON u.id = parent_orders.parent_id
        WHERE
          w.start <= NOW()
          AND w.end >= NOW()
        GROUP BY
          u.id, parent_orders.parent_total_order_amount
        HAVING
        COALESCE(SUM(o.amount), 0) + COALESCE(parent_orders.parent_total_order_amount, 0) > 0
        ORDER BY
          omset DESC;
    `);

    return data;
  }

  async getTopTenAffiliate() {
    try {
      const thisPeriode = await this.findThisPeriode();
      if (!thisPeriode) throw new NotFoundException();

      const data = await this.topAffiliateRepository.findOne({
        select: { top_ten: true },
        where: {
          start: LessThanOrEqual(new Date()),
          end: MoreThanOrEqual(new Date()),
        },
      });

      if (!data) throw new NotFoundException();
      const limit = 10;

      const limitedData = data.top_ten.slice(0, limit);

      return limitedData;
    } catch (error) {}
  }

  async updateSocketAffiliateData() {
    const thisPeriode = await this.findThisPeriode();
    if (!thisPeriode) throw new NotFoundException();

    const rank_affiliate = await this.getRankAffiliate();
    await this.updateTopAffiliate(rank_affiliate);
    const top_ten_affiliate = await this.getTopTenAffiliate();
    this.socketGateway.server.emit('NewTopAffiliate', {
      data: top_ten_affiliate,
    });
  }
}
