<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>
        Olá, {{ perfil?.nome || 'Usuário' }} 👋
      </v-app-bar-title>

      <v-btn-toggle v-model="aba" class="ml-6" variant="outlined" density="comfortable" mandatory>
        <v-btn value="produtos" class="text-white">
          <v-icon class="mr-1">mdi-package-variant</v-icon>
          Produtos
        </v-btn>
        <v-btn value="perfil" class="text-white">
          <v-icon class="mr-1">mdi-account</v-icon>
          Meu Perfil
        </v-btn>
      </v-btn-toggle>

      <v-spacer />

      <v-btn @click="logout" class="ml-auto white--text" color="error" variant="outlined">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-container class="py-4">
      <!-- ======== ABA PRODUTOS ======== -->
      <v-card v-if="aba === 'produtos'">
        <v-card-title class="d-flex align-center">
          <span>Produtos</span>
          <v-spacer></v-spacer>

          <v-btn @click="listarProdutos" :loading="carregando">
            <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
            REFRESH
          </v-btn>
        </v-card-title>

        <v-card-subtitle class="pt-2">
          <v-row dense>
            <v-col cols="12" sm="4" md="3">
              <v-select v-model="filtros.categoria" :items="categoriasDisponiveis" label="Categoria" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.codigo" label="Código" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.capacidade_estatica" label="Capacidade Estática" type="number" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.reducao" label="Redução" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-select v-model="filtros.tipo_acionamento" :items="tiposAcionamentoDisponiveis"
                label="Tipo de Acionamento" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.bucha_fixacao_altura" label="Altura da Bucha de Fixação" type="number"
                clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.curso_mm" label="Curso (mm)" type="number" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-select v-model="filtros.tipo_bucha" :items="tiposBuchaDisponiveis" label="Tipo de Bucha" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-text-field v-model="filtros.bucha_avulsa" label="Bucha Avulsa" clearable />
            </v-col>

            <v-col cols="12" sm="4" md="3">
              <v-select v-model="filtros.base" :items="basesDisponiveis" label="Base" clearable />
            </v-col>

            <v-col cols="12" class="d-flex gap-2">
              <v-btn color="primary" @click="filtrarProdutos" :loading="carregando">
                <v-icon class="mr-1">mdi-filter</v-icon> Filtrar
              </v-btn>

              <v-btn color="secondary" variant="tonal" @click="limparFiltros">
                <v-icon class="mr-1">mdi-filter-remove</v-icon> Limpar Filtros
              </v-btn>
            </v-col>
          </v-row>
        </v-card-subtitle>

        <v-card-text>
          <v-text-field v-model="busca" label="Buscar por código, tipo ou base" prepend-inner-icon="mdi-magnify"
            class="mb-4" clearable />

          <v-row v-if="produtosFiltrados.length" dense>
            <v-col v-for="p in produtosFiltrados" :key="p.id || p.codigo" cols="12" sm="6" md="4">
              <v-card class="product-card h-100" @click="abrirDetalhe(p)" hover>
                <v-img :src="p._imgError ? placeholderImg : principalImagem(p)" aspect-ratio="1" cover
                  class="rounded-lg" @error="p._imgError = true">
                  <template #placeholder>
                    <div style="height:100%; display:flex; align-items:center; justify-content:center">
                      <span>Sem imagem</span>
                    </div>
                  </template>
                </v-img>


                <div v-if="p.imagens?.length > 1" class="d-flex gap-1 px-3 pt-2 pb-1 justify-start">
                  <v-avatar v-for="(img, i) in p.imagens.slice(0, 3)" :key="i" size="36" rounded="lg">
                    <v-img :src="resolverImagem(img.urlImagem)" cover />
                  </v-avatar>
                  <v-chip v-if="p.imagens.length > 3" size="x-small" variant="tonal">
                    +{{ p.imagens.length - 3 }}
                  </v-chip>
                </div>

                <v-card-item>
                  <div class="d-flex align-center justify-space-between">
                    <div class="text-subtitle-1 font-weight-bold">
                      {{ p.codigo || 'Sem código' }}
                    </div>
                    <div class="d-flex align-center gap-1">
                      <v-chip size="x-small" variant="tonal">{{ p.base || '—' }}</v-chip>
                      <v-chip size="x-small" variant="tonal">{{ p.tipo_acionamento || '—' }}</v-chip>
                    </div>
                  </div>
                  <div class="text-caption mt-1">
                    Cap. Estática: {{ p.capacidade_estatica ?? '—' }} ·
                    Cap. Trabalho: {{ p.capacidade_trabalho ?? '—' }} ·
                    Redução: {{ p.reducao ?? '—' }} ·
                    Curso: {{ p.curso_mm ?? '—' }} mm
                  </div>
                </v-card-item>
              </v-card>
            </v-col>
          </v-row>

          <v-alert v-else type="info" variant="tonal" title="Nada por aqui" text="Nenhum produto encontrado." />
        </v-card-text>
      </v-card>

      <!-- ======== ABA PERFIL ======== -->
      <v-card v-else>
        <v-card-title class="d-flex align-center">
          <span>Minhas Informações</span>
          <v-spacer />
          <v-btn @click="carregarPerfil" :loading="carregandoPerfil">
            <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
            Atualizar
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-list>
                <v-list-item>
                  <v-list-item-title class="font-weight-bold">Nome</v-list-item-title>
                  <v-list-item-subtitle>{{ perfil?.nome || '—' }}</v-list-item-subtitle>
                </v-list-item>
                <v-list-item>
                  <v-list-item-title class="font-weight-bold">E-mail</v-list-item-title>
                  <v-list-item-subtitle>{{ perfil?.email || '—' }}</v-list-item-subtitle>
                </v-list-item>
                <v-list-item>
                  <v-list-item-title class="font-weight-bold">Cargo</v-list-item-title>
                  <v-list-item-subtitle>{{ (perfil?.cargo ?? perfil?.role ?? 'USUARIO').toString().toUpperCase()
                  }}</v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-container>

    <!-- ======== DETALHE DO PRODUTO (DIALOG) ======== -->
    <v-dialog v-model="dialogDetalhe" max-width="960">
      <v-card>
        <v-card-title class="d-flex align-center">
          <div class="text-subtitle-1 font-weight-bold">
            {{ produtoSelecionado?.codigo || 'Produto' }}
          </div>
          <v-spacer />
          <v-chip size="small" variant="tonal" class="mr-1">{{ produtoSelecionado?.categoria || '—' }}</v-chip>
          <v-chip size="small" variant="tonal" class="mr-1">{{ produtoSelecionado?.base || '—' }}</v-chip>
          <v-chip size="small" variant="tonal">{{ produtoSelecionado?.tipo_acionamento || '—' }}</v-chip>
          <v-btn icon variant="text" @click="dialogDetalhe = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text>
          <v-row>
            <v-col cols="12" md="6" class="position-relative d-flex align-center justify-center">
              <v-btn icon variant="tonal" size="small" class="absolute left-0 z-10"
                v-if="produtoSelecionado?.imagens?.length > 1" @click="voltarImagem">
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>

              <v-img :src="imagemAtualSrc" aspect-ratio="1" cover class="rounded-lg"
                style="max-height: 400px; width: 100%;">
                <template #placeholder>
                  <div style="height:100%; display:flex; align-items:center; justify-content:center">
                    <span>Sem imagem</span>
                  </div>
                </template>
              </v-img>

              <v-btn icon variant="tonal" size="small" class="absolute right-0 z-10"
                v-if="produtoSelecionado?.imagens?.length > 1" @click="avancarImagem">
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </v-col>
            <v-col cols="12" md="6">
              <v-table density="comfortable">
                <tbody>
                  <tr>
                    <th class="text-left">Código</th>
                    <td>{{ produtoSelecionado?.codigo || '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Categoria</th>
                    <td>{{ produtoSelecionado?.categoria || '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Base</th>
                    <td>{{ produtoSelecionado?.base || '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Tipo de Acionamento</th>
                    <td>{{ produtoSelecionado?.tipo_acionamento || '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Cap. Estática</th>
                    <td>{{ produtoSelecionado?.capacidade_estatica ?? '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Cap. Trabalho</th>
                    <td>{{ produtoSelecionado?.capacidade_trabalho ?? '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Redução</th>
                    <td>{{ produtoSelecionado?.reducao ?? '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Curso (mm)</th>
                    <td>{{ produtoSelecionado?.curso_mm ?? '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Bucha Fixação Altura</th>
                    <td>{{ produtoSelecionado?.bucha_fixacao_altura ?? '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Tipo de Bucha</th>
                    <td>{{ produtoSelecionado?.tipo_bucha ?? '—' }}</td>
                  </tr>
                  <tr>
                    <th class="text-left">Bucha Avulsa</th>
                    <td>{{ (produtoSelecionado?.bucha_avulsa ?? '—') }}</td>
                  </tr>
                </tbody>
              </v-table>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn color="primary" variant="tonal" @click="dialogDetalhe = false">
            Fechar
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
import { useRoute } from 'vue-router'
import router from './router'

const API = 'http://localhost:8080'

const imagemIndex = ref(0)

const imagemAtualSrc = computed(() => {
  const imgs = produtoSelecionado.value?.imagens || []
  if (!imgs.length) return placeholderImg
  const atual = imgs[imagemIndex.value]
  return resolverImagem(atual?.urlImagem)
})

const avancarImagem = () => {
  const imgs = produtoSelecionado.value?.imagens || []
  if (!imgs.length) return
  imagemIndex.value = (imagemIndex.value + 1) % imgs.length
}

const voltarImagem = () => {
  const imgs = produtoSelecionado.value?.imagens || []
  if (!imgs.length) return
  imagemIndex.value = (imagemIndex.value - 1 + imgs.length) % imgs.length
}

const route = useRoute()

const aba = ref('produtos')

const perfil = ref(null)
const carregandoPerfil = ref(false)

const getAuthHeader = () => {
  const raw = localStorage.getItem('token') || ''
  let token = raw
  try { token = JSON.parse(raw) } catch { }
  token = String(token)
    .replace(/^Bearer\s+/i, '')
    .replace(/^"(.*)"$/, '$1')
    .trim()
  return token ? `Bearer ${token}` : ''
}

const handleAxiosError = (err, fallbackMsg = 'Erro inesperado') => {
  const status = err?.response?.status
  if (status === 401) {
    notify('Sessão expirada ou inválida. Faça login novamente.', 'error')
    logout()
    return
  }
  console.error('Erro Axios:', err?.response || err)
  notify(fallbackMsg, 'error')
}

/* ===== PERFIL ===== */
const getCurrentUserId = () => {
  const paramId = route.params?.id
  if (paramId) return String(paramId)
  const storedId = localStorage.getItem('id')
  if (storedId) return storedId
  return null
}

const carregarPerfil = async () => {
  const id = getCurrentUserId()
  if (!id) {
    console.error('ID do usuário não encontrado.')
    notify('Não foi possível identificar o usuário 😕', 'error')
    return
  }
  try {
    carregandoPerfil.value = true
    const res = await axios.get(`${API}/usuario/${id}`, {
      headers: { Authorization: getAuthHeader() },
    })
    perfil.value = res.data
  } catch (err) {
    handleAxiosError(err, 'Erro ao carregar perfil')
  } finally {
    carregandoPerfil.value = false
  }
}

/* ===== PRODUTOS ===== */
const produtos = ref([])
const carregando = ref(false)
const carregandoProdutos = ref(false)
const busca = ref('')
const dialogDetalhe = ref(false)
const produtoSelecionado = ref(null)

const categoriasDisponiveis = ref([])
const basesDisponiveis = ref([])
const tiposAcionamentoDisponiveis = ref([])
const tiposBuchaDisponiveis = ref([])

const produtosFiltrados = computed(() => {
  if (!busca.value?.trim()) return produtos.value
  const q = busca.value.toLowerCase()
  return produtos.value.filter(p =>
    String(p.codigo || '').toLowerCase().includes(q) ||
    String(p.tipo_acionamento || '').toLowerCase().includes(q) ||
    String(p.base || '').toLowerCase().includes(q)
  )
})

const abrirDetalhe = (p) => {
  produtoSelecionado.value = p
  imagemIndex.value = 0
  dialogDetalhe.value = true
}

const imgError = ref(false)

const imgSrcProdutoSelecionado = computed(() => {
  const nome = produtoSelecionado?.value
    ? produtoSelecionado.value.url_imagem
    : produtoSelecionado?.url_imagem
  return imgError.value ? placeholderImg : resolverImagem(nome)
})

const resolverImagem = (nome) =>
  nome ? `${API}/imagens/${encodeURIComponent(nome)}` : '/no-image.png'

const principalImagem = (p) =>
  (p?.imagens?.length ? resolverImagem(p.imagens[0].urlImagem) : resolverImagem(p.url_imagem))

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

const snack = ref({ visivel: false, msg: '', cor: 'success' })
const notify = (msg, cor = 'success') => (snack.value = { visivel: true, msg, cor })

const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

const filtros = ref({
  codigo: '',
  capacidade_estatica: null,
  capacidade_trabalho: null,
  reducao: '',
  tipo_acionamento: '',
  bucha_fixacao_altura: null,
  curso_mm: null,
  tipo_bucha: '',
  bucha_avulsa: '',
  base: '',
  categoria: ''
})

const isFilled = (v) =>
  v !== '' && v !== null && v !== undefined && !(typeof v === 'number' && Number.isNaN(v))

const normalizarListaTexto = (data) => {
  if (!Array.isArray(data)) return []
  return [...new Set(
    data.map(item => {
      if (item == null) return null
      if (typeof item === 'string') return item
      return (
        item.nome ??
        item.descricao ??
        item.descricaoCategoria ??
        item.descricaoBase ??
        item.tipo ??
        item.tipoAcionamento ??
        item.tipoBucha ??
        null
      )
    })
  )]
    .filter(v => v != null && String(v).trim() !== '')
    .map(v => String(v))
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
}


const carregarCategorias = async () => {
  try {
    const res = await axios.get(`${API}/categoria/listar`, {
      headers: { Authorization: getAuthHeader() },
    })
    categoriasDisponiveis.value = normalizarListaTexto(res.data)
  } catch (err) {
    console.error('Erro ao carregar categorias:', err)
    notify('Erro ao carregar categorias', 'error')
  }
}

const carregarBases = async () => {
  try {
    const res = await axios.get(`${API}/base/listar`, {
      headers: { Authorization: getAuthHeader() },
    })
    basesDisponiveis.value = normalizarListaTexto(res.data)
  } catch (err) {
    console.error('Erro ao carregar bases:', err)
    notify('Erro ao carregar bases', 'error')
  }
}

const carregarTiposAcionamento = async () => {
  try {
    const res = await axios.get(`${API}/tipoacionamento/listar`, {
      headers: { Authorization: getAuthHeader() },
    })
    tiposAcionamentoDisponiveis.value = normalizarListaTexto(res.data)
  } catch (err) {
    console.error('Erro ao carregar tipos de acionamento:', err)
    notify('Erro ao carregar tipos de acionamento', 'error')
  }
}

const carregarTiposBucha = async () => {
  try {
    const res = await axios.get(`${API}/tipobucha/listar`, {
      headers: { Authorization: getAuthHeader() },
    })
    tiposBuchaDisponiveis.value = normalizarListaTexto(res.data)
  } catch (err) {
    console.error('Erro ao carregar tipos de bucha:', err)
    notify('Erro ao carregar tipos de bucha', 'error')
  }
}

const carregarCombos = async () => {
  await Promise.all([
    carregarCategorias(),
    carregarBases(),
    carregarTiposAcionamento(),
    carregarTiposBucha(),
  ])
}

const buildParamsFromUI = (f) => {
  const p = {}
  if (isFilled(f.codigo)) p.codigo = String(f.codigo).trim()
  if (isFilled(f.capacidade_estatica)) p.capacidade_estatica = Number(f.capacidade_estatica)
  if (isFilled(f.capacidade_trabalho)) p.capacidade_trabalho = Number(f.capacidade_trabalho)
  if (isFilled(f.reducao)) p.reducao = String(f.reducao).trim()
  if (isFilled(f.tipo_acionamento)) p.tipo_acionamento = String(f.tipo_acionamento).trim()
  if (isFilled(f.bucha_fixacao_altura)) p.bucha_fixacao_altura = Number(f.bucha_fixacao_altura)
  if (isFilled(f.curso_mm)) p.curso_mm = Number(f.curso_mm)
  if (isFilled(f.tipo_bucha)) p.tipo_bucha = String(f.tipo_bucha).trim()
  if (isFilled(f.bucha_avulsa)) p.bucha_avulsa = String(f.bucha_avulsa).trim()
  if (isFilled(f.base)) p.base = String(f.base).trim()
  if (isFilled(f.categoria)) p.categoria = String(f.categoria).trim()
  return p
}

const listarProdutos = async () => {
  if (filtros.value && Object.values(filtros.value).some(v => isFilled(v))) {
    await filtrarProdutos()
    return
  }
  const token = localStorage.getItem('token')
  try {
    carregandoProdutos.value = true
    const res = await axios.get(`${API}/produto`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = Array.isArray(res.data) ? res.data : (res.data?.content || [])

    const mapImagens = (p) => {
      const arr = p.imagens || p.imagensProduto || []
      if (Array.isArray(arr) && arr.length) return arr
      if (p.url_imagem) return [{ id: 0, urlImagem: p.url_imagem }]
      return []
    }

    produtos.value = data.map(p => ({
      ...p,
      imagens: mapImagens(p)
    }))
  } catch (err) {
    console.error('Erro ao listar produtos:', err)
    notify('Erro ao listar produtos', 'error')
  } finally {
    carregandoProdutos.value = false
  }
}

const filtrarProdutos = async () => {
  try {
    carregando.value = true
    busca.value = ''

    const params = buildParamsFromUI(filtros.value)

    console.log('GET /produto/filtro?' + new URLSearchParams(params).toString())

    const res = await axios.get(`${API}/produto/filtro`, {
      params,
      headers: { Authorization: getAuthHeader() },
    })

    const data = Array.isArray(res.data) ? res.data : (res.data?.content || [])
    produtos.value = data

    notify('Filtros aplicados ✅')
  } catch (err) {
    handleAxiosError(err, 'Erro ao aplicar filtros')
  } finally {
    carregando.value = false
  }
}

const limparFiltros = () => {
  filtros.value = {
    codigo: '',
    capacidade_estatica: null,
    capacidade_trabalho: null,
    reducao: '',
    tipo_acionamento: '',
    bucha_fixacao_altura: null,
    curso_mm: null,
    tipo_bucha: '',
    bucha_avulsa: '',
    base: '',
    categoria: ''
  }
  busca.value = ''
  listarProdutos()
}

onMounted(() => {
  listarProdutos()
  carregarPerfil()
  carregarCombos()
})
</script>
