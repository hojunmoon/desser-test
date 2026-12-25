import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'mongle-test',
  permissions: [],
  // 토스 내비게이션 바의 뒤로 가기만 써요. 앱 안에 따로 뒤로 가기 버튼을 만들지 않아요(출시 가이드).
  navigationBar: { withBackButton: true, withHomeButton: false },
  webBundleDir: 'dist',
});
