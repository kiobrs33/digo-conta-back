import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<any> {
    return next.handle().pipe(
      map((response: any) => {
        // Si el servicio ya retorna un objeto estructurado
        if (
          response &&
          typeof response === 'object' &&
          ('data' in response || 'meta' in response)
        ) {
          return {
            success: true,
            message: response.message ?? 'Operación exitosa',
            data: response.data ?? null,
            meta: response.meta ?? null,
          };
        }

        // Respuesta simple (findOne, create, update, delete)
        return {
          success: true,
          message: 'Operación exitosa',
          data: response ?? null,
        };
      }),
    );
  }
}
