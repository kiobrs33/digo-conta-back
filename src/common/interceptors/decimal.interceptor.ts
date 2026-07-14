// src/common/interceptors/decimal.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/index-browser';
import { Observable, map } from 'rxjs';
// import { Decimal } from '@prisma/client/runtime/library';

function transformDecimals(data: any): any {
  if (Array.isArray(data)) {
    return data.map(transformDecimals);
  }

  if (data instanceof Decimal) {
    return Number(data.toString());
  }

  if (data instanceof Date) {
    return data;
  }

  if (data !== null && typeof data === 'object') {
    const result: Record<string, any> = {};
    for (const key in data) {
      result[key] = transformDecimals(data[key]);
    }
    return result;
  }

  return data;
}

@Injectable()
export class DecimalInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(map((data) => transformDecimals(data)));
  }
}
