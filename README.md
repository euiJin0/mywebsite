# Eui Jin Personal Website

Eui Jin을 처음 만나는 사람에게 관심사와 작업 방식을 소개하는 개인 웹사이트입니다.

## 로컬 실행

```bash
npm install
npm run dev
```

## 검증

```bash
npm test
npm run build:firebase
```

## Firebase Hosting 배포

Firebase 프로젝트 `mywebsite-1fed2`와 연결되어 있습니다.

```bash
npm run deploy:firebase
```

공개 주소: <https://mywebsite-1fed2.web.app>

Firebase Hosting용 정적 페이지는 기존 `app/page.tsx`와
`app/globals.css`를 그대로 사용해 빌드됩니다.
