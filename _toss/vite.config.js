import { defineConfig } from 'vite';
import aitDevtools from '@apps-in-toss/devtools/unplugin';

// base는 꼭 '/'로 둬요. './'로 두면 경로가 붙은 주소로 들어왔을 때 앱 파일을 못 찾아 빈 화면이 돼요.
// devtools는 npm run dev에서만 토스 기능을 흉내 내요. 출시용 빌드에는 들어가지 않아요.
export default defineConfig({ base: '/', build: { outDir: 'dist' }, plugins: [aitDevtools.vite({ panel: false })] });
