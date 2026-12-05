# tiniping-drawing 작업 규칙

- 이 프로젝트는 원격 환경에서 실시간으로 결과물을 확인하기 위해 GitHub(`ghga20-ui/tiniping-workbook`) 및 Cloudflare Workers Assets(`tiniping-workbook`)에 연결되어 있습니다.
- **수정 후 즉시 배포 원칙**: 코드나 에셋을 수정하고 검증이 끝나면, 별도 요청이 없더라도 변경 사항을 커밋·푸시(`git push`)하고 `npx wrangler deploy`로 Cloudflare에 즉시 반영한 뒤 라이브 URL을 함께 보고합니다.
- 로컬 PDF 확인이 필요할 때는 `node scripts/build-pdf.mjs`를 사용합니다 (`output/`은 `.gitignore` 및 `.assetsignore`로 제외됨).
