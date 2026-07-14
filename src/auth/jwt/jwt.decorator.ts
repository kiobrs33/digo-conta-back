import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// TODO: Se usa para obtener el usuario autenticado en los controladores
export const GetUser = createParamDecorator(
  (data: string, ctx: ExecutionContext): any => {
    const req = ctx.switchToHttp().getRequest<{ user?: Record<string, any> }>();
    return data ? req.user?.[data] : req.user;
  },
);
