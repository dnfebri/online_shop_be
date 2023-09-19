import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from 'src/entities/payment.entity';
import { PaymentGroup, PaymentProvider } from 'src/enums';
import { Repository } from 'typeorm';

@Injectable()
export class PaymentSeedService {
  constructor(
    @InjectRepository(Payment)
    private repository: Repository<Payment>,
  ) {}

  async run() {
    const count = await this.repository.count();

    if (count === 0) {
      await this.repository.save(
        this.repository.create([
          {
            provider: PaymentProvider.BALANCE,
            group: PaymentGroup.WALLET,
            name: 'Saldo',
            code: 'BALANCE',
            fee_flat: 0,
            fee_percentage: 0,
            min_amount: 0,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Central Asia',
            code: 'BCA',
            how_to_pay: [
              {
                name: 'ATM',
                header: [
                  {
                    name: 'Temukan ATM Terdekat',
                    content: ['Masukkan Kartu ATM BCA', 'Masukkan PIN'],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      "Pilih menu 'Transaksi Lainnya'",
                      "Pilih menu 'Transfer'",
                      "Pilih menu 'ke Rekening BCA Virtual Account'",
                      "Masukkan Nomor Virtual Account Anda [ACCOUNT_NUMBER]. Tekan 'Benar' untuk melanjutkan",
                      "Di halaman konfirmasi, pastikan detil pembayaran sudah sesuai seperti No VA, Nama, Perus/Produk dan Total Tagihan, tekan 'Benar' untuk melanjutkan",
                      "Tekan 'Ya' jika sudah benar",
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'IBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Lakukan log in pada aplikasi KlikBCA Individual (https://ibank.klikbca.com)',
                      "Pilih 'Transfer Dana', kemudian pilih 'Transfer ke BCA Virtual Account'",
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Masukkan Nomor Virtual Account [ACCOUNT_NUMBER]',
                      "Pilih 'Lanjutkan'",
                      "Masukkan 'RESPON KEYBCA APPLI 1' yang muncul pada Token BCA anda, kemudian tekan tombol 'Kirim'",
                      'Masukkan kode autentikasi',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'MBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka aplikasi BCA Mobile',
                      "Pilih menu 'm-BCA', kemudian masukkan kode akse m-BCA",
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      "Pilih 'm-Transfer', kemudian pilih 'BCA Virtual Account'",
                      "Masukkan Nomor Virtual Account anda [ACCOUNT_NUMBER], kemudian tekan 'OK'",
                      "Tekan tombol 'Kirim' yang berada di sudut kanan atas aplikasi untuk melakukan transfer",
                      "Tekan 'OK' untuk melanjutkan pembayaran",
                      'Masukkan PIN Anda untuk meng-otorisasi transaksi',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
            ],

            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 50000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Rakyat Indonesia',
            code: 'BRI',
            how_to_pay: [
              {
                name: 'ATM',
                header: [
                  {
                    name: 'Temukan ATM Terdekat',
                    content: [
                      'Masukkan kartu, kemudian pilih bahasa dan masukkan PIN anda',
                      "Pilih 'Transaksi Lain' dan pilih 'Pembayaran'",
                      "Pilih menu 'Lainnya' dan pilih 'Briva'",
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Masukkan Nomor Virtual Account 1328237810938 dan jumlah yang ingin anda bayarkan',
                      "Periksa data transaksi dan tekan 'YA'",
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'MBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka aplikasi BRI Mobile Banking, masukkan USER ID dan PIN anda',
                      "Pilih 'Pembayaran' dan pilih 'Briva'",
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Masukkan Nomor Virtual Account 1328237810938 dan jumlah yang ingin anda bayarkan',
                      'Masukkan PIN Mobile Banking BRI',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
            ],
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Mandiri',
            code: 'MANDIRI',
            how_to_pay: [
              {
                name: 'ATM',
                header: [
                  {
                    name: 'Temukan ATM Terdekat',
                    content: [
                      'Masukkan ATM dan tekan "Bahasa Indonesia"',
                      'Masukkan PIN, lalu tekan "Benar"',
                      'Pilih "Pembayaran", lalu pilih "Multi Payment"',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      "Masukkan kode perusahaan '88608' (88608 XENDIT), lalu tekan 'BENAR'",
                      "Masukkan Nomor Virtual Account [ACCOUNT_NUMBER], lalu tekan 'BENAR'",
                      'Masukkan nominal yang ingin di transfer, lalu tekan "BENAR"',
                      'Informasi pelanggan akan ditampilkan, pilih nomor 1 sesuai dengan nominal pembayaran kemudian tekan "YA"',
                      'Konfirmasi pembayaran akan muncul, tekan "YES", untuk melanjutkan',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Simpan bukti transaksi anda',
                      'Transaksi anda berhasil',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'LIVIN BY MANDIRI',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka aplikasi Livin by Mandiri, masukkan PASSWORD atau lakukan verifikasi wajah',
                      "Pilih menu 'IDR Transfer'",
                      "Pilih 'Transfer to new recipient'",
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Masukkan nomor Virtual Account [ACCOUNT_NUMBER]',
                      'Konfirmasi detail VA dan klik "Continue"',
                      'Masukkan nominal yang ingin dibayarkan (jika tidak terisi secara otomatis)',
                      'Tinjau dan konfirmasi detail transaksi anda, lalu klik "Continue"',
                      'Selesaikan transaksi dengan memasukkan MPIN anda',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Setelah transaksi pembayaran Anda selesai, simpan bukti pembayaran',
                      'Invoice ini akan diperbarui secara otomatis. Ini bisa memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
            ],
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Permata',
            code: 'PERMATA',
            how_to_pay: [
              {
                name: 'ATM',
                header: [
                  {
                    name: 'Temukan ATM Terdekat',
                    content: [
                      'Masukkan kartu ATM Permata anda',
                      'Masukkan PIN',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih menu "Transaksi Lainnya"',
                      'Pilih menu "Pembayaran"',
                      'Pilih menu "Pembayaran Lainnya"',
                      'Pilih menu "Virtual Account"',
                      'Masukkan Nomor Virtual Account [ACCOUNT_NUMBER]',
                      'Lalu pilih rekening debet yang akan digunakan',
                      'Konfirmasi detail transaksi anda',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'IBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka situs https://www.permatanet.com kemudian login',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih "Pembayaran Tagihan"',
                      'Pilih "Virtual Account"',
                      'Masukk Nomor Virtual Account [ACCOUNT_NUMBER]',
                      'Periksa kembali detail pembayaran anda',
                      'Masukkan otentikasi transaksi/token',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'MBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka aplikasi PermataMobile Internet',
                      'Masukkan User ID dan Password',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih "Pembayaran Tagihan"',
                      'Pilih "Virtual Account"',
                      'Masukk Nomor Virtual Account [ACCOUNT_NUMBER]',
                      'Masukkan otentikasi transaksi/token',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
            ],
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Negara Indonesia',
            code: 'BNI',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 50000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank CIMB',
            code: 'CIMB',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Development Bank of Singapore',
            code: 'DBS',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
            is_active: false,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Jabar Banten',
            code: 'BJB',
            fee_flat: 4500,
            fee_percentage: 0,
            how_to_pay: [
              {
                name: 'ATM',
                header: [
                  {
                    name: 'Temukan ATM Terdekat',
                    content: ['Masukkan kartu ATM BJB anda', 'Masukkan PIN'],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      "Pilih menu 'Transaksi Lainnya'",
                      "Pilih menu 'Virtual Account'",
                      'Lalu pilih rekening debet yang akan digunakan',
                      'Masukkan Nomor Virtual Account [ACCOUNT_NUMBER]',
                      'Konfirmasi detail transaksi anda',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'IBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka halaman https://ib.bankbjb.co.id/bjb.net',
                      'Masukkan User ID dan Password',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih menu "Virtual Account"',
                      'Lalu pilih rekening debet yang akan digunakan',
                      'Masukk Nomor Virtual Account [ACCOUNT_NUMBER]',
                      'Konfirmasi detail transaksi anda',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'MBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka aplikasi BJB Mobile',
                      'Masukkan User ID dan Password',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      "Pilih menu 'Virtual Account'",
                      'Lalu pilih rekening debet yang akan digunakan',
                      'Masukkan Nomor Virtual Account Anda [ACCOUNT_NUMBER]',
                      'Konfirmasi detail transaksi anda',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
            ],
            min_amount: 10000,
            max_amount: 2000000000,
            is_active: false,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Neo Commerce',
            code: 'BNC',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
            is_active: false,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Sahabat Sampoerna',
            code: 'SAHABAT_SAMPOERNA',
            fee_flat: 4500,
            fee_percentage: 0,
            how_to_pay: [
              {
                name: 'ATM',
                header: [
                  {
                    name: 'Temukan ATM Terdekat',
                    content: [
                      'Masukkan kartu ATM anda.',
                      'Pilih bahasa.',
                      'Masukkan PIN ATM anda',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih menu "Lainnya"',
                      'Pilih menu "Transfer ke Bank Sahabat Sampoerna"',
                      'Masukkan angka virtual account [ACCOUNT_NUMBER]. Pastikan kembali bahwa angka virtual account yang Anda masukkan sesuai dengan yang tertera',
                      'Masukkan jumlah pembayaran dalam nominal Rupiah sesuai dengan yang tertera. Mohon pastikan jumlah nominal yang Anda masukkan adalah nominal yang benar. Pembayaran dengan perbedaan nominal dapat menyebabkan kegagalan transaksi',
                      'Konfirmasi kembali seluruh detail transaksi.',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai.',
                      'Setelah transaksi anda selesai, invoice ini akan di-update secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit.',
                    ],
                  },
                ],
              },
              {
                name: 'IBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Buka situs https://ibank.banksampoerna.co.id',
                      'Masukkan User ID dan Password',
                      'Pilih "Transfer"',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih sumber dana Anda',
                      'Pilih "Bank Sahabat Sampoerna" sebagai rekening bank tujuan',
                      'Masukkan angka virtual account [ACCOUNT_NUMBER]. Pastikan kembali bahwa angka virtual account yang Anda masukkan sesuai dengan yang tertera.',
                      'Masukkan jumlah pembayaran dalam nominal Rupiah sesuai dengan yang tertera. Mohon pastikan jumlah nominal yang Anda masukkan adalah nominal yang benar. Pembayaran dengan perbedaan nominal dapat menyebabkan kegagalan transaksi.',
                      'Konfirmasi kembali seluruh detail informasi transaksi. Lakukan verifikasi dengan token bank serta PIN dan/anchortau password untuk melanjutkan transaksi, apabila dibutuhkan.',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
              {
                name: 'MBANKING',
                header: [
                  {
                    name: 'Masuk Ke Akun Anda',
                    content: [
                      'Akses Sampoerna Mobile Banking melalui handphone',
                      'Masukkan User ID dan Password',
                      'Pilih menu "Transfer"',
                    ],
                  },
                  {
                    name: 'Detail Pembayaran',
                    content: [
                      'Pilih sumber dana Anda.',
                      'Pilih "Bank Sahabat Sampoerna" sebagai rekening bank tujuan.',
                      'Masukkan angka virtual account [ACCOUNT_NUMBER]. Pastikan kembali bahwa angka virtual account yang Anda masukkan sesuai dengan yang tertera.',
                      'Masukkan jumlah pembayaran dalam nominal Rupiah sesuai dengan yang tertera. Mohon pastikan jumlah nominal yang Anda masukkan adalah nominal yang benar. Pembayaran dengan perbedaan nominal dapat menyebabkan kegagalan transaksi.',
                      'Konfirmasi transaksi dan masukkan password Anda.',
                    ],
                  },
                  {
                    name: 'Transaksi Berhasil',
                    content: [
                      'Transaksi Anda telah selesai',
                      'Setelah transaksi anda selesai, invoice ini akan diupdate secara otomatis. Proses ini mungkin memakan waktu hingga 5 menit',
                    ],
                  },
                ],
              },
            ],
            min_amount: 10000,
            max_amount: 100000000,
            is_active: false,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.QRIS,
            name: 'QRIS',
            code: 'QRIS',
            fee_flat: 700,
            fee_percentage: 0.7,
            min_amount: 10000,
            max_amount: 100000000,
          },
          // {
          //   provider: PaymentProvider.XENDIT,
          //   group: PaymentGroup.E_WALLET,
          //   name: 'OVO',
          //   code: 'ID_OVO',
          //   fee_flat: 0,
          //   fee_percentage: 1.5,
          //   min_amount: 10000,
          //   max_amount: 100000000,
          // },
          // {
          //   provider: PaymentProvider.XENDIT,
          //   group: PaymentGroup.E_WALLET,
          //   name: 'Dana',
          //   code: 'ID_DANA',
          //   fee_flat: 0,
          //   fee_percentage: 1.5,
          //   min_amount: 10000,
          //   max_amount: 100000000,
          // },
          // {
          //   provider: PaymentProvider.XENDIT,
          //   group: PaymentGroup.E_WALLET,
          //   name: 'LinkAja',
          //   code: 'ID_LINKAJA',
          //   fee_flat: 0,
          //   fee_percentage: 1.5,
          //   min_amount: 10000,
          //   max_amount: 100000000,
          // },
          // {
          //   provider: PaymentProvider.XENDIT,
          //   group: PaymentGroup.E_WALLET,
          //   name: 'ShoopePay',
          //   code: 'ID_SHOPEEPAY',
          //   fee_flat: 0,
          //   fee_percentage: 2,
          //   min_amount: 10000,
          //   max_amount: 100000000,
          // },
          // {
          //   provider: PaymentProvider.XENDIT,
          //   group: PaymentGroup.E_WALLET,
          //   name: 'AstraPay',
          //   code: 'ID_ASTRAPAY',
          //   fee_flat: 0,
          //   fee_percentage: 1.5,
          //   min_amount: 10000,
          //   max_amount: 100000000,
          // },
          // {
          //   provider: PaymentProvider.XENDIT,
          //   group: PaymentGroup.E_WALLET,
          //   name: 'JeniusPay',
          //   code: 'ID_JENIUSPAY',
          //   fee_flat: 0,
          //   fee_percentage: 2.0,
          //   min_amount: 10000,
          //   max_amount: 100000000,
          // },
        ]),
      );
    }
  }
}
