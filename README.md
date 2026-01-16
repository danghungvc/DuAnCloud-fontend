# Enterprise Docs Frontend (Mock-ready)

## Run
```bash
npm install
npm run dev
```

## Mock accounts
- admin@corp.com / 123456
- lan@corp.com / 123456
- minh@corp.com / 123456
- huy@corp.com / 123456

## Switch to real backend later
Create `.env`:
```env
VITE_API_MODE=http
VITE_API_BASE_URL=https://api.yourdomain.com
```
Then implement `src/api/http/httpApi.ts` to match `ApiContract`.
