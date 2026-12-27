# 햄찌의 작은 빵집 · 선택형 광고

## 등록 예정인 광고 단위

2026-12-27 계정 검토 화면에 표시된 네트워크 코드 `23418619154`를 게임 설정에 반영했다. 아래 단위는 게임에서 요청할 경로의 설계이며 Ad Manager에서의 생성은 아직 확인되지 않았다. `enabled`와 `privacyReady`는 꺼져 있다. 계정 검토가 끝나도 자동으로 켜지지 않는다.

게임은 로그인한 계정의 앨범 메뉴에서 선택형 제빵 보너스를 제공한다. 손님 맞이, 빵 만들기, 기본 출석에는 광고가 필요 없다. 각각 하루 한 번 받을 수 있고 광고 요청 전에 보상과 취소 선택지를 보여 준다.

| Ad Manager 최상위 단위 코드 | 이름 | 완료 1회에 게임이 주는 보상 |
| --- | --- | --- |
| `hb_checkin` | Hamster Bakery – Check-in | 오늘 받은 출석 기본 골드만 한 번 더 지급. 깜짝 선물과 출석 도장은 제외 |
| `hb_energy` | Hamster Bakery – Energy | 체력을 100까지 회복. 가득 차 있으면 요청하지 않음 |
| `hb_gift` | Hamster Bakery – Gift | 특별 선물 100 G |

세 단위의 완료 기준은 각각 1회다. 게임에서만 사용하는 양도 불가 보상이다. 기존 투자 손실 보전용 `RECOVERY_ADS`는 별도 설정이며 비활성 상태를 유지한다.

## 운영 전 점검

1. [Google Ad Manager](https://admanager.google.com/)에서 연결된 게시자와 네트워크를 확인한다. [가입 안내](https://support.google.com/admanager/answer/7084151?hl=ko)를 참고한다. 네트워크 시간대와 통화는 계정 소유자가 확인한다.
2. 인벤토리의 광고 단위에서 위 코드가 이미 있는지 확인한다. 같은 코드의 다른 광고 단위를 재사용하지 않는다. 게임 전용 최상위 웹 광고 단위를 설정하고 각 경로를 생성된 태그와 대조한다. 형식은 `/네트워크코드/hb_checkin` 등이다. 보상형 웹을 지원하는 광고 수요 및 타기팅도 확인한다. [Google의 웹 보상형 광고 설정](https://support.google.com/admanager/answer/9116812?hl=ko)
3. 사이트 승인, 광고 게재 가능 상태, 연령 및 대상 지역에 맞는 개인정보 처리, 동의 플랫폼과 거부 동작을 확인한다. 게임의 광고 시청 선택은 개인정보 동의를 대신하지 않는다. [Google 동의 요건](https://support.google.com/admanager/answer/13554116?hl=ko) · [보상 정책](https://support.google.com/admanager/answer/7496282?hl=ko)
4. `cozy/rewarded.js`의 `BAKERY_ADS.network`가 [네트워크 설정의 숫자 코드](https://support.google.com/admanager/answer/7674889?hl=ko)와 일치하는지 확인한다. `ca-pub-` ID, API 키나 토큰을 사용하지 않는다. `privacyReady`는 해당 환경에서 동의 처리를 검증한 뒤에만 켠다. `enabled`는 광고 게재 준비가 끝난 뒤 승인된 출시에서만 켠다. 이 값들은 수동 운영 스위치다. 기기 저장값이나 주소 매개변수로 광고를 활성화할 수 없다.
5. 배포 전 스크립트 버전과 서비스 워커 셸, 변경 기록을 함께 갱신한다. 테스트는 실제 광고를 클릭하거나 시청하지 않고 `node tools/rewarded-test.cjs` 및 `node tools/rewarded-test.cjs --webkit`으로 진행한다. 격리된 브라우저가 게임과 광고 라이브러리 요청을 모두 로컬에서 처리한다. 출시 후에는 Ad Manager 광고 진단으로 정상 요청과 광고 공급을 구분한다. 중지하려면 `enabled`를 끄고 캐시 버전을 갱신하거나 Ad Manager에서 해당 인벤토리의 공급을 중단한다.

## 지급과 한계

[Google Publisher Tag 이벤트](https://developers.google.com/publisher-tag/samples/display-rewarded-ad)에 따라 현재 슬롯을 표시한 후 일치하는 `rewardedSlotGranted`를 받았을 때만 지급한다. 닫기, 로딩 취소, 다른 슬롯의 이벤트, 광고 미공급, 소유 계정 전환으로는 지급하지 않는다. 기본 저장값과 계정별 로컬 기록을 함께 확인한다. 여러 기기를 동시에 쓰는 경우 서버가 원자적으로 중복을 막는 구조는 아니다. 실제 매출에 영향을 주는 보상으로 확장할 때는 서버 검증과 계정별 지급 원장을 먼저 검토한다.
