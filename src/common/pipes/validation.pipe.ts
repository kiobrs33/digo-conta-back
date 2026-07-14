import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';

export const GlobalValidationPipe = new ValidationPipe({
  whitelist: true, // Elimina propiedades no incluidas en el DTO
  forbidNonWhitelisted: false, // Lanza error si envían propiedades no permitidas
  transform: true, // Transforma payloads a sus clases DTO
  transformOptions: {
    // Opciones de transformación
    enableImplicitConversion: true,
  },
  exceptionFactory: (errors: ValidationError[]) => {
    const formattedErrors = errors.map((error) => ({
      field: error.property,
      errors: Object.values(error.constraints || {}),
    }));

    return new BadRequestException({
      message: 'Error de validación',
      errors: formattedErrors,
    });
  },
});
