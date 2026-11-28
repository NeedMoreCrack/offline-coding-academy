import { defineConfig } from 'vite'
import { createReadStream, statSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const wasmFiles = new Set([
    'memfs',
    'clang22',
    'clang22-noeh',
    'lld22',
    'lld22-noeh'
])

const binaryFiles = new Set([
    ...wasmFiles,
    'sysroot22.tar'
])

export default defineConfig({
    publicDir: false,

    server: {
        host: '127.0.0.1',
        port: 5174,
        strictPort: true
    },

    plugins: [
        {
            name: 'clang-binary-assets',

            configureServer(server) {
                server.middlewares.use((req, res, next) => {
                    const pathname = new URL(
                        req.url || '/',
                        'http://localhost'
                    ).pathname

                    const filename = pathname.split('/').pop()

                    if (!binaryFiles.has(filename)) {
                        return next()
                    }

                    const filePath = resolve(
                        server.config.root,
                        filename
                    )

                    if (!existsSync(filePath)) {
                        res.statusCode = 404
                        res.end(`Missing resource: ${filename}`)
                        return
                    }

                    res.setHeader(
                        'Content-Type',
                        wasmFiles.has(filename)
                            ? 'application/wasm'
                            : 'application/octet-stream'
                    )

                    res.setHeader(
                        'Content-Length',
                        statSync(filePath).size
                    )

                    res.setHeader('Cache-Control', 'no-cache')

                    createReadStream(filePath).pipe(res)
                })
            }
        }
    ]
})