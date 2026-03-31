import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly appService: AppService) { }

  @EventPattern('user.created')
  async handleUserCreated(
    @Payload() payload: { userId: number; name: string; email: string },
  ) {
    try {
      this.logger.log(
        `Processing user.created payload: ${JSON.stringify(payload)}`,
      );
      await this.appService.sendWelcomeEmail(payload);
    } catch (error) {
      this.logger.error('Error processing user.created event', error);
    }
  }
}
