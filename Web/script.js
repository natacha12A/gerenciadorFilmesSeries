const API = "http://localhost:3000/produtos";

// ===============================
// CREATE e UPDATE
// ===============================
async function salvarFilme() {
    const id = document.getElementById("filmeId").value;
    const titulo = document.getElementById("titulo").value;
    const ano_lancamento = document.getElementById("ano").value;
    const categoria = document.getElementById("categoria").value;
    const sinopse = document.getElementById("sinopse").value;

    if (!titulo || !ano_lancamento || !categoria || !sinopse) {
        alert("⚠️ Preencha todos os campos obrigatórios!");
        return;
    }

    const filme = { 
        titulo, 
        ano_lancamento: parseInt(ano_lancamento), 
        categoria, 
        sinopse 
    };

    try {
        let resposta;
        if (id) {
            resposta = await fetch(`${API}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(filme)
            });
        } else {
            resposta = await fetch(API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(filme)
            });
        }

        if (resposta.ok) {
            alert("Sucesso! Registro salvo 🎬");
            window.location.href = "filmes.html";
        }
    } catch (erro) {
        console.error("Erro:", erro);
        alert("❌ O servidor está offline?");
    }
}

// ===============================
// READ (Listagem)
// ===============================
async function listarFilmes() {
    const lista = document.getElementById("listaFilmes");
    const contador = document.getElementById("productCount");
    const emptyMsg = document.getElementById("emptyMessage");
    
    if (!lista) return;

    try {
        const resposta = await fetch(API);
        const filmes = await resposta.json();

        if (contador) contador.innerText = `${filmes.length} títulos no acervo`;

        lista.innerHTML = "";

        if (filmes.length === 0) {
            if (emptyMsg) emptyMsg.style.display = "block";
            return;
        } else {
            if (emptyMsg) emptyMsg.style.display = "none";
        }

        filmes.forEach(filme => {
            lista.innerHTML += `
                <div class="product-card">
                    <div class="product-header">
                        <h3 class="product-name">${filme.titulo}</h3>
                    </div>
                    
                    <div class="product-body">
                        <div class="product-meta">
                            <span class="product-category">${filme.categoria}</span>
                            <span class="product-year">${filme.ano_lancamento}</span>
                        </div>
                        <p class="product-description">${filme.sinopse}</p>
                    </div>

                    <div class="product-footer">
                        <button class="btn-edit" onclick="editarFilme('${filme.id}')">Editar</button>
                        <button class="btn-delete" onclick="deletarFilme('${filme.id}')">Excluir</button>
                    </div>
                </div>
            `;
        });
    } catch (erro) {
        console.error("Erro ao listar:", erro);
    }
}

// ===============================
// DELETE
// ===============================
async function deletarFilme(id) {
    if (!confirm("Deseja realmente remover este título?")) return;

    try {
        const resposta = await fetch(`${API}/${id}`, { method: "DELETE" });
        if (resposta.ok) listarFilmes();
    } catch (erro) {
        alert("Erro ao excluir.");
    }
}

// ===============================
// EDITAR (Prepara os dados)
// ===============================
async function editarFilme(id) {
    try {
        const resposta = await fetch(`${API}/${id}`);
        const filme = await resposta.json();
        localStorage.setItem("filmeEditar", JSON.stringify(filme));
        window.location.href = "cadastro.html";
    } catch (erro) {
        alert("Erro ao buscar dados.");
    }
}

// ===============================
// INICIALIZAÇÃO
// ===============================
window.addEventListener('DOMContentLoaded', () => {
    const formFilmeId = document.getElementById("filmeId");
    
    if (formFilmeId) {
        const filmeParaEditar = JSON.parse(localStorage.getItem("filmeEditar"));
        if (filmeParaEditar) {
            formFilmeId.value = filmeParaEditar.id;
            document.getElementById("titulo").value = filmeParaEditar.titulo;
            document.getElementById("ano").value = filmeParaEditar.ano_lancamento;
            document.getElementById("categoria").value = filmeParaEditar.categoria;
            document.getElementById("sinopse").value = filmeParaEditar.sinopse;
            localStorage.removeItem("filmeEditar");
        }
    }

    if (document.getElementById("listaFilmes")) {
        listarFilmes();
    }
});