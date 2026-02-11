QuickGo API – Semana 3 (Prisma + Express)

API REST desarrollada para la Semana 3 de la asignatura Integración y Metodología de la IA.

El proyecto implementa una base de datos relacional utilizando Prisma ORM, con relaciones entre usuarios, productos y órdenes, incluyendo persistencia real y operaciones CRUD completas.

🧱 Arquitectura

Node.js + Express

Prisma ORM

Base de datos SQLite (dev.db)

Patrón API REST

Persistencia real con migraciones.

🗄️ Modelo de Base de Datos

El sistema implementa 4 modelos principales relacionados:

User

Product

Order

OrderItem

Relaciones:

Un User puede tener muchas Orders (1:N)

Una Order pertenece a un User

Una Order tiene muchos OrderItems (1:N)

Cada OrderItem pertenece a un Product.

📊 Diagrama de Base de Datos (Mermaid)

erDiagram
    User ||--o{ Order : creates
    Order ||--o{ OrderItem : contains
    Product ||--o{ OrderItem : included_in

    User {
        Int id PK
        String email UNIQUE
        String name
        Boolean isAdmin
        DateTime createdAt
    }

    Product {
        Int id PK
        String sku UNIQUE
        String name
        Float price
        Int stock
        DateTime createdAt
    }

    Order {
        Int id PK
        Int userId FK
        String status
        Float total
        DateTime createdAt
    }

    OrderItem {
        Int id PK
        Int orderId FK
        Int productId FK
        Int quantity
        Float unitPrice
        DateTime createdAt
    }

⚙️ Instalación

Clonar el repositorio:

git clone <URL_DEL_REPO>
cd quickgo-api-semana3


Instalar dependencias:

npm install


Copiar archivo de entorno:

copy .env.example .env


Ejecutar migraciones:

npx prisma migrate dev


Poblar base de datos con datos de prueba:

npx prisma db seed


Iniciar servidor:

npm run dev


Servidor disponible en:

http://localhost:3000

🔌 Endpoints Disponibles
USERS

GET /users
GET /users/:id

PRODUCTS (CRUD Completo)

GET /products
GET /products/:id
POST /products
PUT /products/:id
PATCH /products/:id
DELETE /products/:id

Ejemplo POST:

{
  "sku": "TEST-001",
  "name": "Producto Test",
  "price": 9.99,
  "stock": 5
}

ORDERS (CRUD Completo con relaciones)

GET /orders
GET /orders/:id
POST /orders
PATCH /orders/:id
DELETE /orders/:id

Ejemplo POST:

{
  "userId": 11,
  "items": [
    { "productId": 12, "quantity": 2 },
    { "productId": 13, "quantity": 1 }
  ]
}


La orden incluye automáticamente:

Datos del usuario

Productos relacionados

Precio unitario persistido

🧪 Datos de Prueba

El archivo prisma/seed.js crea:

5 usuarios

5 productos

2 órdenes

OrderItems relacionados

Permite probar completamente las relaciones.

📁 Estructura del Proyecto
prisma/
  schema.prisma
  seed.js
  migrations/

src/
  app.js

.env.example
README.md
PROMPTS_SEMANA3.md

🤖 Uso de Inteligencia Artificial

Se utilizó IA como herramienta de apoyo para:

Diseño del esquema relacional

Implementación del CRUD

Manejo de relaciones con Prisma

Validaciones y manejo de errores

Las modificaciones realizadas sobre el código generado están documentadas en el archivo:

PROMPTS_SEMANA3.md