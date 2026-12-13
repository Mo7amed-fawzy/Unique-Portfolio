import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  Post,
  Req,
} from '@nestjs/common';
import type { IncomingMessage } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EnquiriesService } from './enquiries.service.js';
import { parseEnquiry } from './enquiry.js';

@Controller()
export class StudioController {
  constructor(
    @Inject(EnquiriesService) private readonly enquiries: EnquiriesService,
  ) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'unique-studio-api' };
  }

  @Get('projects')
  projects(): unknown {
    return JSON.parse(readFileSync(resolve('content/projects.json'), 'utf8'));
  }

  @Post('enquiries')
  createEnquiry(
    @Body() body: unknown,
    @Headers('idempotency-key') key: string | undefined,
    @Req() request: IncomingMessage,
  ) {
    if (
      !key ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        key,
      )
    )
      throw new BadRequestException('A valid submission key is required.');
    const enquiry = parseEnquiry(body);
    if (!enquiry)
      throw new BadRequestException('Please check the enquiry details.');
    return this.enquiries.save(
      key,
      enquiry,
      request.socket.remoteAddress || 'unknown',
    );
  }
}
