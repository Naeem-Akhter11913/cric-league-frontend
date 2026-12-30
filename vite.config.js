// // import { defineConfig } from 'vite'
// // import react from '@vitejs/plugin-react'
// // import tailwindcss from '@tailwindcss/vite'

// // export default defineConfig({
// //   plugins: [
// //     react(),
// //     tailwindcss(),
// //   ],
// // })

// import path from "path"
// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// export default defineConfig({
//   plugins: [
//     react(),
//     tailwindcss(),
//   ],
//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//   },
// })


import path from "path"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// Forward to the backend on this PC. The Origin header is removed because the request now
// comes from the dev server, so the backend's CORS list does not need your phone's IP.
const backend = {
  target: 'http://localhost:5000',
  configure: (proxy) => {
    proxy.on('proxyReq', (req) => req.removeHeader('origin'))
    proxy.on('proxyReqWs', (req) => req.removeHeader('origin'))
  },
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    basicSsl(), // phones only allow the camera over HTTPS
  ],
  server: {
    host: true, // reachable from other devices on the same Wi-Fi
    proxy: {
      '/api': backend,
      '/socket.io': { ...backend, ws: true },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
