// Servidor de desenvolvimento: entrega os arquivos da pasta como estão.
// O backend continua em http://localhost:8080.
const porta = Number(process.env.PORT) || 3000;
const pasta = import.meta.dir;

Bun.serve({
    port: porta,
    async fetch(req) {
        let caminho = decodeURIComponent(new URL(req.url).pathname);
        if (caminho === "/") caminho = "/index.html";

        // Impede acesso a arquivos fora da pasta do projeto
        if (caminho.includes("..")) {
            return new Response("Proibido", { status: 403 });
        }

        const arquivo = Bun.file(pasta + caminho);
        if (await arquivo.exists()) {
            return new Response(arquivo);
        }
        return new Response("Não encontrado", { status: 404 });
    },
});

console.log(`Front rodando em http://localhost:${porta}`);
