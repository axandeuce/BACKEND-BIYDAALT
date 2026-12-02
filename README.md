# Event Management REST API

- **Оюутны нэр / код**: Anar (ID: 1033)
- **Сэдэв**: Event Management REST API (Venue, Organizer, Event, Ticket)

## Tech Stack
- Node.js, Express, PostgreSQL, Prisma v6.2.1, Swagger UI (/docs), Postman (32 requests)

## Domain Models & onDelete Rules
- **Venue -> Event (onDelete: Restrict)**: Холбоотой event байгаа үед venue устгахыг хориглож 409 Conflict буцаана.
- **Organizer -> Event (onDelete: SetNull)**: Зохион байгуулагчийг устгахад холбоотой event-үүдийн organizerId талбар null болж event-үүд хэвээр үлдэнэ.
- **Event -> Ticket (onDelete: Cascade)**: Event устгахад түүнд хамаарах бүх ticket автоматаар хамт устана.

## Асаах алхам (Setup & Run Locally)
1. `npm install`
2. `.env.example`-ээс хуулж `.env` үүсгэн `DATABASE_URL` болон `PORT` тохируулах (`.env` болон `node_modules` нь `.gitignore`-д орсон тул Git рүү орохгүй).
3. `npx prisma migrate dev` болон `npm run seed` (дахин ажиллуулахад алдаа гарахгүй).
4. `npm run dev` — Swagger UI: `http://localhost:3000/docs`, Postman: `postman_collection.json` Import хийх.

## Мэдэж байгаа дутагдал (Known Limitations)
- JWT Authentication болон эрхийн хяналт хараахан нэмэгдээгүй.
- Автоматжуулсан unit/integration тест (Jest/Supertest) бичигдээгүй тул шалгалтыг postman_collection.json болон Swagger UI ашиглан хийж байгаа.
- Production орчны rate limiting болон нарийвчилсан CORS тохиргоо ороогүй.

<!-- step-1 -->

<!-- step-2 -->

<!-- step-3 -->

<!-- step-4 -->

<!-- step-5 -->

<!-- step-6 -->

<!-- step-7 -->

<!-- step-8 -->

<!-- step-9 -->

<!-- step-10 -->

<!-- step-11 -->
