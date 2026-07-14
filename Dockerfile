# Usa Node.js 22.13.0
FROM node:22.13.0-alpine

# Establece el directorio de trabajo
WORKDIR /app

# Copia los archivos de dependencias
COPY package*.json ./

# Instala dependencias
RUN npm install 

# Copia el resto del proyecto
COPY . .

# Genera Prisma Client (si usas Prisma)
RUN npx prisma generate

# ⚠️ IMPORTANTE: compila NestJS
RUN npm run build

# Expone el puerto (cambia si usas otro)
EXPOSE 3000

# Comando para ejecutar la app
CMD ["npm", "run", "start:prod"]


# EASY PANEL DOCKERFILE
# # Usa Node.js estable
# FROM node:22.13.0-alpine

# # Directorio de trabajo
# WORKDIR /app

# # Copiar dependencias
# COPY package*.json ./

# # Instalar solo dependencias de producción
# RUN npm install --only=production

# # Copiar proyecto completo
# COPY . .

# # Build de NestJS
# RUN npm run build

# # Generar Prisma Client después del build
# RUN npx prisma generate

# # Puerto expuesto
# EXPOSE 3000

# # Pasar variables al contenedor (importante en Alpine + Swarm)
# ENV NODE_ENV=production

# # Comando para ejecutar NestJS
# CMD ["npm", "run", "start:prod"]
