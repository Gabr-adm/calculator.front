// Escreve o texto no elemento, se ele existir na página
function mostrarResultado(id, texto) {
    const elemento = document.getElementById(id);
    if (elemento) {
        elemento.textContent = texto;
    }
}

 function cadastrar(){

        const nome = document.getElementById("nome").value;
        const idade = document.getElementById("idade").value;

        console.log("Nome:", nome);
        console.log("Idade:", idade);

        const pessoa = {
            nome: nome,
            idade: Number(idade)
        };

        fetch("http://localhost:8080/usuario/cadastro", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(pessoa)
        })
        .then(response => {
        if(!response.ok){
            throw new Error("Erro ao cadastrar o usuário")
        }
        return response.text();
    })
        .then(data => {
            mostrarResultado("resultado", data);
            console.log(data);
        })
        .catch(error => {
            console.error("Erro:", error);
        });

      
    }

       function somar() {

    const a = document.getElementById("precoProduto").value;
    const b = document.getElementById("descontoProduto").value;

    fetch(`http://localhost:8080/calculator/sum?a=${a}&b=${b}`, {
        method: "POST"
    })
    .then(response => response.json())
    .then(data => {
        mostrarResultado("resultadoSoma", "Resultado: " + data);
    })
    .catch(error => {
        console.error("Erro:", error);
    });
}

function aplicarDesconto(){

    const precoProduto = document.getElementById("precoProduto").value
    const descontoProduto = document.getElementById("descontoProduto").value
    const resultado = document.getElementById("resultadoProduto")

    console.log("Preço: ", precoProduto)
    console.log("Desconto: ", descontoProduto)

    // O back-end precisa do preço para calcular o desconto
    const produto = {
        preco : Number (precoProduto),
        desconto : Number (descontoProduto)
    }

    fetch("http://localhost:8080/api/produto/desconto", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(produto)
    })
    .then(async response => {
        if (!response.ok) {
            // O back-end devolve {"erro": "mensagem"} quando os dados são inválidos
            const corpo = await response.json().catch(() => ({}))
            throw new Error(corpo.erro || "Erro ao aplicar o desconto")
        }
        return response.json()
    })
    .then(precoFinal => {
        resultado.classList.remove("erro")
        resultado.textContent = "Preço com desconto: R$ " + precoFinal.toFixed(2)
    })
    .catch(error => {
        console.error("Erro:", error)
        resultado.classList.add("erro")
        resultado.textContent = error.message
    })
}


function cadastrarProduto() {

        const nomeProduto = document.getElementById("nomeProduto").value
        const precoProduto = document.getElementById("precoProduto").value
        const descontoProduto = document.getElementById("descontoProduto").value

        console.log("Nome: ", nomeProduto)
        console.log("Preço: ", precoProduto)
        console.log("Desconto: ", descontoProduto)

        const produto = {
            nome : nomeProduto,
            preco : Number (precoProduto),
            desconto : Number (descontoProduto)
        }

         fetch("http://localhost:8080/api/produto/save", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produto)
        })

        
    }