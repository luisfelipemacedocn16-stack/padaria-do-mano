var produtos = [];
var lista = document.getElementById('listaProdutos');
var listaAdmin = document.getElementById('listaAdmin');
var busca = document.getElementById('busca');
var form = document.getElementById('produtoForm');
var mensagem = document.getElementById('mensagem');

// AJAX carrega os produtos iniciais; LocalStorage guarda as alteracoes.
async function carregarProdutos() {
    try {
        var salvos = localStorage.getItem('padariaProdutos');
        if (salvos !== null) {
            produtos = JSON.parse(salvos);
        } else {
            var resposta = await fetch('produtos.json');
            if (!resposta.ok) throw new Error('Erro ao carregar produtos.');
            produtos = await resposta.json();
            salvarProdutos();
        }
        mostrarProdutos();
    } catch (erro) {
        (mensagem || lista).textContent = 'Abra o site pelo GitHub Pages. ' + erro.message;
    }
}
function salvarProdutos() {
    localStorage.setItem('padariaProdutos', JSON.stringify(produtos));
}
function mostrarProdutos() {
    var destino = lista || listaAdmin;
    destino.innerHTML = '';
    for (var produto of produtos) {
        if (busca && !produto.nome.toLowerCase().includes(busca.value.toLowerCase())) continue;
        var item = document.createElement('li');
        item.textContent = produto.nome + ' - R$ ' + Number(produto.preco).toFixed(2).replace('.', ',') + '/' + produto.unidade;
        if (listaAdmin) {
            var editar = document.createElement('button');
            editar.textContent = 'Editar';
            editar.onclick = function (p) { return function () { editarProduto(p); }; }(produto);
            var excluir = document.createElement('button');
            excluir.textContent = 'Excluir';
            excluir.onclick = function (p) { return function () { excluirProduto(p.id); }; }(produto);
            item.append(' ', editar, ' ', excluir);
        }
        destino.appendChild(item);
    }
    if (!destino.children.length) destino.textContent = 'Nenhum produto encontrado.';
}
function editarProduto(produto) {
    document.getElementById('produtoId').value = produto.id;
    document.getElementById('nomeProduto').value = produto.nome;
    document.getElementById('precoProduto').value = produto.preco;
    document.getElementById('unidadeProduto').value = produto.unidade;
    mensagem.textContent = 'Editando: ' + produto.nome;
}
function limparFormulario() {
    form.reset();
    document.getElementById('produtoId').value = '';
}
function enviar(dados) {
    try {
        var id = Number(dados.get('id'));
        var acao = dados.get('acao');
        if (acao === 'excluir') {
            produtos = produtos.filter(function(p) { return p.id !== id; });
        } else {
            var nome = dados.get('nome').trim();
            var preco = Number(dados.get('preco'));
            if (!nome || !Number.isFinite(preco) || preco <= 0) throw new Error('Informe nome e preco validos.');
            var produto = {id: id || Date.now(), nome: nome, preco: preco, unidade: dados.get('unidade')};
            if (acao === 'editar') {
                var posicao = produtos.findIndex(function(p) { return p.id === id; });
                if (posicao === -1) throw new Error('Produto nao encontrado.');
                produtos[posicao] = produto;
            } else {
                produtos.push(produto);
            }
        }
        salvarProdutos();
        limparFormulario();
        mostrarProdutos();
        mensagem.textContent = 'Operacao realizada com sucesso!';
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}
function excluirProduto(id) {
    if (!confirm('Deseja excluir este produto?')) return;
    var dados = new FormData();
    dados.append('acao', 'excluir');
    dados.append('id', id);
    enviar(dados);
}
if (form) {
    form.addEventListener('submit', function (evento) {
        evento.preventDefault();
        var dados = new FormData(form);
        dados.append('acao', dados.get('id') ? 'editar' : 'cadastrar');
        enviar(dados);
    });
    document.getElementById('cancelar').onclick = function () {
        limparFormulario();
        mensagem.textContent = '';
    };
}
if (busca) busca.addEventListener('input', mostrarProdutos);
carregarProdutos();
