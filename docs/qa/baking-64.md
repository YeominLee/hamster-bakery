# V6.4 손끝으로 빚는 빵 · 미리보기 검수

2026-12-28, 기준 fb9959a, 캐시 70 → 71. 운영 계정과 분리한 손님 플레이로 검수했다. 프로덕션 Firebase와 실기기, 장기 재방문은 미실행이다.

## 참고와 적용

- [Cooking Mama: Let's Cook!](https://play.google.com/store/apps/details?id=jp.co.ofcr.cm00)의 조리 동작에 맞는 입력을 참고했다. 반죽에 맞춰 밀대와 거품기를 쓰고 발효·냉장·데치기를 구별한다.
- [Good Pizza, Great Pizza](https://store.steampowered.com/app/770810/Good_Pizza_Great_Pizza__Cooking_Simulator_Game/)의 주문과 재료 선택을 참고했다. 대회 주문에 필요한 장식과 그릇에 올라갈 완성 모습을 함께 보여준다.
- [Overcooked! 2](https://support.team17.com/en/articles/319386-overcooked-2-all-you-can-eat-stuck-on-level-6-6)의 순서와 마감 시간 관리를 참고했다. 대회에서는 가열 전 순서를 보여주고 직전 동작을 마쳐야 다음 판정을 받는다.
- [King Arthur Baking의 바게트 성형 자료](https://www.kingarthurbaking.com/blog/2023/08/07/how-to-shape-baguettes)를 참고했다. 도구와 재료는 기존 게임 에셋을 재사용했다. 발효와 가열 시간은 게임에 맞춰 압축했다.

## 관찰과 재검사

- 기존 결승에서 0.35초 후 꺼내도 동메달 650점을 받았다. 가열 실패 감점과 연속 점수 함수를 적용했다. 이제 같은 실수로 메달을 받지 못한다. 연습에서는 비용, 보상, 최고 점수, 평판 변동이 없다.
- 320×568에서 하단 메뉴에 버튼이 가렸다. 단계별 높이를 고정하고 진행 중인 대회로 돌아오면 작업대에 맞춰 화면을 이동한다. 러시아어 화면에서 2/4 장식 도중 재접속해 남은 시간과 표시 위치를 확인했다.
- 키보드로 같은 재료를 여러 번 담을 때 초점이 바뀌고, 마지막 장식 후 첫 선택지로 돌아가던 현상을 고쳤다. 불 조절 연타와 같은 맛 재선택을 방지했다.
- 빈 작업대 터치와 직선 휘핑이 통과하던 판정을 고쳤다. 첫 수업의 짧은 가로 밀기와 접근성 대체 입력을 유지했다.
- 미리보기 주소의 WebKit 390×844에서 토리의 첫 주문을 마치고 90 G 정산, 다음 손님과 메뉴 이동을 확인했다.
- 320×568 Chromium에서 결승 케이크를 두 번 완성했다. 새 장식 3개와 마지막 완성 그림에 각각 0.18초 애니메이션이 한 번 재생됐다. 동작 줄이기 설정에서는 재생이 0회였다. 장식 위치가 심사 결과까지 유지됐다.
- 계량을 취소한 뒤 저장 상태를 복원하면 기존 55점 감점은 유지되고 감점 알림은 다시 나타나지 않는다. 장식과 감점 확인을 대회 회귀 테스트에 포함했다.
- 연습용 자동 터치의 점수는 사람의 만족도나 성공률을 예측하는 값이 아니다.

## 자동 검사

같은 실행 명령의 재시도는 마지막 결과로 세었다. 빌드 71 작업 중 해당 영역을 수정할 때마다 검사했고, 최종 장식 변경 후 비공개 링크에서 대회 테스트를 반복했다.

| 검증 | 실행한 Node 스크립트 | 결과 |
|---|---|---|
| 제빵·고객 | counter-test, gesture-test, patisserie-test, studio-test, tools/one-visit-test, tools/bench64-test | 6 통과 |
| 조작·모바일 | tools/baking-coach-test 기본 및 --webkit, tools/compact62-test, tools/oven-touch-test, tools/quality62-test, tools/thumb-reach-test | 6 통과 |
| 대회 | tools/contest-entry-test 기본 및 --webkit, tools/championship-test --all 및 --webkit | 4 통과 |
| 복구·환영·스토리 | v50-test 기본 및 --webkit, tools/cache-upgrade-test, tools/welcome-test, tools/breakfast-test, tools/keepsakes63-test | 6 통과 |

스크립트 확장자는 .cjs다. 새 대회 테스트는 BAKE_PREVIEW를 지정하지 않으면 로컬 파일에서 실행한다. Chromium은 터치 입력, WebKit은 탭과 마우스 궤적을 사용했다. 정상 굽기, 조기 종료, 상금 중복 방지, 시간 초과 등은 별도 상태 검증도 포함한다. 저장 복원에서 골드 727, 호감도 72, 거절 2회, 재고, 의상, 시간제 주문, 반죽과 캐시 유지가 확인됐다.

## 남은 확인

대회 검수 에이전트의 주관 평점은 8.3점에서 9.7점, 모바일 조작 검수는 8.2점에서 9.2점으로 올랐다. 마지막 재검수에서 새로 재현한 결함은 없었다. 검수 점수와 게임 내 대회 점수는 따로 집계했다.

실제 iPhone Safari와 Android에서 타이밍을 얼마나 예측할 수 있는지, 동일 대회 재도전을 즐기는지는 플레이어 확인이 필요하다. 미리보기에서만 시험했으며 main 병합과 정식 배포는 보류했다.
