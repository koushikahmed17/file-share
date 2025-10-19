import { Module } from '@nestjs/common';
import { SignalingModule } from './modules/signaling/signaling.module';

@Module({
  imports: [SignalingModule],
})
export class AppModule {}
