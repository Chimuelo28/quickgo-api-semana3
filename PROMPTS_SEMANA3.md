PROMPTS UTILIZADOS – SEMANA 3
Integración y Metodología de la IA

Este documento describe los prompts utilizados durante el desarrollo de la Semana 3, el objetivo de cada uno y las modificaciones realizadas al código generado.

Prompt 1 – Diseño Inicial del Esquema Prisma
🎯 Objetivo

Diseñar un esquema de base de datos relacional para la aplicación QuickGo, cumpliendo con el requisito de mínimo 3 tablas relacionadas.

📝 Prompt Utilizado

Actúa como un arquitecto backend experto en Prisma ORM. Necesito diseñar un esquema de base de datos para una API de e-commerce tipo delivery. Debe incluir al menos 3 tablas relacionadas (Users, Orders, Products). Cada tabla debe tener mínimo 4-5 campos, IDs autoincrementales, campos únicos donde corresponda y relaciones correctamente definidas.

📌 Resultado Obtenido

La IA propuso un esquema con:

User

Product

Order

OrderItem

Incluyendo relaciones 1:N y claves foráneas.

✏ Modificaciones Realizadas

Se añadió el campo isAdmin en User para simular roles.

Se añadió el campo total en Order para futura expansión.

Se definió sku como campo @unique en Product.

Se ajustaron tipos de datos (Float para price, DateTime con @default(now())).

Prompt 2 – Implementación CRUD con Prisma
🎯 Objetivo

Generar estructura base de endpoints CRUD usando Express y Prisma Client.

📝 Prompt Utilizado

Genera un CRUD completo para Products usando Express y Prisma Client, incluyendo validaciones básicas y manejo de errores.

📌 Resultado Obtenido

Se generaron endpoints:

GET /products

GET /products/:id

POST /products

PUT /products/:id

PATCH /products/:id

DELETE /products/:id

✏ Modificaciones Realizadas

Se añadieron validaciones manuales para tipos de datos.

Se agregó manejo específico de errores Prisma (P2002, P2025).

Se añadió paginación básica con skip/take.

Prompt 3 – Relaciones y Órdenes con Items
🎯 Objetivo

Implementar creación de órdenes con múltiples productos relacionados.

📝 Prompt Utilizado

Muéstrame cómo crear una orden en Prisma que incluya múltiples items relacionados a productos existentes, asegurando que se almacene el precio unitario al momento de la compra.

📌 Resultado Obtenido

Se implementó:

POST /orders

Inclusión automática de relaciones con include

Uso de Prisma transaction para eliminar órdenes

✏ Modificaciones Realizadas

Se añadió validación de existencia de productId antes de crear la orden.

Se implementó un Map para asociar precios correctamente.

Se añadió manejo del error P2003 (clave foránea inválida).

Prompt 4 – Seed de Datos
🎯 Objetivo

Generar datos de prueba coherentes para demostrar relaciones funcionales.

📝 Prompt Utilizado

Genera un archivo seed.js para Prisma que cree mínimo 5 usuarios, 5 productos y 2 órdenes con items relacionados.

📌 Resultado Obtenido

Se generaron registros de prueba con relaciones correctas.

✏ Modificaciones Realizadas

Se ajustaron emails para garantizar unicidad.

Se verificaron IDs reales antes de crear órdenes.

Se validó persistencia reiniciando el servidor.

Reflexión sobre el Uso de IA

La IA fue utilizada como herramienta de apoyo para acelerar el diseño del esquema y la implementación inicial del CRUD. Sin embargo:

Se realizaron modificaciones manuales en validaciones y manejo de errores.

Se ajustaron relaciones para asegurar integridad referencial.

Se corrigieron errores de ejecución relacionados con procesos en puerto 3000.

Se verificó manualmente la persistencia real en la base de datos.

El código final no es una copia directa, sino una versión adaptada y comprendida, con pruebas reales de funcionamiento y ajustes realizados durante el desarrollo.

Conclusión

El uso de IA permitió optimizar el proceso de desarrollo, pero cada componente fue probado y validado manualmente para garantizar funcionamiento correcto, persistencia y cumplimiento de los requisitos académicos.