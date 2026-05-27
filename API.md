# WhiteDot CDC Backend API

All responses use:

```json
{
  "success": true,
  "message": "OK",
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "message": "Invalid request body",
  "details": {}
}
```

## Health

- `GET /health`
- `GET /ready`

`/ready` checks database connectivity.

## Auth

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Login body:

```json
{
  "email": "admin@example.com",
  "password": "StrongPassword123"
}
```

Successful login sets `whitedot_admin_token` as an HTTP-only cookie.

## Public Forms

- `POST /api/public/inquiry`
- `POST /api/public/quote-request`
- `POST /api/public/sample-request`
- `POST /api/public/calculator-submission`

Public form routes are rate-limited.

## Admin Dashboard

- `GET /api/admin/dashboard`

Returns cards, monthly lead status, and recent activity.

## Inquiries

- `GET /api/inquiries?page=1&pageSize=20&search=&status=`
- `GET /api/inquiries/:id`
- `POST /api/inquiries`
- `PATCH /api/inquiries/:id`
- `DELETE /api/inquiries/:id`
- `POST /api/inquiries/:id/notes`
- `PATCH /api/inquiries/:id/status`
- `PATCH /api/inquiries/:id/assign`

## Quote Requests

- `GET /api/quote-requests`
- `GET /api/quote-requests/:id`
- `POST /api/quote-requests`
- `PATCH /api/quote-requests/:id`
- `DELETE /api/quote-requests/:id`

## Sample Requests

- `GET /api/sample-requests`
- `GET /api/sample-requests/:id`
- `POST /api/sample-requests`
- `PATCH /api/sample-requests/:id`
- `DELETE /api/sample-requests/:id`

## Companies

- `GET /api/companies`
- `GET /api/companies/:id`
- `POST /api/companies`
- `PATCH /api/companies/:id`
- `DELETE /api/companies/:id`

Company detail responses include related inquiries, quote requests, sample requests, notes, and calculator submissions.

## Calculator Submissions

- `GET /api/calculator-submissions`
- `GET /api/calculator-submissions/:id`
- `POST /api/calculator-submissions`
- `PATCH /api/calculator-submissions/:id/convert-to-lead`

## Website Settings

- `GET /api/website-settings`
- `PATCH /api/website-settings/:key`

## Documents

- `GET /api/documents`
- `POST /api/documents`
- `PATCH /api/documents/:id`
- `DELETE /api/documents/:id`

This API stores document metadata. File storage should be connected through Supabase Storage, S3, or another storage provider.

## Activity Logs

- `GET /api/activity-log`

## Users

- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/:id`

User creation and updates require `SUPER_ADMIN`.
