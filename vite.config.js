import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/my-plant-tracker/', // 部署到 GitHub Pages 必備設定
})