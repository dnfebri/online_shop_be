import {
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/shared/config/config.type';
import * as sharp from 'sharp';
import { S3 } from '@aws-sdk/client-s3';
import * as path from 'path';

@Injectable()
export class FileService {
  private logger = new Logger(FileService.name);
  private _s3: S3;

  constructor(private readonly configService: ConfigService<AllConfigType>) {
    this._s3 = new S3({
      region: this.configService.get('file.awsS3Region', { infer: true }),
      forcePathStyle: true,
      // endpoint: this.configService.getOrThrow('file.awsDefaultS3Url', {
      //   infer: true,
      // }),
      credentials: {
        accessKeyId: this.configService.getOrThrow('file.accessKeyId', {
          infer: true,
        }),
        secretAccessKey: this.configService.getOrThrow('file.secretAccessKey', {
          infer: true,
        }),
      },
    });
  }

  private isImage(file: Express.Multer.File): boolean {
    const filetypes = /jpeg|jpg|png|gif|webp/;
    if (filetypes.test(file.mimetype)) return true;
    return false;

    // if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/i)) {
    //   return false;
    // }
    // return true;
  }

  private isFileSizeAllowed(
    file: Express.Multer.File,
    maxSize: number,
  ): boolean {
    const fileSizeInMB = file.size / (1024 * 1024);
    return fileSizeInMB <= maxSize;
  }

  private async resizeImage(
    fileBuffer: Buffer,
    width: number,
    height: number,
  ): Promise<Buffer> {
    return sharp(fileBuffer).resize(width, height).toBuffer();
  }

  private async uploader(
    file: Express.Multer.File,
    directory?: string,
    resized?: {
      width: number;
      height: number;
    },
    fileNames?: string,
  ): Promise<{ key: string; fileName: string }> {
    try {
      if (!this.isImage(file)) {
        throw new UnsupportedMediaTypeException('File is not an image.');
      }
      const maxLimit = this.configService.getOrThrow('file.maxFileSize', {
        infer: true,
      });
      if (!this.isFileSizeAllowed(file, Number(maxLimit))) {
        throw new PayloadTooLargeException(
          `File size exceeds the allowed limit of ${maxLimit}MB.`,
        );
      }

      const defaultDirectory = 'assets/';
      const fileName =
        fileNames ??
        path
          .parse(file.originalname)
          .name.replace(
            /(\.[\w\d]+)?$/,
            `_${Math.random().toString(36).substring(2, 8)}$1`,
          )
          .replace(/[&\/\\#,+()$~%.'":*?<>{}]/g, '') + '.webp';
      const key =
        (directory ? defaultDirectory + directory + '/' : defaultDirectory) +
        fileName.split(' ').join('_');
      await this._s3.putObject({
        Bucket: this.configService.getOrThrow('file.awsDefaultS3Bucket', {
          infer: true,
        }),
        Body: resized
          ? await this.resizeImage(file.buffer, resized.width, resized.height)
          : file.buffer,
        ACL: 'public-read',
        Key: key,
      });

      return {
        key: key,
        fileName,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(error.message, error.stack);
      throw new InternalServerErrorException(error.message, error);
    }
  }

  async upload(
    file: Express.Multer.File,
    directory?: string,
    resized?: {
      width: number;
      height: number;
    },
  ) {
    return await this.uploader(file, directory, resized);
  }

  async uploadProductImg(file: Express.Multer.File) {
    const resizeOptions = [
      { directory: 'products/small', resized: { width: 100, height: 100 } },
      { directory: 'products/thumbnail', resized: { width: 300, height: 300 } },
      { directory: 'products/medium', resized: { width: 500, height: 500 } },
      { directory: 'products/large', resized: { width: 1000, height: 1000 } },
    ];

    const originalFile = await this.upload(file, 'products');

    await Promise.all(
      resizeOptions.map(({ directory, resized }) =>
        this.uploader(file, directory, resized, originalFile.fileName),
      ),
    );

    return originalFile;
  }

  async deleteImage(key: string) {
    try {
      await this._s3.deleteObject({
        Bucket: this.configService.getOrThrow('file.awsDefaultS3Bucket', {
          infer: true,
        }),
        Key: key,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
