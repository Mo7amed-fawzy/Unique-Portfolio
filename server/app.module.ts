import { Module } from '@nestjs/common';
import { StudioController } from './studio.controller.js';
import { EnquiriesService } from './enquiries.service.js';

@Module({ controllers: [StudioController], providers: [EnquiriesService] })
export class AppModule {}
