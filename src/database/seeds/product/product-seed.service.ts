import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductSeedService {
  constructor(
    @InjectRepository(Product)
    private repository: Repository<Product>,
  ) {}

  async run() {
    const countProduct = await this.repository.count();

    const reward = { lvl1: 5, lvl2: 8, lvl3: 6, lvl4: 4, lvl5: 2 };

    if (!countProduct) {
      for (let i = 1; i <= 10; i++) {}
      await this.repository.save(
        this.repository.create([
          {
            imgs: [
              'assets/products/Aditif Oil product_5skms4.webp',
              'assets/products/SHOW Aditif Oil_0x5rv7.webp',
            ],
            slug: 'additive-oil',
            sku: 'MGR001',
            name: 'Additive Oil',
            stock: 78,
            price: 250000,
            description:
              '<p style="text-align: justify;">Magner Additive Oil merupakan produk yang dicampurkan ke dalam oli mesin untuk meningkatkan kinerja oli dan menjaga kesehatan mesin kendaraan.<br></p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Magner Additive Oil merupakan cairan yang mencegah gesekan berlebih antara komponen mesin, membersihkan noda dan kotoran dalam mesin, serta melindungi mesin dari korosi dan aus.<br></p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Belt Dressing Product_75wui2.webp',
              'assets/products/SHOW Belt Dressing_cca2un.webp',
            ],
            slug: 'belt-dressing',
            sku: 'MGR002',
            name: 'Belt Dressing',
            stock: 100,
            price: 75000,
            description:
              '<p style="text-align: justify;">Magner Belt Dressing merupakan cairan dengan formula khusus untuk memperbaiki dan merawat performa belt atau sabuk yang terpasang pada mesin kendaraan atau mesin industri. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Magner Belt Dressing dapat mencegah keausan dini yang membuat berkurangnya daya cengkraman serta dapat memperpanjang usia pemakaian belt menjadi lebih lama.</p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Black Restorer Product_4pmdu7.webp',
              'assets/products/SHOW Black Restorer_hg5g79.webp',
            ],
            slug: 'black-restore-trim',
            sku: 'MGR003',
            name: 'Black Restore Trim',
            stock: 100,
            price: 200000,
            description:
              '<p style="text-align: justify;">Magner Black Restore merupakan cairan yang terbuat dari formula premium untuk mengembalikan warna hitam yang telah memudar pada trim, plastik atau karet kendaraan. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Magner Black Restore memberikan efek daun talas yang melindungi warna hitam saat terkena air hujan atau saat mencuci kendaraan.</p><p style="text-align: justify;"><br></p>',
            is_active: true,
            weight: 100,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Bug and Tar Remover Product_wgg8lt.webp',
              'assets/products/Bug and Tar Remover Product_xcpe88.webp',
              'assets/products/SHOW Bug and Tar Remover_eodsux.webp',
            ],
            slug: 'bug-and-tar-remover',
            sku: 'MGR005',
            name: 'Bug And Tar Remover',
            stock: 100,
            price: 75000,
            description:
              '<p style="text-align: justify;">Magner Bug and Tar Remover merupakan cairan yang diformulasikan khusus untuk menghilangkan noda aspal, minyak, serangga dan kotoran lainnya yang menempel pada body kendaraan. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Magner Bug and Tar Remover dapat digunakan pada permukaan kendaraan, seperti Bodi Mobil, Velg, atau Jendela.</p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Chain Wax Product 100ml_17m7ph.webp',
              'assets/products/Chain Wax Product 100ml_dv8wca.webp',
              'assets/products/SHOW Chain Wax 100_nnnxbu.webp',
            ],
            slug: 'chain-wax',
            sku: 'MGR006',
            name: 'Chain Wax',
            stock: 100,
            price: 125000,
            description:
              '<p style="text-align: justify;">Magner Chain Wax merupakan pelumas yang digunakan pada rantai sepeda untuk mengurangi gesekan dan aus, serta melindungi rantai dari karat dan korosi. Magner Chain Wax biasa digunakan untuk rantai kendaraan roda 2 dan cocok untuk segala jenis rantai. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Chain Wax sendiri tidak menginggalkan kotoran dan debu seperti jenis pelumas rantai lainnya, yang dapat menyebabkan kerusakan pada rantai.</p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Coolant Booster Product_tt2t73.webp',
              'assets/products/SHOW Coolant Booster_la6rzy.webp',
            ],
            slug: 'coolant-booster',
            sku: 'MGR007',
            name: 'Coolant Booster',
            stock: 100,
            price: 200000,
            description:
              '<p style="text-align: justify;">Magner Coolant Booster merupakan carian khusus yang diformulasikan untuk menjaga kinerja radiator agar tetap dingin pada mesin kendaraan. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Magner Coolant Booster membantu menjaga suhu mesin dalam kisaran normal dan mencegah kerusakan pada mesin akibat panas berlebih.</p>',
            is_active: true,
            weight: 300,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Diesel Purge Product_0mxpes.webp',
              'assets/products/SHOW Diesel Purge LABEL_3kv87p.webp',
            ],
            slug: 'diesel-purge-additive-oil',
            sku: 'MGR008',
            name: 'Diesel Purge Additive Oil',
            stock: 100,
            price: 150000,
            description:
              '<p style="text-align: justify;">Magner Diesel Purge diformulasikan dengan komposisi yang tepat untuk membersihkan sistem bahan bakar dan membantu meningkatkan kinerja mesin kendaraan diesel.</p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Magner Diesel Purge bekerja dengan menghilangkan endapan kotoran dan kerak yang menumpuk di dalam ruang bakar mesin, saluran udara, dan saluran bahan bakar.</p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Engine Degreser Product_1e8rng.webp',
              'assets/products/Engine Degreser Product_gvw7nj.webp',
              'assets/products/SHOW Engine Degreaser_hctk7l.webp',
            ],
            slug: 'engine-degreaser',
            sku: 'MGR009',
            name: 'Engine Degreaser',
            stock: 100,
            price: 75000,
            description:
              '<p style="text-align: justify;">Magner Engine Degreaser merupakan cairan untuk membersihkan karat, kerak, sisa oli dan bintik-bintik lain pada ruang mesin. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Semprotkan Magner Engine Degreaser pada Mesin dan tunggu hingga menyerap semua kotoran atau noda. Beberapa menit kemudian semprot mesin dengan air maka mesin akan bersih dan terlihat seperti baru.</p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: [
              'assets/products/Fog Protection Product_0hf5wy.webp',
              'assets/products/Fog Protection Product_sq9r5c.webp',
              'assets/products/SHOW Fog Protection_brt17i.webp',
            ],
            slug: 'fog-protection',
            sku: 'MGR010',
            name: 'Fog Protection',
            stock: 100,
            price: 80000,
            description:
              '<p style="text-align: justify;">Magner Fog Protection merupakan cairan yang berguna untuk melindungi permukaan kaca dari terbentuknya kabut atau embun yang dapat mengganggu visibilitas atau kualitas penglihatan pada saat berkendara. </p><p style="text-align: justify;"><br></p><p style="text-align: justify;">Fog protection dapat digunakan pada kaca bagian dalam kendaraan atau spion.</p>',
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
        ]),
      );
    }
  }
}
