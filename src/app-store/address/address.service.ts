import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { Address } from '../../entities/address.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateAddressDto } from './dto/create-address.dto';
import { User } from '../../entities/user.entity';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { UpdateAddressDto } from './dto/update-address.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';

@Injectable()
export class AddressService {
  constructor(
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
  ) {}

  @Inject(ShipperService)
  private readonly shipperService: ShipperService;

  findOne(fields: EntityCondition<Address>): Promise<NullableType<Address>> {
    return this.addressRepository.findOne({
      where: fields,
    });
  }

  async getAll(user: User): Promise<Address[]> {
    return await this.addressRepository.find({
      where: {
        user: { id: user.id },
      },
    });
  }

  async create(
    createAddressDto: CreateAddressDto,
    user: User,
  ): Promise<Address> {
    const addresses = await this.addressRepository.count({
      where: {
        user: { id: user.id },
      },
    });

    if (addresses >= 5) {
      throw new BadRequestException('Maximum UserAddress is 5');
    }

    if (!addresses) {
      Object.assign(createAddressDto, { is_default: true });
    }

    const data = await this.shipperService.getAreaById(
      createAddressDto.area_id,
    );

    if (data && data.id) {
      const destination = {
        address: createAddressDto.address,
        direction: createAddressDto.direction,
        lat: createAddressDto.lat.toString(),
        lng: createAddressDto.lng.toString(),
        area_id: data.id,
        area_name: data.name,
        city_id: data.city.id,
        city_name: data.city.name,
        country_id: data.country.id,
        country_name: data.country.name,
        postcode: data.postcode,
        province_id: data.province.id,
        province_name: data.province.name,
        suburb_id: data.suburb.id,
        suburb_name: data.suburb.name,
      };
      Object.assign(createAddressDto, { user: user, destination: destination });
    } else {
      throw new BadRequestException('Area not found');
    }

    return this.addressRepository.save(createAddressDto);
  }

  async update(
    id: number,
    updateAddressDto: UpdateAddressDto,
    user: User,
  ): Promise<Address> {
    const address = await this.findOne({ id: id, user: { id: user.id } });

    if (!address) {
      throw new BadRequestException('Address not found');
    }

    if (address.is_default && !updateAddressDto.is_default) {
      throw new BadRequestException('must have 1 default address');
    }

    if (updateAddressDto.is_default) {
      await this.addressRepository
        .createQueryBuilder()
        .update(Address)
        .set({ is_default: false })
        .where({ user: { id: user.id } })
        .execute();
    }

    if (updateAddressDto.area_id) {
      const data = await this.shipperService.getAreaById(
        updateAddressDto.area_id,
      );

      const destination = {
        address: updateAddressDto.address,
        direction: updateAddressDto.direction,
        lat: updateAddressDto.lat.toString(),
        lng: updateAddressDto.lng.toString(),
        area_id: data.id,
        area_name: data.name,
        city_id: data.city.id,
        city_name: data.city.name,
        country_id: data.country.id,
        country_name: data.country.name,
        postcode: data.postcode,
        province_id: data.province.id,
        province_name: data.province.name,
        suburb_id: data.suburb.id,
        suburb_name: data.suburb.name,
      };

      Object.assign(updateAddressDto, { destination: destination });
    }

    Object.assign(address, updateAddressDto);

    return this.addressRepository.save(address);
  }

  async updateDefault(id: number, user: User): Promise<Address> {
    const address = await this.findOne({ id: id, user: { id: user.id } });
    if (!address) {
      throw new BadRequestException('Address not found');
    }
    await this.addressRepository
      .createQueryBuilder()
      .update(Address)
      .set({ is_default: false })
      .where({ user: { id: user.id } })
      .execute();

    Object.assign(address, { is_default: true });

    return await this.addressRepository.save(address);
  }

  async delete(id: number, user: User): Promise<Address> {
    const address = await this.findOne({ id: id, user: { id: user.id } });

    if (!address) {
      throw new BadRequestException('Address not found');
    }

    if (address.is_default) {
      throw new BadRequestException('Cannot delete default address');
    }

    return await this.addressRepository.remove(address);
  }
}
