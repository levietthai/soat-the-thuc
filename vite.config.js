import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` tạo ra MỘT file dist/index.html chứa mọi thứ.
// Gửi file đó cho đồng nghiệp: bấm đúp là mở, không cần mạng, không cần cài gì.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  test: { environment: 'jsdom' },
});
