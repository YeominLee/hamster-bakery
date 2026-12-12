# V5.0 이미지 제작 체크포인트

2026-12-13 KST · test/v50-art · 정식 출시 보류

- 기준 커밋 a49a6b6 이후 10장 단위 커밋 26개. 마지막 10장 커밋 7c58d4d.
- 생성 및 이미지 검수 267/322. 햄스터 48, 빵 24, 사치품과 섬 24, 가구 105, 재료 8, 부동산 6, 지점 8, 인수 4, 프로젝트 4, 주식 6, 대회 6, 도구 3, 아이콘 21.
- 이미지 도구 429 usage_limit_reached. resets_at 1797159595, 한국 시간 2026-12-13 19시 59분 55초. 이 시각 이후 재개. 사용자 요청으로 왕실 햄찌의 쿠키·도장 왕관 문양을 상하 반전한 세 장면 보존.
- 마지막 묶음 3/10은 icons/cupcake, diamond, flour. 다음 7개는 icons/egg, globe, gold-medal, graduation, hamster, handbag, house. 그 뒤 assets/v50/manifest.json에서 status가 missing인 나머지 아이콘 34개 및 backgrounds 14개. 총 55개 남음. 최신 Git과 실제 파일 우선. 원본이 있으면 재생성하지 말고 먼저 등록 시도.
- 원본은 originals/<그룹>/<ID>.png, 게임 파일은 assets/v50 아래. 개별 생성, 실제 알파, 짧은 변 1024 이상. node v50-build.cjs originals 실행. 검수한 항목만 review approved로 갱신. node v50-build.cjs 및 node v50-test.cjs로 검사. PowerShell에서 필요하면 $env:NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules" 설정.
- Chrome 모바일 크기에서 캐릭터 16종을 수집 도감 버튼으로 선택하고 합성 touchstart/touchend와 완료 호출로 각 상태 경로 확인. 도감 빵 24종, 상점 사치품·섬 24종, 인테리어 105종을 스크롤하며 표시 및 디코딩 확인. 기존 회귀 테스트 267장 기준 통과. 실제 계정·서버, iPhone 실기기는 미검증.
- 이미지 검수와 게임 전체 화면 연결 검수는 별개. 기존 기능 및 서버 코드 변경 없음. 기존 프리뷰에서 재료, 주식, 프로젝트, 대회, 도구 등 전용 이미지가 모든 화면에 연결되지는 않았음. 실제 화면 전체 검수와 출시 전 검사는 계속 필요함. main 병합 및 배포 금지.
