# File-Uploader

Users can sign in, organize uploads in nested folders, and download or delete their own files.

Built for [The Odin Project](https://www.theodinproject.com/lessons/nodejs-file-uploader).

[🔗 Live Preview](https://file-uploader-9izg.onrender.com)

## Tech stack

- Node.js, Express, EJS, HTML, CSS, and JavaScript
- Passport Local, bcryptjs, express-session, express-validator, and Multer
- Neon for PostgreSQL, accessed through Prisma ORM
- Supabase Storage for the private `uploads` bucket
- Render for hosting

## Database schema

```mermaid
erDiagram
    User ||..o{ Folder : owns
    User ||..o{ File : owns
    Folder |o..o{ Folder : nests
    Folder |o..o{ File : contains

    User {
        Int id PK
        String username UK
        String password "bcrypt hash"
        DateTime createdAt
    }

    Folder {
        Int id PK
        String name
        DateTime createdAt
        DateTime updatedAt
        Int userId FK
        Int parentId FK "optional"
    }

    File {
        Int id PK
        String filename
        String path UK "Supabase object key"
        Int size "bytes"
        String mimeType
        DateTime createdAt
        DateTime updatedAt
        Int userId FK
        Int folderId FK "optional"
    }

    Session {
        String id PK
        String sid UK
        String data
        DateTime expiresAt
    }
```

Only empty folders can be deleted.

[Full Prisma schema](prisma/schema.prisma)

## Environment variables

Set these in a local `.env` file or in Render's environment settings.

| Variable              | Purpose                                                          |
| --------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL`        | Pooled Neon PostgreSQL connection URL used by the app.           |
| `DIRECT_URL`          | Direct Neon PostgreSQL connection URL used by Prisma migrations. |
| `SESSION_SECRET`      | Secret used to sign Express session cookies.                     |
| `SUPABASE_URL`        | Supabase project URL.                                            |
| `SUPABASE_SECRET_KEY` | Server-only key for accessing the private `uploads` bucket.      |
| `PORT`                | Optional HTTP port. Defaults to `3000`.                          |

## Credits

General icons by [Material Design Icons](https://pictogrammers.com/library/mdi/).
