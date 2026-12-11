# Celeb.st Unlock

Loon/Surge/Quantumult X plugin for celeb.st

## Features
- 🔓 Unlock VIP locked videos
- 🛡️ Block ads and tracking (earmuffpostnasalrisotto.com, a.celeb.st ad APIs)
- 🍪 Auto-set VIP account cookie (celeb_account=1)

## Installation

### Loon
1. Download: https://raw.githubusercontent.com/lvyyyy12/CelebUnlock/main/Celeb_Unlock.lpx
2. Open in Loon → Install Plugin

### Surge
1. Download .sgmodule or use Loon .lpx (Surge supports .lpx)

### Quantumult X
1. Add rewrite rules from the .lpx file

## MITM Hostnames
```
celeb.st, i.yf921a.st, m.yf921a.st, a.celeb.st, earmuffpostnasalrisotto.com
```

## How it works
1. **AdBlock**: Blocks ad/tracking requests to earmuffpostnasalrisotto.com and a.celeb.st ad endpoints
2. **Unlock**: Modifies API responses to set `locked: false` on videos and construct m3u8 URLs
3. **Cookie**: Sets `celeb_account=1` cookie to simulate VIP login

## API Endpoints Unlocked
- `GET /api/v1/creator/{creator}/media` - Creator media list (images/videos)
- Video pages with embedded media data

## Video CDN
Unlocked videos use: `https://m.yf921a.st/videos/{id}/video.m3u8`
