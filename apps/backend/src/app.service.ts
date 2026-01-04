import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): object {
    return {
      message: 'Welcome to HRMS API',
      version: '1.0.0',
      status: 'running',
    };
  }
}

