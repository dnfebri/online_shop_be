import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Expedition } from 'src/entities/expedition.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

@Injectable()
export class ExpeditionService {
    constructor(
        @InjectRepository(Expedition)
        private expeditionRepository: Repository<Expedition>,
    ) { }

    findOne(
        fields: EntityCondition<Expedition>,
    ): Promise<NullableType<Expedition>> {
        return this.expeditionRepository.findOne({
            where: fields,
        });
    }

    findMany(
        fields: EntityCondition<Expedition>,
    ): Promise<Expedition[]> {
        return this.expeditionRepository.find({
            where: fields,
        });
    }
}
