// Comportamento da área de trabalho: janelas, barra de tarefas, menu Iniciar e relógio.
// A lógica de cadastro continua em index.js.

const desktop = document.getElementById("desktop");
const tarefas = document.getElementById("tarefas");
const menuIniciar = document.getElementById("menu-iniciar");
const botaoIniciar = document.getElementById("botao-iniciar");
const telaDesligada = document.getElementById("tela-desligada");

let proximoZ = 10;

/* ===================== Janelas ===================== */

function janelasAbertas() {
    return [...document.querySelectorAll(".janela:not([hidden])")];
}

function botaoDaTarefa(janela) {
    return tarefas.querySelector(`[data-janela="${janela.id}"]`);
}

function abrirJanela(janela) {
    if (janela.hidden) {
        janela.hidden = false;
        if (!janela.dataset.posicionada) centralizar(janela);
        criarBotaoTarefa(janela);
    }
    janela.classList.remove("minimizada");
    focarJanela(janela);
}

function centralizar(janela) {
    const largura = janela.offsetWidth;
    const altura = janela.offsetHeight;
    janela.style.left = Math.max(0, (desktop.clientWidth - largura) / 2) + "px";
    janela.style.top = Math.max(0, (desktop.clientHeight - altura) / 3) + "px";
    janela.dataset.posicionada = "sim";
}

function focarJanela(janela) {
    document.querySelectorAll(".janela").forEach(j => j.classList.remove("ativa"));
    tarefas.querySelectorAll(".tarefa").forEach(b => b.classList.remove("ativa"));

    if (!janela) return;
    janela.classList.add("ativa");
    janela.style.zIndex = ++proximoZ;
    botaoDaTarefa(janela)?.classList.add("ativa");
}

// Depois de minimizar/fechar, o foco vai para a janela visível mais ao topo
function focarProxima() {
    const visiveis = janelasAbertas()
        .filter(j => !j.classList.contains("minimizada"))
        .sort((a, b) => b.style.zIndex - a.style.zIndex);
    focarJanela(visiveis[0]);
}

function minimizarJanela(janela) {
    janela.classList.add("minimizada");
    focarProxima();
}

function maximizarJanela(janela) {
    const maximizada = janela.classList.toggle("maximizada");
    const botao = janela.querySelector('[data-acao="maximizar"]');
    botao.innerHTML = maximizada ? "&#10697;" : "&#9633;";
    botao.setAttribute("aria-label", maximizada ? "Restaurar" : "Maximizar");
    focarJanela(janela);
}

function fecharJanela(janela) {
    janela.hidden = true;
    janela.classList.remove("minimizada", "ativa");
    botaoDaTarefa(janela)?.remove();
    focarProxima();
}

// Botões _ □ X de cada janela
document.querySelectorAll(".janela").forEach(janela => {
    janela.addEventListener("pointerdown", () => focarJanela(janela));

    janela.querySelectorAll("[data-acao]").forEach(botao => {
        botao.addEventListener("click", evento => {
            evento.stopPropagation();
            const acoes = { minimizar: minimizarJanela, maximizar: maximizarJanela, fechar: fecharJanela };
            acoes[botao.dataset.acao](janela);
        });
    });

    const barra = janela.querySelector(".barra-titulo");
    barra.addEventListener("dblclick", evento => {
        if (!evento.target.closest(".controles")) maximizarJanela(janela);
    });
    permitirArrastar(janela, barra);
});

// Arrastar a janela pela barra de título
function permitirArrastar(janela, barra) {
    barra.addEventListener("pointerdown", evento => {
        if (evento.button !== 0 || evento.target.closest(".controles")) return;
        if (janela.classList.contains("maximizada")) return;

        const inicioX = evento.clientX - janela.offsetLeft;
        const inicioY = evento.clientY - janela.offsetTop;
        barra.setPointerCapture(evento.pointerId);

        function mover(e) {
            // Mantém pelo menos um pedaço da barra de título visível
            const maxX = desktop.clientWidth - 60;
            const maxY = desktop.clientHeight - 30;
            const x = Math.min(Math.max(e.clientX - inicioX, 60 - janela.offsetWidth), maxX);
            const y = Math.min(Math.max(e.clientY - inicioY, 0), maxY);
            janela.style.left = x + "px";
            janela.style.top = y + "px";
        }

        function soltar() {
            barra.removeEventListener("pointermove", mover);
            barra.removeEventListener("pointerup", soltar);
            barra.removeEventListener("pointercancel", soltar);
        }

        barra.addEventListener("pointermove", mover);
        barra.addEventListener("pointerup", soltar);
        barra.addEventListener("pointercancel", soltar);
    });
}

/* ===================== Barra de tarefas ===================== */

function criarBotaoTarefa(janela) {
    if (botaoDaTarefa(janela)) return;

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "tarefa";
    botao.dataset.janela = janela.id;
    botao.title = janela.dataset.titulo;

    const icone = document.createElement("img");
    icone.src = janela.dataset.icone;
    icone.alt = "";
    const nome = document.createElement("span");
    nome.textContent = janela.dataset.titulo;
    botao.append(icone, nome);

    // Clique: se a janela já está na frente, minimiza; senão, traz para frente
    botao.addEventListener("click", () => {
        const naFrente = janela.classList.contains("ativa") && !janela.classList.contains("minimizada");
        if (naFrente) {
            minimizarJanela(janela);
        } else {
            abrirJanela(janela);
        }
    });

    tarefas.append(botao);
}

/* ===================== Ícones da área de trabalho ===================== */

document.querySelectorAll(".icone-desktop").forEach(icone => {
    icone.addEventListener("click", evento => {
        evento.stopPropagation();
        selecionarIcone(icone);
    });
    icone.addEventListener("dblclick", () => abrirPeloAtalho(icone));
    icone.addEventListener("keydown", evento => {
        if (evento.key === "Enter") abrirPeloAtalho(icone);
    });
});

function selecionarIcone(icone) {
    document.querySelectorAll(".icone-desktop").forEach(i => i.classList.toggle("selecionado", i === icone));
}

// Clicar no fundo da área de trabalho tira a seleção dos ícones
desktop.addEventListener("click", evento => {
    if (evento.target === desktop) selecionarIcone(null);
});

// Abre a janela indicada em data-abre (e a aba em data-aba, se houver)
function abrirPeloAtalho(elemento) {
    const janela = document.getElementById(elemento.dataset.abre);
    if (!janela) return;
    abrirJanela(janela);
    if (elemento.dataset.aba) selecionarAba(document.getElementById(elemento.dataset.aba));
}

/* ===================== Abas ===================== */

function selecionarAba(aba) {
    const lista = aba.closest("[role=tablist]");
    lista.querySelectorAll("[role=tab]").forEach(outra => {
        const ativa = outra === aba;
        outra.setAttribute("aria-selected", ativa);
        outra.tabIndex = ativa ? 0 : -1;
        document.getElementById(outra.getAttribute("aria-controls")).hidden = !ativa;
    });
}

document.querySelectorAll("[role=tablist]").forEach(lista => {
    const abas = [...lista.querySelectorAll("[role=tab]")];
    abas.forEach((aba, i) => {
        aba.addEventListener("click", () => selecionarAba(aba));
        aba.addEventListener("keydown", evento => {
            const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
            if (!passo) return;
            const proxima = abas[(i + passo + abas.length) % abas.length];
            selecionarAba(proxima);
            proxima.focus();
        });
    });
});

/* ===================== Menu Iniciar ===================== */

function alternarMenu(abrir = menuIniciar.hidden) {
    menuIniciar.hidden = !abrir;
    botaoIniciar.classList.toggle("pressionado", abrir);
    botaoIniciar.setAttribute("aria-expanded", abrir);
}

botaoIniciar.addEventListener("click", evento => {
    evento.stopPropagation();
    alternarMenu();
});

// Fecha o menu ao clicar fora dele ou apertar Esc
document.addEventListener("click", evento => {
    if (!menuIniciar.hidden && !menuIniciar.contains(evento.target)) alternarMenu(false);
});
document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && !menuIniciar.hidden) {
        alternarMenu(false);
        botaoIniciar.focus();
    }
});

const comandos = {
    "mostrar-desktop": () => janelasAbertas().forEach(minimizarJanela),
    "logoff": () => janelasAbertas().forEach(fecharJanela),
    "desligar": desligar,
};

menuIniciar.querySelectorAll(".menu-item, .botao-rodape").forEach(item => {
    item.addEventListener("click", () => {
        alternarMenu(false);
        if (item.dataset.abre) abrirPeloAtalho(item);
        if (item.dataset.comando) comandos[item.dataset.comando]();
    });
});

/* ===================== Desligar ===================== */

function desligar() {
    janelasAbertas().forEach(fecharJanela);
    telaDesligada.classList.remove("pronta");
    telaDesligada.hidden = false;
    // Mostra "Desligando..." por um instante antes da mensagem final
    setTimeout(() => telaDesligada.classList.add("pronta"), 1800);
}

telaDesligada.addEventListener("click", () => {
    if (telaDesligada.classList.contains("pronta")) telaDesligada.hidden = true;
});

/* ===================== Relógio ===================== */

const relogio = document.getElementById("relogio");

function atualizarRelogio() {
    const agora = new Date();
    relogio.textContent = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    relogio.dateTime = agora.toISOString();
    relogio.title = agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

atualizarRelogio();
setInterval(atualizarRelogio, 1000);
