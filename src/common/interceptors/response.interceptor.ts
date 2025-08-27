import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiResponse } from '@common/interfaces/api-response.interface';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';

interface ErrorResponse {
  message: string | string[];
  error?: string;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T | null>> {
  constructor(private readonly configService: ConfigService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T | null>> {
    const environment = this.configService.get<string>('NODE_ENV');
    const response = context.switchToHttp().getResponse<Response>();
    return next.handle().pipe(
      map((data: T) => ({
        code: response.statusCode ?? HttpStatus.OK,
        data,
      })),
      catchError((error: Error | HttpException) => {
        const isHttpException = error instanceof HttpException;
        const status = isHttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

        let message: string | string[] = error.message;
        let responseBody: ErrorResponse | undefined;

        if (isHttpException) {
          const res = error.getResponse();
          if (typeof res === 'object' && res !== null) {
            responseBody = res as ErrorResponse;
            if (responseBody.message) message = responseBody.message;
          }
        }

        const response: ApiResponse<null> = {
          code: status,
          message,
        };

        if (responseBody?.error) {
          response.error = responseBody.error;
        }

        if (environment === 'development' || environment === 'staging') {
          response.stackTrace = error.stack;
        }

        throw new HttpException(response, status);
      }),
    );
  }
}
