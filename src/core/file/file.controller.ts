import {
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileService } from './file.service';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Files')
@Controller({
  path: 'files',
  version: '1',
})
export class FilesController {
  constructor(private readonly fileService: FileService) {}

  @Post('single')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    return this.fileService.upload(file);
  }

  @Post('multi')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('files'))
  async uoloadMulti(@UploadedFiles() files: Express.Multer.File[]) {
    return Promise.all(
      files.map(async (file) => await this.fileService.upload(file)),
    );
  }

  @Post('multi-size')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uoloadMultiSize(@UploadedFile() file: Express.Multer.File) {
    return Promise.all(
      [
        { directory: 'thumbnail', resized: { width: 100, height: 100 } },
        { directory: 'small', resized: { width: 300, height: 300 } },
        { directory: 'medium', resized: { width: 500, height: 500 } },
        { directory: 'large', resized: { width: 1000, height: 1000 } },
      ].map(
        async ({ directory, resized }) =>
          await this.fileService.upload(file, directory, resized),
      ),
    );
  }
}
