// 토스 배너 광고 (출시 순서 ⑤). 아직 꺼져 있어요.
// 켜는 법: 자연 유입 방문자 500명이 모이고 콘솔에서 배너 광고 그룹을 만든 뒤, 받은 ID를 BANNER_ID에 넣고 다시 빌드해요.
// 개발 중 시험은 공식 시험용 ID 'ait-ad-test-banner-id'로만 해요(진짜 ID로 시험하면 정책 위반이 될 수 있어요).
// 지키는 것: 한 화면에 배너 하나, 버튼 바로 옆이 아닌 결과 설명 글 사이, 실패하면 다시 요청하지 않고 칸을 접어서 화면은 그대로 쓰게.
import { Ads } from '@apps-in-toss/web-framework';

export const BANNER_ID = '';

let ready = null;
function init() {
  if (!ready) {
    ready = new Promise((ok, no) => {
      try {
        if (!BANNER_ID || !Ads.initializeBanner.isSupported()) { no(new Error('off')); return; }
        Ads.initializeBanner({ callbacks: { onInitialized: ok, onInitializationFailed: no } });
      } catch (e) { no(e); }
    });
    ready.catch(() => {});
  }
  return ready;
}

let cur = null;
export function clearBanner() {
  if (cur) { try { cur.destroy(); } catch (e) { /* 이미 사라짐 */ } cur = null; }
}

// el: 비어 있는 칸(가로 100%, 높이는 광고에 맞춰 자동). 광고를 못 받으면 칸을 숨겨요.
export function showBanner(el) {
  clearBanner();
  if (!el || !BANNER_ID) return;
  const fold = () => { el.classList.remove('on'); el.hidden = true; };
  init().then(() => {
    if (!el.isConnected || !Ads.attachBanner.isSupported()) return;
    cur = Ads.attachBanner(BANNER_ID, el, {
      theme: 'light',
      variant: 'card',
      callbacks: {
        onAdRendered: () => { el.classList.add('on'); },
        onAdFailedToRender: fold,
        onNoFill: fold,
      },
    });
  }, fold);
}
