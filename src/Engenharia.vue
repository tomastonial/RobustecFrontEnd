<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>ÁREA DA ENGENHARIA – PRODUTOS</v-app-bar-title>
      <v-btn variant="outlined" class="mr-2 text-white" color="white" @click="router.push('/caracteristicas-produtos')">
        <v-icon class="mr-2 mt-1">mdi-cog-outline</v-icon>
        Características
      </v-btn>
      <v-btn @click="logout" class="ml-auto white--text" color="error" variant="outlined">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-dialog v-model="dialogPreview" max-width="900">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-image-multiple</v-icon>
          Imagens do produto
          <v-spacer />
          <v-btn icon variant="text" @click="dialogPreview = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-carousel v-if="previewLista.length" v-model="previewIndex" hide-delimiters>
            <v-carousel-item v-for="(url, i) in previewLista" :key="i">
              <v-img :src="url" aspect-ratio="16/10" cover />
            </v-carousel-item>
          </v-carousel>
          <v-alert v-else type="info" variant="tonal" text="Sem imagens para este produto." />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- LISTA PRODUTOS -->
    <v-card class="ma-4">
      <v-card-title class="d-flex align-center">
        <span>Lista de Produtos</span>
        <v-spacer></v-spacer>

        <v-btn color="primary" class="mr-2" @click="abrirDialogCriar">
          <v-icon class="mr-2 mt-1">mdi-plus-box</v-icon>
          Novo Produto
        </v-btn>

        <v-btn @click="listarProdutos" :loading="carregandoProdutos">
          <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
          REFRESH
        </v-btn>
      </v-card-title>

      <v-card-text>
        <v-text-field v-model="busca" label="Buscar por código, base, acionamento ou bucha"
          prepend-inner-icon="mdi-magnify" class="mb-4" clearable />

        <v-row v-if="produtosFiltrados.length" dense>
          <v-col v-for="p in produtosFiltrados" :key="p.id || p.codigo" cols="12" sm="6" md="4">
            <v-card class="product-card h-100">
              <v-img :src="p._imgError ? placeholderImg : principalImagem(p)" aspect-ratio="1" cover
                @click="p.imagens?.length ? abrirPreview(p) : null" style="cursor:pointer" @error="p._imgError = true">
                <template #placeholder>
                  <div style="height:100%; display:flex; align-items:center; justify-content:center">
                    <span>Sem imagens</span>
                  </div>
                </template>
              </v-img>

              <div v-if="p.imagens?.length > 1" class="d-flex gap-1 px-3 pt-2 pb-1">
                <v-avatar v-for="img in p.imagens.slice(0, 4)" :key="img.id" size="40" rounded="lg" class="mr-1"
                  style="cursor:pointer" @click="abrirPreview(p, img)">
                  <v-img :src="resolverImagem(img.urlImagem)" cover />
                </v-avatar>
                <v-chip v-if="p.imagens.length > 4" size="x-small" variant="tonal">
                  +{{ p.imagens.length - 4 }}
                </v-chip>
              </div>

              <v-card-item>
                <div class="d-flex align-center justify-space-between">
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ p.codigo || 'Sem código' }}
                  </div>
                  <div class="d-flex align-center gap-1">
                    <v-chip size="x-small" variant="tonal">
                      {{ labelOf(bases, p.id_base) }}
                    </v-chip>
                    <v-chip size="x-small" variant="tonal">
                      {{ labelOf(tiposAcionamento, p.id_tipo_acionamento) }}
                    </v-chip>
                    <v-chip size="x-small" variant="tonal">
                      {{ labelOf(tiposBucha, p.id_tipo_bucha) }}
                    </v-chip>
                  </div>
                </div>
                <div class="text-caption mt-1">
                  Cap. Estática: {{ p.capacidade_estatica ?? '—' }}<br />
                  Cap. Trabalho: {{ p.capacidade_trabalho ?? '—' }}<br />
                  Redução: {{ p.reducao ?? '—' }} | Curso: {{ p.curso_mm ?? '—' }} mm
                </div>
                <div class="text-caption mt-1">
                  Categoria: {{ nomeCategoria(p.id_categoria) }}
                </div>
              </v-card-item>

              <v-card-actions class="pt-0">
                <v-btn density="comfortable" variant="tonal" @click="abrirDialogEditar(p)">
                  <v-icon class="mr-1">mdi-pencil</v-icon>
                  Editar
                </v-btn>

                <v-spacer />

                <v-btn density="comfortable" variant="text" :disabled="deletandoId === (p.id || p.codigo)"
                  :loading="deletandoId === (p.id || p.codigo)" @click="excluirProduto(p.id || p.codigo)">
                  <v-icon color="red">mdi-delete</v-icon>
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>

        <v-alert v-else type="info" variant="tonal" title="Nada por aqui" text="Nenhum produto encontrado." />
      </v-card-text>
    </v-card>

    <!-- DIALOG CRIAR -->
    <v-dialog v-model="dialogCriar" persistent max-width="720">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-plus-box</v-icon>
          Novo Produto
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogCriar" :disabled="criando">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formCriarRef" v-model="formCriarValido">
            <div class="d-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
              <v-select v-model="formCriar.id_categoria" :items="categorias" item-title="nome" item-value="id"
                label="Categoria" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-tag-multiple" />
              <v-text-field v-model="formCriar.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formCriar.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formCriar.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formCriar.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-select v-model="formCriar.id_tipo_acionamento" :items="tiposAcionamento" item-title="nome"
                item-value="id" label="Tipo de Acionamento" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formCriar.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formCriar.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-select v-model="formCriar.id_tipo_bucha" :items="tiposBucha" item-title="nome" item-value="id"
                label="Tipo de Bucha" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="formCriar.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-shape"
                clearable />
              <v-select v-model="formCriar.id_base" :items="bases" item-title="nome" item-value="id" label="Base"
                :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-archive" />
              <v-file-input v-model="arquivosCriar" label="Imagens do produto" accept="image/*" multiple
                prepend-inner-icon="mdi-image" show-size />
            </div>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogCriar" :disabled="criando">
            Cancelar
          </v-btn>
          <v-btn color="primary" @click="salvarCriacao" :loading="criando" :disabled="!formCriarValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Criar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DIALOG EDITAR -->
    <v-dialog v-model="dialogEditar" persistent max-width="720">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-pencil-box</v-icon>
          Editar Produto
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogEditar" :disabled="salvando">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formEditarRef" v-model="formEditarValido">
            <div class="d-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
              <v-select v-model="form.id_categoria" :items="categorias" item-title="nome" item-value="id"
                label="Categoria" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-tag-multiple" />

              <v-text-field v-model="form.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="form.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="form.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="form.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-select v-model="form.id_tipo_acionamento" :items="tiposAcionamento" item-title="nome" item-value="id"
                label="Tipo de Acionamento" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="form.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="form.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-select v-model="form.id_tipo_bucha" :items="tiposBucha" item-title="nome" item-value="id"
                label="Tipo de Bucha" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="form.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-check-circle" />
              <v-select v-model="form.id_base" :items="bases" item-title="nome" item-value="id" label="Base"
                :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-archive" />

              <!-- BLOCO DE IMAGENS NA EDIÇÃO -->
              <div style="grid-column: 1 / -1; border-top: 1px solid #eee; padding-top: 12px;">
                <div class="mb-2 font-weight-medium d-flex align-center">
                  <v-icon class="mr-2">mdi-image-multiple</v-icon>
                  Imagens do produto
                </div>
                <div v-if="produtoEditando?.imagens?.length" class="d-flex flex-wrap mb-3" style="gap: 8px;">
                  <div v-for="img in produtoEditando.imagens" :key="img.id" class="d-flex flex-column align-center"
                    style="width: 90px;">
                    <v-avatar size="64" rounded="lg" style="cursor:pointer; position: relative;">
                      <v-img :src="resolverImagem(img.urlImagem)" cover />
                    </v-avatar>

                    <v-checkbox v-model="imagensRemovidasIds" :value="img.id" density="compact" hide-details
                      label="Excluir" class="mt-1" />
                  </div>
                </div>
                <v-alert v-else type="info" variant="tonal" text="Este produto ainda não possui imagens cadastradas."
                  class="mb-3" />
                <v-file-input v-model="arquivosEdicao" label="Novas imagens (opcional)" accept="image/*" multiple
                  prepend-inner-icon="mdi-image" show-size clearable />
              </div>
            </div>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogEditar" :disabled="salvando">
            Cancelar
          </v-btn>
          <v-btn color="primary" @click="salvarEdicao" :loading="salvando" :disabled="!formEditarValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snack.visivel" :color="snack.cor" timeout="2500">
      {{ snack.msg }}
    </v-snackbar>
  </v-main>
</template>

<script setup>
import axios from 'axios'
import { ref, computed, onMounted } from 'vue'
import router from './router'

const API = 'http://localhost:8080'

const produtos = ref([])
const carregandoProdutos = ref(false)
const deletandoId = ref(null)
const busca = ref('')

const categorias = ref([])
const bases = ref([])
const tiposAcionamento = ref([])
const tiposBucha = ref([])

const dialogPreview = ref(false)
const previewLista = ref([])
const previewIndex = ref(0)

const arquivosCriar = ref([])

const produtoEditando = ref(null)
const arquivosEdicao = ref([])
const imagensRemovidasIds = ref([])

const dialogCriar = ref(false)
const criando = ref(false)
const formCriarRef = ref(null)
const formCriarValido = ref(false)

const dialogEditar = ref(false)
const salvando = ref(false)
const formEditarRef = ref(null)
const formEditarValido = ref(false)
const produtoAtualId = ref(null)

const snack = ref({ visivel: false, msg: '', cor: 'success' })
const notify = (msg, cor = 'success') =>
  (snack.value = { visivel: true, msg, cor })

const formCriar = ref({
  codigo: '',
  capacidade_estatica: '',
  capacidade_trabalho: '',
  reducao: '',
  bucha_fixacao_altura: '',
  curso_mm: '',
  bucha_avulsa: '',
  id_categoria: null,
  id_base: null,
  id_tipo_acionamento: null,
  id_tipo_bucha: null,
})

const form = ref({
  codigo: '',
  capacidade_estatica: '',
  capacidade_trabalho: '',
  reducao: '',
  bucha_fixacao_altura: '',
  curso_mm: '',
  bucha_avulsa: '',
  id_categoria: null,
  id_base: null,
  id_tipo_acionamento: null,
  id_tipo_bucha: null,
})

const labelOf = (arr, id) => {
  if (id == null) return '—'
  const it = (arr || []).find((x) => String(x.id) === String(id))
  return it?.nome ?? it?.descricao ?? it?.label ?? '—'
}

const produtosFiltrados = computed(() => {
  if (!busca.value?.trim()) return produtos.value
  const q = busca.value.toLowerCase()
  return produtos.value.filter(
    (p) =>
      String(p.codigo || '').toLowerCase().includes(q) ||
      labelOf(bases.value, p.id_base).toLowerCase().includes(q) ||
      labelOf(tiposAcionamento.value, p.id_tipo_acionamento)
        .toLowerCase()
        .includes(q) ||
      labelOf(tiposBucha.value, p.id_tipo_bucha)
        .toLowerCase()
        .includes(q),
  )
})

const placeholderImg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#f5f5f5" offset="0"/>
        <stop stop-color="#e9ecef" offset="1"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <g fill="#b0b0b0" font-family="Arial, Helvetica, sans-serif" text-anchor="middle">
      <text x="50%" y="50%" font-size="28" dy="-8">Foto do produto</text>
    </g>
  </svg>`)

const resolverImagem = (nome) =>
  nome ? `${API}/imagens/${encodeURIComponent(nome)}` : '/no-image.png'

const principalImagem = (p) =>
  (p?.imagens?.length ? resolverImagem(p.imagens[0].urlImagem) : null) ||
  '/no-image.png'

const abrirPreview = (p, startImg = null) => {
  previewLista.value = (p?.imagens || []).map((i) => resolverImagem(i.urlImagem))
  const startUrl = startImg
    ? resolverImagem(startImg.urlImagem)
    : previewLista.value[0]
  previewIndex.value = Math.max(0, previewLista.value.indexOf(startUrl))
  dialogPreview.value = true
}

const tokenHeader = () => {
  const t = localStorage.getItem('token')
  return t ? { Authorization: `Bearer ${t}` } : {}
}

const listarCategorias = async () => {
  try {
    const res = await axios.get(`${API}/categoria/listar`, {
      headers: tokenHeader(),
    })
    const data = Array.isArray(res.data) ? res.data : res.data?.content || []
    categorias.value = data.map((it) => ({
      id: it.id ?? it.ID ?? it.codigo ?? null,
      nome:
        it.nome ??
        it.descricao ??
        it.label ??
        String(it.id ?? it.ID ?? it.codigo ?? ''),
    }))
  } catch (e) {
    console.error('Erro ao listar categorias:', e)
    notify('Erro ao listar categorias', 'error')
  }
}
const listarBases = async () => {
  try {
    const res = await axios.get(`${API}/base/listar`, {
      headers: tokenHeader(),
    })
    bases.value = Array.isArray(res.data) ? res.data : res.data?.content || []
  } catch (e) {
    console.error('Erro ao listar bases:', e)
    notify('Erro ao listar bases', 'error')
  }
}
const listarTiposAcionamento = async () => {
  try {
    const res = await axios.get(`${API}/tipoacionamento/listar`, {
      headers: tokenHeader(),
    })
    tiposAcionamento.value = Array.isArray(res.data)
      ? res.data
      : res.data?.content || []
  } catch (e) {
    console.error('Erro ao listar tipos de acionamento:', e)
    notify('Erro ao listar tipos de acionamento', 'error')
  }
}
const listarTiposBucha = async () => {
  try {
    const res = await axios.get(`${API}/tipobucha/listar`, {
      headers: tokenHeader(),
    })
    tiposBucha.value = Array.isArray(res.data)
      ? res.data
      : res.data?.content || []
  } catch (e) {
    console.error('Erro ao listar tipos de bucha:', e)
    notify('Erro ao listar tipos de bucha', 'error')
  }
}

const nomeCategoria = (id) => labelOf(categorias.value, id)

/** ======== LISTA ======== */
const listarProdutos = async () => {
  try {
    carregandoProdutos.value = true
    const res = await axios.get(`${API}/produto`, {
      headers: tokenHeader(),
    })
    const data = Array.isArray(res.data) ? res.data : res.data?.content || []

    const mapImagens = (p) => {
      const arr = p.imagens || p.imagensProduto || []
      if (Array.isArray(arr) && arr.length) return arr
      if (p.url_imagem) return [{ id: 0, urlImagem: p.url_imagem }]
      return []
    }

    produtos.value = data.map((p) => ({
      ...p,
      imagens: mapImagens(p),
      id_categoria: p?.id_categoria ?? p?.categoria?.id ?? null,
      id_base: p?.id_base ?? p?.base?.id ?? null,
      id_tipo_acionamento:
        p?.id_tipo_acionamento ?? p?.tipoAcionamento?.id ?? null,
      id_tipo_bucha: p?.id_tipo_bucha ?? p?.tipoBucha?.id ?? null,
    }))
  } catch (err) {
    console.error('Erro ao listar produtos:', err)
    notify('Erro ao listar produtos', 'error')
  } finally {
    carregandoProdutos.value = false
  }
}

/** ======== DELETE ======== */
const excluirProduto = async (id) => {
  if (!window.confirm('Tem certeza que deseja excluir este produto?')) return
  try {
    deletandoId.value = id
    await axios.delete(`${API}/produto/delete/${id}`, {
      headers: tokenHeader(),
    })
    notify('Produto excluído com sucesso 🎯')
    await listarProdutos()
  } catch (err) {
    console.error('Erro ao excluir produto:', err)
    notify('Erro ao excluir produto', 'error')
  } finally {
    deletandoId.value = null
  }
}

/** ======== CRIAR ======== */
const abrirDialogCriar = async () => {
  await Promise.all([
    listarCategorias(),
    listarBases(),
    listarTiposAcionamento(),
    listarTiposBucha(),
  ])
  dialogCriar.value = true
}

const fecharDialogCriar = () => {
  dialogCriar.value = false
  formCriar.value = {
    codigo: '',
    capacidade_estatica: '',
    capacidade_trabalho: '',
    reducao: '',
    bucha_fixacao_altura: '',
    curso_mm: '',
    bucha_avulsa: '',
    id_categoria: null,
    id_base: null,
    id_tipo_acionamento: null,
    id_tipo_bucha: null,
  }
  arquivosCriar.value = []
  formCriarRef.value?.resetValidation?.()
}

const salvarCriacao = async () => {
  const ok = await formCriarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const dados = formCriar.value
  const fd = new FormData()

  Object.entries(dados).forEach(([k, v]) =>
    fd.append(k, v == null ? '' : String(v)),
  )
  for (const f of arquivosCriar.value) if (f) fd.append('files', f, f.name)

  try {
    criando.value = true
    await axios.post(`${API}/produto/cadastro`, fd, {
      headers: tokenHeader(),
    })
    notify('Produto criado com sucesso ✅')
    await listarProdutos()
    fecharDialogCriar()
  } catch (err) {
    console.error('Erro ao criar produto:', err)
    notify('Erro ao criar produto', 'error')
  } finally {
    criando.value = false
  }
}

/** ======== EDITAR ======== */
const abrirDialogEditar = async (p) => {
  await Promise.all([
    listarCategorias(),
    listarBases(),
    listarTiposAcionamento(),
    listarTiposBucha(),
  ])

  produtoEditando.value = p
  produtoAtualId.value = p.id || p.codigo

  form.value = {
    codigo: p.codigo ?? '',
    capacidade_estatica: p.capacidade_estatica ?? '',
    capacidade_trabalho: p.capacidade_trabalho ?? '',
    reducao: p.reducao ?? '',
    bucha_fixacao_altura: p.bucha_fixacao_altura ?? '',
    curso_mm: p.curso_mm ?? '',
    bucha_avulsa: p.bucha_avulsa ?? '',
    id_categoria: p?.categoria?.id ?? p?.id_categoria ?? null,
    id_base: p?.base?.id ?? p?.id_base ?? null,
    id_tipo_acionamento:
      p?.tipoAcionamento?.id ?? p?.id_tipo_acionamento ?? null,
    id_tipo_bucha: p?.tipoBucha?.id ?? p?.id_tipo_bucha ?? null,
  }

  arquivosEdicao.value = []
  imagensRemovidasIds.value = []

  dialogEditar.value = true
}

const fecharDialogEditar = () => {
  dialogEditar.value = false
  produtoAtualId.value = null
  produtoEditando.value = null
  form.value = {
    codigo: '',
    capacidade_estatica: '',
    capacidade_trabalho: '',
    reducao: '',
    bucha_fixacao_altura: '',
    curso_mm: '',
    bucha_avulsa: '',
    id_categoria: null,
    id_base: null,
    id_tipo_acionamento: null,
    id_tipo_bucha: null,
  }
  arquivosEdicao.value = []
  imagensRemovidasIds.value = []
  formEditarRef.value?.resetValidation?.()
}

const salvarEdicao = async () => {
  const ok = await formEditarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const dados = form.value

  const temNovasImagens =
    Array.isArray(arquivosEdicao.value) && arquivosEdicao.value.length > 0
  const temRemocoes =
    Array.isArray(imagensRemovidasIds.value) &&
    imagensRemovidasIds.value.length > 0

  try {
    salvando.value = true

    if (!temNovasImagens && !temRemocoes) {
      await axios.put(`${API}/produto/${produtoAtualId.value}`, dados, {
        headers: tokenHeader(),
      })
    } else {
      const fd = new FormData()

      Object.entries(dados).forEach(([k, v]) =>
        fd.append(k, v == null ? '' : String(v)),
      )

      if (temRemocoes) {
        for (const id of imagensRemovidasIds.value) {
          fd.append('imagensRemovidas', id)
        }
      }
      if (temNovasImagens) {
        for (const f of arquivosEdicao.value) {
          if (f) fd.append('files', f, f.name)
        }
      }

      await axios.put(`${API}/produto/${produtoAtualId.value}`, fd, {
        headers: tokenHeader(),
      })
    }

    notify('Produto atualizado com sucesso ✅')
    await listarProdutos()
    fecharDialogEditar()
  } catch (err) {
    console.error('Erro ao atualizar produto:', err)
    notify('Erro ao atualizar produto', 'error')
  } finally {
    salvando.value = false
  }
}

const rules = {
  obrigatorio: (v) =>
    v !== null && v !== undefined && String(v).trim() !== '' ||
    'Campo obrigatório',
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

/** ======== MOUNT ======== */
onMounted(async () => {
  await Promise.all([
    listarCategorias(),
    listarBases(),
    listarTiposAcionamento(),
    listarTiposBucha(),
  ])
  await listarProdutos()
})
</script>

<style scoped>
.d-grid {
  display: grid;
}

.product-card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
}

.product-card .v-card-item {
  padding-top: 12px;
  padding-bottom: 8px;
}

.gap-1 {
  gap: 6px;
}
</style>
